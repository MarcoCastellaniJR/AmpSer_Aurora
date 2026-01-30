const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'fabrica'
};

(async () => {
  try {
    const conn = await mysql.createConnection(dbConfig);
    
    console.log('\n📊 === Status ÚNICOS encontrados ===');
    const [statuses] = await conn.query('SELECT DISTINCT status FROM orcamentos');
    console.log(statuses);
    
    console.log('\n📋 === Todos os Orçamentos ===');
    const [allOrcamentos] = await conn.query('SELECT id, numero, os_codigo, os_nome, cliente, status FROM orcamentos');
    console.log(allOrcamentos);
    
    await conn.end();
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
})();
