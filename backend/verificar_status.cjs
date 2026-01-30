const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function verificarStatusAtuais() {
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    console.log('🔍 Verificando orçamentos existentes...\n');
    
    const [orcamentos] = await connection.query(`
      SELECT id, numero, cliente, status 
      FROM orcamentos 
      ORDER BY id DESC
      LIMIT 20
    `);
    
    console.log(`📊 Total de orçamentos encontrados: ${orcamentos.length}\n`);
    
    if (orcamentos.length > 0) {
      console.table(orcamentos);
      
      // Contar por status
      const [statusCount] = await connection.query(`
        SELECT status, COUNT(*) as total
        FROM orcamentos
        GROUP BY status
      `);
      
      console.log('\n📈 Distribuição por status:');
      console.table(statusCount);
    } else {
      console.log('✅ Nenhum orçamento no banco ainda');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await connection.end();
  }
}

verificarStatusAtuais();
