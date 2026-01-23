const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

async function main() {
  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    
    console.log('Checking relatorio_materiais_compra table schema...\n');
    const [columns] = await conn.execute(`DESCRIBE relatorio_materiais_compra`);
    
    console.log('Table Columns:');
    console.log('━'.repeat(80));
    columns.forEach((col, idx) => {
      console.log(`${idx + 1}. ${col.Field.padEnd(20)} | ${col.Type.padEnd(30)} | ${col.Null} | ${col.Key} | ${col.Default || '-'}`);
    });
    console.log('━'.repeat(80));
    
    // Check if new columns exist
    const hasNome = columns.some(c => c.Field === 'nome');
    const hasQuantidade = columns.some(c => c.Field === 'quantidade');
    const hasIsManual = columns.some(c => c.Field === 'is_manual');
    
    console.log('\n✓ Schema Validation:');
    console.log(`  ${hasNome ? '✅' : '❌'} nome column exists`);
    console.log(`  ${hasQuantidade ? '✅' : '❌'} quantidade column exists`);
    console.log(`  ${hasIsManual ? '✅' : '❌'} is_manual column exists`);
    
    if (hasNome && hasQuantidade && hasIsManual) {
      console.log('\n✅ All required columns are present!');
    } else {
      console.log('\n❌ Some columns are missing!');
    }
    
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    if (conn) await conn.end();
  }
}

main();
