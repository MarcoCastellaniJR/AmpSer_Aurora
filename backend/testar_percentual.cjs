const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

async function testarPercentual() {
  let conn;
  try {
    console.log('📊 Verificando Percentuais:\n');
    conn = await mysql.createConnection(dbConfig);
    
    const [orc] = await conn.query('SELECT id, numero, percentual, valor FROM orcamentos LIMIT 5');
    
    orc.forEach(o => {
      console.log(`ID: ${o.id}, Número: ${o.numero}, Percentual: ${o.percentual}, Valor: ${o.valor}`);
    });
    
    // Verificar estrutura da coluna
    console.log('\n🔍 Estrutura da coluna percentual:');
    const [cols] = await conn.query('DESCRIBE orcamentos');
    const percentualCol = cols.find(c => c.Field === 'percentual');
    console.log(`  Tipo: ${percentualCol.Type}`);
    console.log(`  Pode ser NULL: ${percentualCol.Null}`);
    console.log(`  Default: ${percentualCol.Default}`);
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (conn) await conn.end();
  }
}

testarPercentual();
