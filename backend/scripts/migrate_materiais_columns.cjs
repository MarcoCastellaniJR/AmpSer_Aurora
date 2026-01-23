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
    
    console.log('🔄 Altering relatorio_materiais_compra table to add missing columns...\n');
    
    try {
      console.log('  Adding column: nome');
      await conn.execute(`
        ALTER TABLE relatorio_materiais_compra 
        ADD COLUMN nome VARCHAR(255) NULL AFTER secao
      `);
      console.log('  ✅ nome column added');
    } catch (e) {
      if (e.message.includes('Duplicate column')) {
        console.log('  ℹ️  nome column already exists');
      } else {
        throw e;
      }
    }
    
    try {
      console.log('  Adding column: quantidade');
      await conn.execute(`
        ALTER TABLE relatorio_materiais_compra 
        ADD COLUMN quantidade INT DEFAULT 1 AFTER material
      `);
      console.log('  ✅ quantidade column added');
    } catch (e) {
      if (e.message.includes('Duplicate column')) {
        console.log('  ℹ️  quantidade column already exists');
      } else {
        throw e;
      }
    }
    
    try {
      console.log('  Adding column: is_manual');
      await conn.execute(`
        ALTER TABLE relatorio_materiais_compra 
        ADD COLUMN is_manual TINYINT(1) DEFAULT 0 AFTER quantidade
      `);
      console.log('  ✅ is_manual column added');
    } catch (e) {
      if (e.message.includes('Duplicate column')) {
        console.log('  ℹ️  is_manual column already exists');
      } else {
        throw e;
      }
    }
    
    // Modify secao to be nullable
    try {
      console.log('  Modifying column: secao (making nullable)');
      await conn.execute(`
        ALTER TABLE relatorio_materiais_compra 
        MODIFY COLUMN secao VARCHAR(255) NULL
      `);
      console.log('  ✅ secao column modified');
    } catch (e) {
      console.log('  ℹ️  secao already nullable');
    }
    
    console.log('\n✅ Migration completed successfully!');
    
    // Verify schema
    console.log('\n📋 Final Schema:');
    const [columns] = await conn.execute(`DESCRIBE relatorio_materiais_compra`);
    columns.forEach((col, idx) => {
      console.log(`  ${idx + 1}. ${col.Field.padEnd(20)} | ${col.Type.padEnd(30)} | ${col.Null}`);
    });
    
  } catch (e) {
    console.error('❌ Error:', e.message);
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

main();
