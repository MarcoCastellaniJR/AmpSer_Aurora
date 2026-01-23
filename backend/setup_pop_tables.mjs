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

async function setupPopTables() {
  let connection;
  try {
    console.log('🔌 Conectando ao banco de dados...');
    connection = await mysql.createConnection(dbConfig);
    
    console.log('📋 Criando tabelas de POP...');
    
    // Tabela pop_peca
    await connection.query(`
      CREATE TABLE IF NOT EXISTS pop_peca (
        id INT AUTO_INCREMENT PRIMARY KEY,
        os_id INT NULL,
        nome VARCHAR(255) NOT NULL,
        descricao TEXT NULL,
        status ENUM('pendente', 'em_processo', 'concluida', 'rejeitada') NOT NULL DEFAULT 'pendente',
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_peca_os (os_id),
        FOREIGN KEY (os_id) REFERENCES os(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('✅ Tabela pop_peca criada');
    
    // Tabela pop_processo
    await connection.query(`
      CREATE TABLE IF NOT EXISTS pop_processo (
        id INT AUTO_INCREMENT PRIMARY KEY,
        peca_id INT NOT NULL,
        nome VARCHAR(255) NOT NULL,
        descricao TEXT NULL,
        status ENUM('nao_iniciado', 'em_andamento', 'concluido', 'falha') NOT NULL DEFAULT 'nao_iniciado',
        observacao TEXT NULL,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_processo_peca (peca_id),
        FOREIGN KEY (peca_id) REFERENCES pop_peca(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('✅ Tabela pop_processo criada');
    
    // Tabela pop_foto
    await connection.query(`
      CREATE TABLE IF NOT EXISTS pop_foto (
        id INT AUTO_INCREMENT PRIMARY KEY,
        peca_id INT NOT NULL,
        descricao VARCHAR(255) NOT NULL,
        url VARCHAR(500) NOT NULL,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_foto_peca (peca_id),
        FOREIGN KEY (peca_id) REFERENCES pop_peca(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('✅ Tabela pop_foto criada');
    
    console.log('🎉 Todas as tabelas de POP foram criadas com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao criar tabelas de POP:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

setupPopTables();
