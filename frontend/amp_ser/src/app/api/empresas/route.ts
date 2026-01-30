import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export const dynamic = 'force-dynamic';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

async function ensureTables(conn: mysql.Connection) {
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS empresas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(200) NOT NULL,
      telefone VARCHAR(20) NULL,
      email VARCHAR(100) NULL,
      endereco TEXT NULL,
      cnpj VARCHAR(30) NULL,
      cep VARCHAR(12) NULL,
      solicitantes_json JSON NULL,
      emails_json JSON NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_empresa_nome (nome)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  const ensureColumn = async (column: string, ddl: string) => {
    const [cols] = await conn.query(`SHOW COLUMNS FROM empresas LIKE ?`, [column]);
    // @ts-ignore
    if (!cols || (Array.isArray(cols) && cols.length === 0)) {
      await conn.execute(ddl);
    }
  };

  await ensureColumn('cnpj', 'ALTER TABLE empresas ADD COLUMN cnpj VARCHAR(30) NULL');
  await ensureColumn('cep', 'ALTER TABLE empresas ADD COLUMN cep VARCHAR(12) NULL');
  await ensureColumn('solicitantes_json', 'ALTER TABLE empresas ADD COLUMN solicitantes_json JSON NULL');
  await ensureColumn('emails_json', 'ALTER TABLE empresas ADD COLUMN emails_json JSON NULL');
}

const parseJsonArray = (value: any): string[] => {
  if (!value) return [];
  try {
    if (Array.isArray(value)) return value.filter(Boolean);
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return [];
  }
};

const mergeUnique = (base: string[], extra: string[]) => {
  const set = new Set<string>();
  base.forEach((v) => v && set.add(v));
  extra.forEach((v) => v && set.add(v));
  return Array.from(set);
};

export async function GET(req: Request) {
  let conn: mysql.Connection | null = null;
  try {
    const url = new URL(req.url);
    const nome = url.searchParams.get('nome');
    const id = url.searchParams.get('id');
    conn = await mysql.createConnection(dbConfig);
    await ensureTables(conn);
    if (nome || id) {
      const [rows] = await conn.execute(
        'SELECT id, nome, telefone, email, endereco, cnpj, cep, solicitantes_json, emails_json FROM empresas WHERE nome = ? OR id = ? LIMIT 1',
        [nome || '', id || '']
      );
      const empresa = Array.isArray(rows) ? rows[0] : null;
      if (!empresa) return NextResponse.json(null, { status: 200 });
      return NextResponse.json(
        {
          ...empresa,
          solicitantes: parseJsonArray((empresa as any).solicitantes_json),
          emails: parseJsonArray((empresa as any).emails_json),
        },
        { status: 200 }
      );
    }

    const [rows] = await conn.execute('SELECT id, nome, telefone, email FROM empresas ORDER BY nome ASC');
    return NextResponse.json(rows, { status: 200 });
  } catch (e: any) {
    console.error('Erro listar empresas:', e);
    return NextResponse.json({ message: e.message || 'Erro ao listar' }, { status: 500 });
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(req: Request) {
  let conn: mysql.Connection | null = null;
  try {
    const body = await req.json();
    const {
      nome,
      telefone,
      email,
      endereco,
      cnpj,
      cep,
      solicitante,
      solicitantes,
      emails,
    } = body;
    if (!nome) {
      return NextResponse.json({ message: 'Nome obrigatório' }, { status: 400 });
    }
    conn = await mysql.createConnection(dbConfig);
    await ensureTables(conn);

    const [rows] = await conn.execute('SELECT id, solicitantes_json, emails_json FROM empresas WHERE nome = ? LIMIT 1', [nome]);
    const existente = Array.isArray(rows) ? rows[0] : null;

    const listaSolicitantes = mergeUnique(
      parseJsonArray(existente?.solicitantes_json),
      mergeUnique(parseJsonArray(solicitantes), solicitante ? [solicitante] : [])
    );

    const listaEmails = mergeUnique(
      parseJsonArray(existente?.emails_json),
      mergeUnique(parseJsonArray(emails), email ? [email] : [])
    );

    if (existente?.id) {
      await conn.execute(
        'UPDATE empresas SET telefone=?, email=?, endereco=?, cnpj=?, cep=?, solicitantes_json=?, emails_json=? WHERE id=?',
        [
          telefone || null,
          email || null,
          endereco || null,
          cnpj || null,
          cep || null,
          JSON.stringify(listaSolicitantes),
          JSON.stringify(listaEmails),
          existente.id,
        ]
      );
      return NextResponse.json({ id: existente.id, message: 'OK' }, { status: 200 });
    }

    const [result] = await conn.execute(
      'INSERT INTO empresas (nome, telefone, email, endereco, cnpj, cep, solicitantes_json, emails_json) VALUES (?,?,?,?,?,?,?,?)',
      [
        nome,
        telefone || null,
        email || null,
        endereco || null,
        cnpj || null,
        cep || null,
        JSON.stringify(listaSolicitantes),
        JSON.stringify(listaEmails),
      ]
    );
    const insertId = (result as any).insertId;
    return NextResponse.json({ id: insertId, message: 'OK' }, { status: 200 });
  } catch (e: any) {
    console.error('Erro criar empresa:', e);
    return NextResponse.json({ message: e.message || 'Erro ao criar' }, { status: 500 });
  } finally {
    if (conn) await conn.end();
  }
}
