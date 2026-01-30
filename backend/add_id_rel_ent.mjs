import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function adicionarIdRelEnt() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔄 Adicionando coluna id_rel_ent...\n');
    
    // Adicionar coluna
    console.log('1️⃣ Adicionando coluna id_rel_ent INT UNIQUE...');
    await connection.query(`
      ALTER TABLE relatorio_entrada 
      ADD COLUMN id_rel_ent INT UNIQUE AFTER id
    `);
    console.log('   ✅ Coluna adicionada');
    
    // Verificar estrutura
    console.log('\n2️⃣ Verificando estrutura...');
    const [cols] = await connection.query('DESCRIBE relatorio_entrada');
    
    console.log('\nPrimeiras colunas:');
    cols.slice(0, 5).forEach((col, idx) => {
      console.log(`   ${idx + 1}. ${col.Field.padEnd(20)} ${col.Type.padEnd(20)} ${col.Key}`);
    });
    
    console.log('\n✅ Coluna id_rel_ent adicionada com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

adicionarIdRelEnt();
