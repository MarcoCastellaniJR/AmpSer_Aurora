import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function aumentarColuna() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔄 Aumentando tamanho da coluna os_id...\n');
    
    // Aumentar coluna
    console.log('1️⃣ Executando ALTER TABLE...');
    await connection.query(`
      ALTER TABLE relatorio_entrada 
      MODIFY COLUMN os_id VARCHAR(255)
    `);
    console.log('   ✅ Coluna modificada para VARCHAR(255)');
    
    // Verificar
    console.log('\n2️⃣ Verificando estrutura...');
    const [cols] = await connection.query('DESCRIBE relatorio_entrada');
    const osIdCol = cols.find(c => c.Field === 'os_id');
    
    if (osIdCol) {
      console.log('   ✅ Coluna os_id:');
      console.log(`      Tipo: ${osIdCol.Type}`);
      console.log(`      Null: ${osIdCol.Null}`);
    }
    
    console.log('\n✅ Modificação concluída!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

aumentarColuna();
