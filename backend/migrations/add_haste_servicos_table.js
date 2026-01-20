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
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS relatorio_haste_servicos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        relatorio_id INT NOT NULL,
        servico VARCHAR(255) NOT NULL,
        sim BOOLEAN DEFAULT FALSE,
        nao BOOLEAN DEFAULT FALSE,
        dimensao VARCHAR(255),
        motivo LONGTEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE,
        INDEX idx_relatorio_id (relatorio_id)
      );
    `);
    console.log('✓ Tabela relatorio_haste_servicos criada/garantida.');
  } catch (e) {
    console.error('Erro na migração de haste_servicos:', e);
  } finally {
    await conn.end();
  }
}

migrate();
