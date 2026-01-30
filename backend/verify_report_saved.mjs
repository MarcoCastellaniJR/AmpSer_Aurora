import mysql from 'mysql2/promise';

const c = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
});

const [rows] = await c.query(
  'SELECT id, os_id, empresa_nome, imagens_json, imagens_paths FROM relatorio_entrada WHERE os_id = ?',
  ['OS-TEST-001']
);

console.log('[DATA] Relatório salvo:');
console.log(JSON.stringify(rows, null, 2));

if (rows.length > 0) {
  const row = rows[0];
  console.log('\n[OK] Relatório encontrado!');
  console.log('[ID]', row.id);
  console.log('[OS]', row.os_id);
  console.log('[EMPRESA]', row.empresa_nome);
  
  if (row.imagens_json) {
    const imgs = JSON.parse(row.imagens_json);
    console.log('[IMAGES JSON]', imgs);
  }
  
  if (row.imagens_paths) {
    const paths = JSON.parse(row.imagens_paths);
    console.log('[IMAGE PATHS]', paths);
  }
}

await c.end();
