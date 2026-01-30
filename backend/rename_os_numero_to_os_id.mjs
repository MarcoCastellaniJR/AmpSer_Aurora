import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function renomearColuna() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔄 Renomeando coluna os_numero para os_id...\n');
    
    // Renomear coluna
    console.log('1️⃣ Executando ALTER TABLE...');
    await connection.query(`
      ALTER TABLE relatorio_entrada 
      CHANGE COLUMN os_numero os_id VARCHAR(100)
    `);
    console.log('   ✅ Coluna renomeada');
    
    // Verificar estrutura
    console.log('\n2️⃣ Verificando estrutura...');
    const [cols] = await connection.query('DESCRIBE relatorio_entrada');
    
    const osIdCol = cols.find(c => c.Field === 'os_id');
    const osNumeroCol = cols.find(c => c.Field === 'os_numero');
    
    if (osIdCol && !osNumeroCol) {
      console.log('   ✅ Coluna os_id existe');
      console.log('   ✅ Coluna os_numero foi removida');
      console.log(`   Tipo: ${osIdCol.Type}`);
    } else if (osNumeroCol) {
      console.log('   ❌ Coluna os_numero ainda existe');
    } else {
      console.log('   ❌ Nenhuma das colunas encontrada');
    }
    
    console.log('\n✅ Renomeação concluída!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

renomearColuna();
