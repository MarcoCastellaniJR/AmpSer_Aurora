const mysql = require('mysql2/promise');

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    console.log('📋 Verificando processos criados:\n');
    const [processos] = await connection.query('SELECT * FROM processo ORDER BY id DESC LIMIT 10');
    console.table(processos);
    console.log(`\nTotal: ${processos.length} processos encontrados`);
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await connection.end();
  }
})();
