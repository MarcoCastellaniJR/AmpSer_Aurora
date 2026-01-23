import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
  port: process.env.DATABASE_PORT || 3306,
};

async function setupFotoCampo() {
  let connection;
  try {
    console.log('🔌 Conectando ao banco de dados...');
    connection = await mysql.createConnection(dbConfig);
    
    console.log('📋 Criando tabela pop_foto_campo...');
    
    // Tabela pop_foto_campo para associar fotos a campos dinâmicos
    await connection.query(`
      CREATE TABLE IF NOT EXISTS pop_foto_campo (
        id INT AUTO_INCREMENT PRIMARY KEY,
        foto_id INT NOT NULL,
        peca_id INT NOT NULL,
        campo_nome VARCHAR(255) NOT NULL,
        status_campo ENUM('ok', 'analisar', 'recusado') NOT NULL,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_foto_campo_peca (peca_id),
        INDEX idx_foto_campo_nome (campo_nome),
        INDEX idx_foto_campo_status (status_campo),
        FOREIGN KEY (foto_id) REFERENCES pop_foto(id) ON DELETE CASCADE,
        FOREIGN KEY (peca_id) REFERENCES pop_peca(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('✅ Tabela pop_foto_campo criada com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao criar tabela:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

setupFotoCampo();
