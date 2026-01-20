import mysql from 'mysql2/promise';

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    console.log('=== ESTRUTURA DA TABELA peca ===\n');
    const [rows] = await connection.execute('DESC peca');
    console.log(rows);

    console.log('\n=== TODAS AS TABELAS ===\n');
    const [tables] = await connection.execute('SHOW TABLES');
    console.log(tables);

    console.log('\n=== ESTRUTURA DA TABELA os ===\n');
    const [osRows] = await connection.execute('DESC os');
    console.log(osRows);

  } catch (err) {
    console.error('Erro:', err.message);
  } finally {
    await connection.end();
  }
})();
