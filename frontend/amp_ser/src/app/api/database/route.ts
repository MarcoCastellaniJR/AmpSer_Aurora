import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const PASSWORD = process.env.DB_DASH_PASSWORD || 'Castellani8824!!';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  charset: 'utf8mb4',
};

function unauthorized() {
  return NextResponse.json({ message: 'Acesso negado' }, { status: 401 });
}

function sanitizeTable(name: string) {
  return /^[a-zA-Z0-9_]+$/.test(name);
}

async function ensureEmpresasColumns(conn: mysql.Connection) {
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

async function getPrimaryKey(conn: mysql.Connection, table: string): Promise<string | null> {
  const [rows] = await conn.query<any[]>(`SHOW KEYS FROM \`${table}\` WHERE Key_name = 'PRIMARY'`);
  if (rows.length > 0) return rows[0].Column_name as string;
  // fallback comum
  return 'id';
}

export async function GET(request: NextRequest) {
  const pass = request.headers.get('x-db-pass') || new URL(request.url).searchParams.get('password');
  if (pass !== PASSWORD) return unauthorized();

  let conn: mysql.Connection | null = null;
  try {
    const url = new URL(request.url);
    const table = url.searchParams.get('table');
    const limit = Number(url.searchParams.get('limit') || 100);
    const offset = Number(url.searchParams.get('offset') || 0);

    conn = await mysql.createConnection(dbConfig);

    if (!table) {
      const [rows] = await conn.query<any[]>(`SHOW TABLES`);
      const tables = rows.map((r) => Object.values(r)[0] as string);
      return NextResponse.json({ tables });
    }

    if (!sanitizeTable(table)) {
      return NextResponse.json({ message: 'Nome de tabela inválido' }, { status: 400 });
    }

    if (table === 'empresas') {
      await ensureEmpresasColumns(conn);
    }

    const [columns] = await conn.query<any[]>(`SHOW COLUMNS FROM \`${table}\``);
    const [rows] = await conn.query<any[]>(`SELECT * FROM \`${table}\` LIMIT ? OFFSET ?`, [limit, offset]);
    return NextResponse.json({ columns, rows });
  } catch (e: any) {
    console.error('Erro GET /api/database:', e);
    return NextResponse.json({ message: e.message || 'Erro interno' }, { status: 500 });
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(request: NextRequest) {
  const pass = request.headers.get('x-db-pass') || request.nextUrl.searchParams.get('password');
  if (pass !== PASSWORD) return unauthorized();

  let conn: mysql.Connection | null = null;
  try {
    const body = await request.json();
    const { table, row } = body || {};
    if (!table || !row || typeof row !== 'object') {
      return NextResponse.json({ message: 'Parâmetros inválidos' }, { status: 400 });
    }
    if (!sanitizeTable(table)) {
      return NextResponse.json({ message: 'Nome de tabela inválido' }, { status: 400 });
    }

    const keys = Object.keys(row);
    if (keys.length === 0) return NextResponse.json({ message: 'Nenhum campo informado' }, { status: 400 });

    const placeholders = keys.map(() => '?').join(',');
    const cols = keys.map((k) => `\`${k}\``).join(',');
    const values = keys.map((k) => row[k]);

    conn = await mysql.createConnection(dbConfig);
    await conn.execute(`INSERT INTO \`${table}\` (${cols}) VALUES (${placeholders})`, values);
    return NextResponse.json({ message: 'Inserido com sucesso' }, { status: 201 });
  } catch (e: any) {
    console.error('Erro POST /api/database:', e);
    return NextResponse.json({ message: e.message || 'Erro interno' }, { status: 500 });
  } finally {
    if (conn) await conn.end();
  }
}

export async function DELETE(request: NextRequest) {
  const pass = request.headers.get('x-db-pass') || request.nextUrl.searchParams.get('password');
  if (pass !== PASSWORD) return unauthorized();

  let conn: mysql.Connection | null = null;
  try {
    const body = await request.json();
    const { table, key, value } = body || {};
    if (!table || !key || typeof value === 'undefined') {
      return NextResponse.json({ message: 'Parâmetros inválidos' }, { status: 400 });
    }
    if (!sanitizeTable(table)) {
      return NextResponse.json({ message: 'Nome de tabela inválido' }, { status: 400 });
    }

    conn = await mysql.createConnection(dbConfig);
    const pk = key || (await getPrimaryKey(conn, table));
    const sql = `DELETE FROM \`${table}\` WHERE \`${pk}\` = ? LIMIT 1`;
    await conn.execute(sql, [value]);
    return NextResponse.json({ message: 'Deletado com sucesso' });
  } catch (e: any) {
    console.error('Erro DELETE /api/database:', e);
    return NextResponse.json({ message: e.message || 'Erro interno' }, { status: 500 });
  } finally {
    if (conn) await conn.end();
  }
}
