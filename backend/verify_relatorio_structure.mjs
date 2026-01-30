import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function verificarTabela() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('📋 Verificando estrutura da tabela relatorio_entrada...\n');
    
    const [columns] = await connection.query('DESCRIBE relatorio_entrada');
    
    console.log('Colunas existentes:');
    columns.forEach((col, idx) => {
      console.log(`${idx + 1}. ${col.Field.padEnd(25)} ${col.Type.padEnd(30)} ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    console.log('\n🔍 Procurando por "os_id":');
    const hasOsId = columns.some(col => col.Field === 'os_id');
    if (hasOsId) {
      console.log('❌ ENCONTRADO: Coluna "os_id" existe');
    } else {
      console.log('✅ OK: Coluna "os_id" NÃO existe');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

verificarTabela();
