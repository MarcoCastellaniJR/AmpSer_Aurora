// app/api/materiais/route.ts
import { NextResponse, NextRequest } from 'next/server';
export const dynamic = 'force-dynamic';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  charset: 'utf8mb4'
};

// GET: Lista todos os materiais disponíveis
export async function GET(request: NextRequest) {
  let connection: mysql.Connection | null = null;
  try {
    connection = await mysql.createConnection(dbConfig);

    const [rows] = await connection.query(
      'SELECT id, nome, descricao FROM materiais ORDER BY nome ASC'
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error('❌ Erro na API ao buscar materiais:', error);
    return NextResponse.json(
      { message: 'Erro interno do servidor' },
      { status: 500 }
    );
  } finally {
    try {
      if (connection) await connection.end();
    } catch (e) {
      console.error('Erro ao encerrar conexão:', e);
    }
  }
}

// POST: Cria um novo material
export async function POST(request: NextRequest) {
  let connection: mysql.Connection | null = null;
  try {
    const body = await request.json();
    const { nome, descricao } = body;

    if (!nome || !nome.trim()) {
      return NextResponse.json(
        { message: 'O nome do material é obrigatório.' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    const [result] = await connection.query(
      'INSERT INTO materiais (nome, descricao) VALUES (?, ?)',
      [nome.trim(), descricao || '']
    );

    const insertId = (result as any)?.insertId;

    return NextResponse.json(
      { id: insertId, message: 'Material criado com sucesso!' },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('❌ Erro no POST /api/materiais:', error);

    if (error?.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe um material com este nome.' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: 'Erro interno do servidor' },
      { status: 500 }
    );
  } finally {
    try {
      if (connection) await connection.end();
    } catch (e) {
      console.error('Erro ao encerrar conexão:', e);
    }
  }
}
