const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function createLogsTable() {
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    console.log('🔨 Criando tabela orcamento_logs...');
    
    await connection.query(`
      CREATE TABLE IF NOT EXISTS orcamento_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        orcamento_id INT NOT NULL,
        status_anterior VARCHAR(50),
        status_novo VARCHAR(50) NOT NULL,
        usuario_nome VARCHAR(255) NOT NULL,
        observacao TEXT,
        data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (orcamento_id) REFERENCES orcamentos(id) ON DELETE CASCADE,
        INDEX idx_orcamento (orcamento_id),
        INDEX idx_data (data_criacao)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    console.log('✅ Tabela orcamento_logs criada com sucesso!');
    
    // Verificar estrutura
    const [columns] = await connection.query(`
      SHOW COLUMNS FROM orcamento_logs
    `);
    
    console.log('\n📋 Estrutura da tabela:');
    console.table(columns);
    
  } catch (error) {
    console.error('❌ Erro ao criar tabela:', error);
  } finally {
    await connection.end();
  }
}

createLogsTable();
