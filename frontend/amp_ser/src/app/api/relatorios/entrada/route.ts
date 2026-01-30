import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export const dynamic = 'force-dynamic';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  charset: 'utf8mb4',
};

async function ensureTables(conn: mysql.Connection) {
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS relatorio_entrada (
      id INT AUTO_INCREMENT PRIMARY KEY,
      os_id INT NULL,
      os_numero VARCHAR(60) NULL,
      data_entrada DATE NOT NULL,
      empresa_id INT NULL,
      empresa_nome VARCHAR(200) NOT NULL,
      solicitante VARCHAR(150) NULL,
      cnpj VARCHAR(30) NULL,
      email_empresa VARCHAR(150) NULL,
      endereco TEXT NULL,
      telefone_empresa VARCHAR(30) NULL,
      cep VARCHAR(12) NULL,
      tecnico VARCHAR(150) NULL,
      telefone_tecnico VARCHAR(30) NULL,
      email_tecnico VARCHAR(150) NULL,
      cliente_telefone VARCHAR(20) NULL,
      equipamento VARCHAR(150) NULL,
      fabricante VARCHAR(100) NULL,
      modelo VARCHAR(100) NULL,
      numero_serie VARCHAR(100) NULL,
      observacoes TEXT NULL,
      imagens TEXT NULL,
      relatorio_tecnico_id INT NULL,
      ativo TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_entrada_os (os_id),
      INDEX idx_entrada_empresa (empresa_id),
      INDEX idx_relatorio_tecnico (relatorio_tecnico_id),
      CONSTRAINT fk_relatorio_tecnico_id FOREIGN KEY (relatorio_tecnico_id) REFERENCES relatorios(id) ON DELETE SET NULL ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Garantir coluna em tabelas já existentes
  const [cols] = await conn.query(`SHOW COLUMNS FROM relatorio_entrada LIKE 'relatorio_tecnico_id'`);
  // @ts-ignore
  if (!cols || (Array.isArray(cols) && cols.length === 0)) {
    await conn.execute(`ALTER TABLE relatorio_entrada ADD COLUMN relatorio_tecnico_id INT NULL`);
    await conn.execute(`CREATE INDEX idx_relatorio_tecnico ON relatorio_entrada(relatorio_tecnico_id)`);
    await conn.execute(`ALTER TABLE relatorio_entrada ADD CONSTRAINT fk_relatorio_tecnico_id FOREIGN KEY (relatorio_tecnico_id) REFERENCES relatorios(id) ON DELETE SET NULL ON UPDATE CASCADE`);
  }

  // Garantir que os_id permita NULL (para casos sem OS vinculada)
  await conn.execute(`ALTER TABLE relatorio_entrada MODIFY os_id INT NULL`);

  const ensureColumn = async (column: string, ddl: string) => {
    const [cols] = await conn.query(`SHOW COLUMNS FROM relatorio_entrada LIKE ?`, [column]);
    // @ts-ignore
    if (!cols || (Array.isArray(cols) && cols.length === 0)) {
      await conn.execute(ddl);
    }
  };

  await ensureColumn('solicitante', 'ALTER TABLE relatorio_entrada ADD COLUMN solicitante VARCHAR(150) NULL');
  await ensureColumn('cnpj', 'ALTER TABLE relatorio_entrada ADD COLUMN cnpj VARCHAR(30) NULL');
  await ensureColumn('email_empresa', 'ALTER TABLE relatorio_entrada ADD COLUMN email_empresa VARCHAR(150) NULL');
  await ensureColumn('endereco', 'ALTER TABLE relatorio_entrada ADD COLUMN endereco TEXT NULL');
  await ensureColumn('telefone_empresa', 'ALTER TABLE relatorio_entrada ADD COLUMN telefone_empresa VARCHAR(30) NULL');
  await ensureColumn('cep', 'ALTER TABLE relatorio_entrada ADD COLUMN cep VARCHAR(12) NULL');
  await ensureColumn('tecnico', 'ALTER TABLE relatorio_entrada ADD COLUMN tecnico VARCHAR(150) NULL');
  await ensureColumn('telefone_tecnico', 'ALTER TABLE relatorio_entrada ADD COLUMN telefone_tecnico VARCHAR(30) NULL');
  await ensureColumn('email_tecnico', 'ALTER TABLE relatorio_entrada ADD COLUMN email_tecnico VARCHAR(150) NULL');
  await ensureColumn('os_numero', 'ALTER TABLE relatorio_entrada ADD COLUMN os_numero VARCHAR(60) NULL');
}

export async function GET(req: Request) {
  let conn: mysql.Connection | null = null;
  try {
    const url = new URL(req.url);
    const osId = url.searchParams.get('osId');
    const osNumero = url.searchParams.get('osNumero');
    conn = await mysql.createConnection(dbConfig);
    await ensureTables(conn);
    if (osNumero) {
      const [rows] = await conn.execute('SELECT * FROM relatorio_entrada WHERE os_numero = ? AND ativo = 1 ORDER BY id DESC LIMIT 1', [osNumero]);
      return NextResponse.json(rows, { status: 200 });
    }
    if (osId) {
      const [rows] = await conn.execute('SELECT * FROM relatorio_entrada WHERE os_id = ? AND ativo = 1 ORDER BY id DESC LIMIT 1', [osId]);
      return NextResponse.json(rows, { status: 200 });
    }
    const [rows] = await conn.execute('SELECT * FROM relatorio_entrada WHERE ativo = 1 ORDER BY id DESC LIMIT 50');
    return NextResponse.json(rows, { status: 200 });
  } catch (e: any) {
    console.error('Erro listar relatório entrada:', e);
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
      osId,
      osNumero,
      dataEntrada,
      empresaId,
      empresaNome,
      solicitante,
      cnpj,
      emailEmpresa,
      endereco,
      telefoneEmpresa,
      cep,
      tecnico,
      telefoneTecnico,
      emailTecnico,
      clienteTelefone,
      equipamento,
      fabricante,
      modelo,
      numeroSerie,
      observacoes,
      imagens,
      relatorioTecnicoId,
    } = body;
    if (!dataEntrada || !empresaNome) {
      return NextResponse.json({ message: 'Dados inválidos' }, { status: 400 });
    }
    conn = await mysql.createConnection(dbConfig);
    await ensureTables(conn);
    await conn.execute(
      `INSERT INTO relatorio_entrada (
        os_id, os_numero, data_entrada, empresa_id, empresa_nome, solicitante, cnpj, email_empresa, endereco, telefone_empresa, cep,
        tecnico, telefone_tecnico, email_tecnico, cliente_telefone, equipamento, fabricante, modelo, numero_serie, observacoes, imagens, relatorio_tecnico_id
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        osId,
        osNumero || null,
        dataEntrada,
        empresaId || null,
        empresaNome,
        solicitante || null,
        cnpj || null,
        emailEmpresa || null,
        endereco || null,
        telefoneEmpresa || null,
        cep || null,
        tecnico || null,
        telefoneTecnico || null,
        emailTecnico || null,
        clienteTelefone || null,
        equipamento || null,
        fabricante || null,
        modelo || null,
        numeroSerie || null,
        observacoes || null,
        imagens || null,
        relatorioTecnicoId || null,
      ]
    );
    return NextResponse.json({ message: 'OK' }, { status: 200 });
  } catch (e: any) {
    console.error('Erro salvar relatório entrada:', e);
    return NextResponse.json({ message: e.message || 'Erro ao salvar' }, { status: 500 });
  } finally {
    if (conn) await conn.end();
  }
}

export async function PUT(req: Request) {
  let conn: mysql.Connection | null = null;
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) return NextResponse.json({ message: 'ID necessário' }, { status: 400 });
    const body = await req.json();
    const {
      osId,
      osNumero,
      dataEntrada,
      empresaId,
      empresaNome,
      solicitante,
      cnpj,
      emailEmpresa,
      endereco,
      telefoneEmpresa,
      cep,
      tecnico,
      telefoneTecnico,
      emailTecnico,
      clienteTelefone,
      equipamento,
      fabricante,
      modelo,
      numeroSerie,
      observacoes,
      imagens,
      relatorioTecnicoId,
    } = body;
    if (!dataEntrada || !empresaNome) {
      return NextResponse.json({ message: 'Dados inválidos' }, { status: 400 });
    }
    conn = await mysql.createConnection(dbConfig);
    await ensureTables(conn);
    await conn.execute(
      `UPDATE relatorio_entrada SET 
        os_id=?, os_numero=?, data_entrada=?, empresa_id=?, empresa_nome=?, solicitante=?, cnpj=?, email_empresa=?, endereco=?, telefone_empresa=?, cep=?,
        tecnico=?, telefone_tecnico=?, email_tecnico=?, cliente_telefone=?, equipamento=?, fabricante=?, modelo=?, numero_serie=?, observacoes=?, imagens=?, relatorio_tecnico_id=?
       WHERE id=?`,
      [
        osId,
        osNumero || null,
        dataEntrada,
        empresaId || null,
        empresaNome,
        solicitante || null,
        cnpj || null,
        emailEmpresa || null,
        endereco || null,
        telefoneEmpresa || null,
        cep || null,
        tecnico || null,
        telefoneTecnico || null,
        emailTecnico || null,
        clienteTelefone || null,
        equipamento || null,
        fabricante || null,
        modelo || null,
        numeroSerie || null,
        observacoes || null,
        imagens || null,
        relatorioTecnicoId || null,
        id,
      ]
    );
    return NextResponse.json({ message: 'OK' }, { status: 200 });
  } catch (e: any) {
    console.error('Erro atualizar relatório entrada:', e);
    return NextResponse.json({ message: e.message || 'Erro ao atualizar' }, { status: 500 });
  } finally {
    if (conn) await conn.end();
  }
}

export async function DELETE(req: Request) {
  let conn: mysql.Connection | null = null;
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) return NextResponse.json({ message: 'ID necessário' }, { status: 400 });
    conn = await mysql.createConnection(dbConfig);
    await ensureTables(conn);
    await conn.execute('UPDATE relatorio_entrada SET ativo = 0 WHERE id = ? LIMIT 1', [id]);
    return NextResponse.json({ message: 'Removido' }, { status: 200 });
  } catch (e: any) {
    console.error('Erro deletar relatório entrada:', e);
    return NextResponse.json({ message: e.message || 'Erro ao deletar' }, { status: 500 });
  } finally {
    if (conn) await conn.end();
  }
}
