const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

async function main() {
  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    
    console.log('Creating relatorio_materiais_compra table...');
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS relatorio_materiais_compra (
        id INT AUTO_INCREMENT PRIMARY KEY,
        relatorio_id INT NOT NULL,
        secao VARCHAR(255) NULL,
        nome VARCHAR(255) NULL,
        medidas TEXT,
        material TEXT,
        quantidade INT DEFAULT 1,
        is_manual TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE,
        INDEX idx_relatorio_materiais (relatorio_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    
    console.log('✅ Table created successfully');
    
    const [tables] = await conn.query("SHOW TABLES LIKE 'relatorio_materiais_compra'");
    console.log('Table exists:', tables.length > 0);
    
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    if (conn) await conn.end();
  }
}

main();
