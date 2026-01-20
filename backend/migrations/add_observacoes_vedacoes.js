import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function migrate() {
  const conn = await mysql.createConnection({
    host: process.env.DATABASE_HOST || 'localhost',
    user: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || 'root',
    database: process.env.DATABASE_NAME || 'fabrica',
  });

  try {
    const [rows] = await conn.execute(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'relatorios' AND COLUMN_NAME = 'observacoes_vedacoes'`,
      [process.env.DATABASE_NAME || 'fabrica']
    );

    const exists = Array.isArray(rows) && rows.length > 0;

    if (!exists) {
      console.log('Adicionando coluna observacoes_vedacoes em relatorios...');
      await conn.execute(`ALTER TABLE relatorios ADD COLUMN observacoes_vedacoes LONGTEXT NULL AFTER observacoes_gerais`);
      console.log('✓ Coluna adicionada com sucesso.');
    } else {
      console.log('Coluna observacoes_vedacoes já existe.');
    }
  } catch (e) {
    console.error('Erro na migração:', e);
  } finally {
    await conn.end();
  }
}

migrate();
