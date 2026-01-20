import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
};

async function run() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('Criando tabela relatorio_cabeçote_dianteiro_servicos...');
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS relatorio_cabeçote_dianteiro_servicos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        relatorio_id INT NOT NULL,
        servico VARCHAR(255) NOT NULL,
        sim BOOLEAN DEFAULT FALSE,
        nao BOOLEAN DEFAULT FALSE,
        feito_feito BOOLEAN DEFAULT FALSE,
        motivo LONGTEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE,
        INDEX idx_relatorio_id (relatorio_id)
      )
    `);
    
    console.log('✓ Tabela relatorio_cabeçote_dianteiro_servicos criada/garantida.');
    
  } catch (error) {
    console.error('Erro:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

run();
