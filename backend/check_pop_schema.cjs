const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

(async () => {
  try {
    const conn = await mysql.createConnection(dbConfig);
    const [desc] = await conn.query('DESC pop_peca');
    console.log('Estrutura de pop_peca:');
    desc.forEach(row => {
      console.log(`  ${row.Field}: ${row.Type} ${row.Null === 'NO' ? 'NOT NULL' : ''}`);
    });
    await conn.end();
  } catch(e) { 
    console.error('Erro:', e.message); 
  }
})();
