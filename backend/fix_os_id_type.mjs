import mysql from 'mysql2/promise';

const c = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
});

console.log('[INFO] Alterando tipo de os_id para VARCHAR...');

try {
  // Alterar a coluna de INT para VARCHAR(60)
  await c.query('ALTER TABLE relatorio_entrada MODIFY COLUMN os_id VARCHAR(60)');
  console.log('[OK] os_id alterado para VARCHAR(60)');
  
  // Verificar
  const [r] = await c.query('DESCRIBE relatorio_entrada');
  const osIdCol = r.find(col => col.Field === 'os_id');
  console.log('[DATA] Nova estrutura de os_id:', osIdCol);
} catch (err) {
  console.error('[ERROR]', err.message);
}

await c.end();
