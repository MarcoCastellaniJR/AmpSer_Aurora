import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

// GET: Busca uma OS específica por ID
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const osIdNum = parseInt(id, 10);

  if (isNaN(osIdNum)) {
    return NextResponse.json(
      { error: 'ID inválido' },
      { status: 400 }
    );
  }

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    // Tenta primeira com DATE_FORMAT, se falhar tenta sem
    let rows;
    try {
      const result = await connection.query(
        'SELECT id, codigo AS codigo_os, descricao, status, COALESCE(DATE_FORMAT(data_inicio, \'%Y-%m-%d\'), data_inicio) as data_inicio, COALESCE(DATE_FORMAT(data_fim, \'%Y-%m-%d\'), data_fim) as data_fim FROM os WHERE id = ?',
        [osIdNum]
      );
      rows = result[0];
    } catch (queryError) {
      // Se a query com DATE_FORMAT falhar, tenta sem formatação
      console.warn('Query com DATE_FORMAT falhou, tentando sem formatação:', queryError);
      const result = await connection.query(
        'SELECT id, codigo AS codigo_os, descricao, status, data_inicio, data_fim FROM os WHERE id = ?',
        [osIdNum]
      );
      rows = result[0];
    }

    await connection.end();

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: 'OS não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error('Erro ao buscar OS:', error);
    try {
      if (connection) await connection.end();
    } catch (e) {
      // Ignorar erro ao fechar conexão
    }
    return NextResponse.json(
      { error: 'Erro ao buscar OS', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const connection = await mysql.createConnection(dbConfig);

  try {
    const body = await req.json();
    const { data_inicio, data_fim } = body;

    await connection.execute(
      'UPDATE os SET data_inicio = ?, data_fim = ? WHERE id = ?',
      [data_inicio, data_fim, id]
    );

    await connection.end();
    return NextResponse.json({ success: true, message: 'Datas atualizadas com sucesso!' });
  } catch (error) {
    console.error('Erro ao atualizar datas da OS:', error);
    await connection.end();
    return NextResponse.json(
      { error: 'Erro ao atualizar datas da OS' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const osIdNum = parseInt(id, 10);

  console.log(`🗑️🗑️🗑️ [Next DELETE /api/ordens-servico/${id}] CHAMADA - osIdNum: ${osIdNum}`);

  if (isNaN(osIdNum)) {
    console.error(`❌ ID inválido: ${id}`);
    return NextResponse.json(
      { error: 'ID inválido' },
      { status: 400 }
    );
  }

  let connection;
  const startTime = Date.now();

  const safeDelete = async (sql: string, params: any[], label: string) => {
    try {
      const delStart = Date.now();
      const [r] = await connection.execute(sql, params);
      const affected = (r as any)?.affectedRows ?? 0;
      const delDuration = Date.now() - delStart;
      console.log(`  ✅ ${label}: ${affected} registros (${delDuration}ms)`);
      return affected;
    } catch (err: any) {
      console.warn(`  ⚠️ ${label}: ${err?.message}`);
      return 0;
    }
  };

  try {
    connection = await mysql.createConnection(dbConfig);
    await connection.beginTransaction();
    console.log(`🔓 Transação iniciada`);
    
    await connection.query('SET FOREIGN_KEY_CHECKS=0');
    console.log(`🔓 Foreign key checks desabilidados`);

    await safeDelete('DELETE FROM processo WHERE peca_id IN (SELECT id FROM peca WHERE os_id = ?)', [osIdNum], 'processos');
    await safeDelete('DELETE FROM peca WHERE os_id = ?', [osIdNum], 'pecas');
    await safeDelete('DELETE FROM pedido_item WHERE pedido_id IN (SELECT id FROM pedido_compra WHERE os_id = ?)', [osIdNum], 'pedido_itens');
    await safeDelete('DELETE FROM pedido_compra WHERE os_id = ?', [osIdNum], 'pedidos_compra');
    await safeDelete('DELETE FROM chat_message WHERE os_id = ?', [osIdNum], 'chat');

    const [osResult] = await connection.execute('DELETE FROM os WHERE id = ?', [osIdNum]);
    const osAffected = (osResult as any)?.affectedRows ?? 0;
    
    console.log(`🗑️ OS DELETE result - affectedRows: ${osAffected}`);
    
    if (osAffected === 0) {
      await connection.rollback();
      await connection.query('SET FOREIGN_KEY_CHECKS=1').catch(() => {});
      await connection.end();
      console.log(`❌ OS não encontrada (id: ${osIdNum})`);
      return NextResponse.json({ error: 'OS não encontrada' }, { status: 404 });
    }

    await connection.commit();
    await connection.query('SET FOREIGN_KEY_CHECKS=1').catch(() => {});
    await connection.end();

    const totalDuration = Date.now() - startTime;
    console.log(`✅✅✅ [Next DELETE] OS ${osIdNum} apagada com SUCESSO em ${totalDuration}ms`);
    
    return NextResponse.json({ 
      success: true, 
      message: 'OS deletada com sucesso (cascade)', 
      removed: { os: osAffected }, 
      duration: totalDuration 
    });
  } catch (error: any) {
    const totalDuration = Date.now() - startTime;
    console.error(`❌❌❌ [Next DELETE] Erro ao apagar OS (${totalDuration}ms):`, error?.message);
    
    try {
      if (connection) {
        await connection.rollback();
        await connection.query('SET FOREIGN_KEY_CHECKS=1').catch(() => {});
        await connection.end();
      }
    } catch (e) {
      console.error('Erro ao fazer rollback:', e);
    }
    
    return NextResponse.json(
      { error: 'Erro ao apagar OS', details: error instanceof Error ? error.message : 'Erro desconhecido' },
      { status: 500 }
    );
  }
}
