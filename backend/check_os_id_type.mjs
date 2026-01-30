import mysql from 'mysql2/promise';

const c = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
});

const [r] = await c.query('DESCRIBE relatorio_entrada');
const osIdColumn = r.find(col => col.Field === 'os_id');
console.log('[DATA] os_id column:', osIdColumn);

if (osIdColumn.Type === 'int') {
  console.log('[WARN] os_id is still INT! Need to fix this');
} else if (osIdColumn.Type.includes('varchar')) {
  console.log('[OK] os_id is VARCHAR as expected');
}

await c.end();
