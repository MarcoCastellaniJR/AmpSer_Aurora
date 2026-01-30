import mysql from 'mysql2/promise';

const conn = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
});

const [cols] = await conn.query('DESCRIBE relatorio_entrada');
console.log('[INFO] Current table structure:');
cols.forEach(c => {
  console.log(`  ${c.Field}: ${c.Type} (${c.Null})`);
});

// Check if 'imagens' column exists
const hasOldColumn = cols.some(c => c.Field === 'imagens');
if (hasOldColumn) {
  console.log('[WARN] Old "imagens" column still exists!');
} else {
  console.log('[OK] No old "imagens" column found');
}

// Check for new columns
const hasNew = cols.some(c => c.Field === 'imagens_json' && c.Field === 'imagens_paths');
if (cols.some(c => c.Field === 'imagens_json') && cols.some(c => c.Field === 'imagens_paths')) {
  console.log('[OK] New columns imagens_json and imagens_paths exist');
}

await conn.end();
