import mysql from 'mysql2/promise';

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    const [rows] = await connection.execute('DESC processo');
    console.log('=== TABELA processo ===\n');
    rows.forEach(r => console.log(`${r.Field}: ${r.Type}`));
  } catch (err) {
    console.error('❌ Erro:', err.message);
  } finally {
    await connection.end();
  }
})();
