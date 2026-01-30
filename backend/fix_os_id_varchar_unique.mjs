import mysql from 'mysql2/promise';

const c = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
});

console.log('[INFO] Verificando tipo atual de os_id...');

const [cols] = await c.query('DESCRIBE relatorio_entrada');
const osIdCol = cols.find(col => col.Field === 'os_id');
console.log('[DATA] Tipo atual:', osIdCol.Type);

console.log('\n[INFO] Alterando os_id para VARCHAR(255)...');

try {
  // Alterar a coluna para VARCHAR(255) para suportar textos longos como "OS 74/75/76 - Cilindro Elevador da Enchedora"
  await c.query('ALTER TABLE relatorio_entrada MODIFY COLUMN os_id VARCHAR(255)');
  console.log('[OK] os_id alterado para VARCHAR(255)');
  
  // Adicionar índice único para evitar duplicatas (mas permite NULL)
  console.log('\n[INFO] Adicionando constraint UNIQUE...');
  try {
    await c.query('ALTER TABLE relatorio_entrada ADD UNIQUE KEY unique_os_id (os_id)');
    console.log('[OK] Constraint UNIQUE adicionada - os_id não pode se repetir');
  } catch (err) {
    if (err.code === 'ER_DUP_KEYNAME') {
      console.log('[INFO] Constraint UNIQUE já existe');
    } else {
      console.log('[WARN] Não foi possível adicionar UNIQUE:', err.message);
    }
  }
  
  // Verificar resultado
  const [newCols] = await c.query('DESCRIBE relatorio_entrada');
  const newOsIdCol = newCols.find(col => col.Field === 'os_id');
  console.log('\n[DATA] Nova estrutura de os_id:');
  console.log('  Tipo:', newOsIdCol.Type);
  console.log('  Key:', newOsIdCol.Key);
  console.log('  Null:', newOsIdCol.Null);
  
} catch (err) {
  console.error('[ERROR]', err.message);
  console.error('[STACK]', err.stack);
}

await c.end();
