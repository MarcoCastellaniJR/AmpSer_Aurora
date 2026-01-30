import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

(async () => {
  try {
    const conn = await mysql.createConnection(dbConfig);
    
    console.log('\n📋 === Estrutura da tabela orcamentos ===');
    const [columns] = await conn.query('DESCRIBE orcamentos');
    console.log(columns);
    
    await conn.end();
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
})();
