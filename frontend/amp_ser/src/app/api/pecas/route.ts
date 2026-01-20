// app/api/pecas/route.ts
import { NextResponse, NextRequest } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {  host: "localhost", user: "root", password: "castellani", database: "fabrica" };

// GET: Lista peças de uma OS específica (usando query parameter osId)
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const osId = searchParams.get('osId');

    if (!osId) {
        return NextResponse.json({ message: 'osId é obrigatório.' }, { status: 400 });
    }

    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.query('SELECT * FROM peca WHERE os_id = ?', [osId]);
        await connection.end();
        return NextResponse.json(rows);
    } catch (error) {
        console.error("Erro no GET /api/peca:", error);
        return NextResponse.json({ message: 'Erro interno do servidor' }, { status: 500 });
    }
}

// POST: Cria uma nova peça
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { osId, nomePeca, pedidoItemId } = body;

        console.log('POST /api/pecas recebido:', { osId, nomePeca, pedidoItemId });

        if (!osId || !nomePeca) {
            console.warn('Validação falhou:', { osId, nomePeca });
            return NextResponse.json({ message: 'osId e nomePeca são obrigatórios.' }, { status: 400 });
        }

        const connection = await mysql.createConnection(dbConfig);
        const INSERT_QUERY = `INSERT INTO peca (os_id, nome, status, pedido_item_id) VALUES (?, ?, 'ativa', ?)`;
        
        console.log('Executando INSERT:', INSERT_QUERY, [osId, nomePeca, pedidoItemId || null]);
        
        const result = await connection.query(INSERT_QUERY, [osId, nomePeca, pedidoItemId || null]);
        await connection.end();

        console.log('✅ Peça inserida com sucesso:', result);
        return NextResponse.json({ message: 'Peça adicionada com sucesso!' }, { status: 201 });

    } catch (error) {
        console.error("❌ Erro no POST /api/pecas:", error);
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        return NextResponse.json(
            { 
                message: 'Erro interno do servidor ao adicionar peça.',
                error: errorMessage,
                details: String(error)
            }, 
            { status: 500 }
        );
    }
}
