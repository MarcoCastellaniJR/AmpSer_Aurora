const mysql = require('mysql2/promise');

async function main() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'castellani',
      database: 'fabrica'
    });
    const [rows] = await conn.query('SHOW TABLES');
    console.log(rows.map(r => Object.values(r)[0]));
  } catch (err) {
    console.error(err);
  } finally {
    if (conn) await conn.end();
  }
}

main();
