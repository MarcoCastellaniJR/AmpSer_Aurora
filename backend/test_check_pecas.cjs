const mysql = require('mysql2/promise');

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    console.log('📋 Verificando peças:\n');
    const [pecas] = await connection.query(`
      SELECT p.*, o.codigo as os_codigo
      FROM peca p
      LEFT JOIN os o ON p.os_id = o.id
      ORDER BY p.id DESC
      LIMIT 10
    `);
    console.table(pecas);
    console.log(`\nTotal: ${pecas.length} peças encontradas`);

    console.log('\n📋 Verificando OS:\n');
    const [os_list] = await connection.query('SELECT * FROM os LIMIT 10');
    console.table(os_list);
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await connection.end();
  }
})();
