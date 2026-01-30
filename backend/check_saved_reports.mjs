import mysql from 'mysql2/promise';

const c = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
});

const [rows] = await c.query(
  'SELECT id, os_id, empresa_nome FROM relatorio_entrada ORDER BY id DESC LIMIT 5'
);

console.log('[DATA] Últimos relatórios salvos:');
rows.forEach(row => {
  console.log(`  ID ${row.id}: ${row.os_id} - ${row.empresa_nome}`);
});

await c.end();
