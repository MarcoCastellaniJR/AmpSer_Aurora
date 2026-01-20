import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export const dynamic = 'force-dynamic';

const dbConfig = { host: 'localhost', user: 'root', password: 'castellani', database: 'fabrica', charset: 'utf8mb4' };

async function ensureTables(conn: mysql.Connection) {
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS vedacao_opcoes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(200) NOT NULL,
      ativo TINYINT(1) DEFAULT 1,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_vedacao_nome (nome)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
}

export async function GET() {
  let conn: mysql.Connection | null = null;
  try {
    conn = await mysql.createConnection(dbConfig);
    await ensureTables(conn);
    const [rows] = await conn.execute('SELECT id, nome FROM vedacao_opcoes WHERE ativo = 1 ORDER BY nome ASC');
    return NextResponse.json(rows, { status: 200 });
  } catch (e: any) {
    console.error('Erro listar vedacao_opcoes:', e);
    return NextResponse.json({ message: e.message || 'Erro ao listar' }, { status: 500 });
  } finally { if (conn) await conn.end(); }
}

export async function POST(req: Request) {
  let conn: mysql.Connection | null = null;
  try {
    const body = await req.json();
    const { nome } = body || {};
    if (!nome || !String(nome).trim()) return NextResponse.json({ message: 'nome é obrigatório' }, { status: 400 });
    conn = await mysql.createConnection(dbConfig);
    await ensureTables(conn);
    const [res] = await conn.execute('INSERT INTO vedacao_opcoes (nome) VALUES (?)', [String(nome).trim()]);
    const id = (res as any)?.insertId;
    return NextResponse.json({ id, message: 'OK' }, { status: 201 });
  } catch (e: any) {
    console.error('Erro criar vedacao_opcao:', e);
    return NextResponse.json({ message: e.message || 'Erro ao criar' }, { status: 500 });
  } finally { if (conn) await conn.end(); }
}
