import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'root',
  database: process.env.DATABASE_NAME || 'fabrica',
};

export async function up() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('Creating relatorio_cabeçote_traseiro_servicos table...');
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS relatorio_cabeçote_traseiro_servicos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        relatorio_id INT NOT NULL,
        servico VARCHAR(255) NOT NULL,
        sim TINYINT(1) DEFAULT 0,
        nao TINYINT(1) DEFAULT 0,
        feito_feito TINYINT(1) DEFAULT 0,
        motivo TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE
      )
    `);
    
    console.log('✓ Table relatorio_cabeçote_traseiro_servicos created successfully');
    
    await connection.end();
  } catch (error) {
    console.error('✗ Error creating table:', error.message);
    throw error;
  }
}

export async function down() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('Dropping relatorio_cabeçote_traseiro_servicos table...');
    
    await connection.execute(`
      DROP TABLE IF EXISTS relatorio_cabeçote_traseiro_servicos
    `);
    
    console.log('✓ Table relatorio_cabeçote_traseiro_servicos dropped successfully');
    
    await connection.end();
  } catch (error) {
    console.error('✗ Error dropping table:', error.message);
    throw error;
  }
}

export { up as default };
