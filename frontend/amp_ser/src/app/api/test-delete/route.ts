// app/api/test-delete/route.ts - Rota de teste simples para DELETE
import { NextResponse, NextRequest } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

export async function DELETE(req: NextRequest) {
  console.log('🗑️ [TEST DELETE] Rota chamada');
  
  const { searchParams } = new URL(req.url);
  const osId = searchParams.get('osId');
  
  console.log('osId recebido:', osId);

  if (!osId) {
    return NextResponse.json({ error: 'osId obrigatório' }, { status: 400 });
  }

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado ao DB');

    // Delete direto - sem cascade, sem transação
    const [result] = await connection.execute('DELETE FROM os WHERE id = ?', [osId]);
    console.log('DELETE result:', result);

    const affected = (result as any)?.affectedRows ?? 0;
    console.log('Registros deletados:', affected);

    await connection.end();

    if (affected === 0) {
      return NextResponse.json({ error: 'OS não encontrada' }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `OS ${osId} deletada com sucesso!`,
      deleted: affected 
    });
  } catch (error: any) {
    console.error('❌ Erro:', error?.message);
    try {
      await connection?.end();
    } catch (_) {}
    return NextResponse.json({ error: error?.message || 'Erro ao deletar' }, { status: 500 });
  }
}
