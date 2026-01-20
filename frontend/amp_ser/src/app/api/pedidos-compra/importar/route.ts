import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

// POST: Importar itens de um arquivo Excel da planilha
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pedidoId, itens } = body;

    if (!pedidoId || !itens || !Array.isArray(itens)) {
      return NextResponse.json(
        { message: 'pedidoId e itens são obrigatórios' },
        { status: 400 }
      );
    }

    const connection = await mysql.createConnection(dbConfig);

    // Inserir cada item
    const results = [];
    for (const item of itens) {
      try {
        const [result] = await connection.query(
          `INSERT INTO pedido_item (pedido_id, nome, descricao, quantidade, medida_final, medida_sobremetal, imagem, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            pedidoId,
            item.nome || null,
            item.descricao || null,
            Number(item.quantidade) || 1,
            item.medida_final || null,
            item.medida_sobremetal || null,
            item.imagem || null,
            'aguardando'
          ]
        );
        results.push({ sucesso: true, id: (result as any).insertId });
      } catch (itemError) {
        console.error('Erro ao inserir item:', itemError);
        results.push({ sucesso: false, erro: String(itemError) });
      }
    }

    await connection.end();

    return NextResponse.json({
      message: `${results.filter(r => r.sucesso).length}/${itens.length} itens importados`,
      detalhes: results,
    }, { status: 201 });
  } catch (error) {
    console.error('Erro ao importar itens da planilha:', error);
    return NextResponse.json(
      { message: 'Erro ao importar itens' },
      { status: 500 }
    );
  }
}
