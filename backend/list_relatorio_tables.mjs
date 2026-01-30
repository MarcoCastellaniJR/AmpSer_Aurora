import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function verificarTabelas() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('📋 Verificando tabelas que contêm "relatorio"...\n');
    
    const [tables] = await connection.query("SHOW TABLES LIKE '%relatorio%'");
    
    console.log('Tabelas encontradas:');
    tables.forEach(row => {
      const tableName = Object.values(row)[0];
      console.log(`  - ${tableName}`);
    });
    
    if (tables.length === 0) {
      console.log('  (nenhuma)');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

verificarTabelas();
