import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function verificarTriggers() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔍 Verificando triggers na tabela relatorio_entrada...\n');
    
    const [triggers] = await connection.query(
      "SELECT TRIGGER_NAME, EVENT_MANIPULATION, ACTION_STATEMENT FROM INFORMATION_SCHEMA.TRIGGERS WHERE TRIGGER_SCHEMA = 'fabrica' AND EVENT_OBJECT_TABLE = 'relatorio_entrada'"
    );
    
    if (triggers.length === 0) {
      console.log('✅ Nenhum trigger encontrado');
    } else {
      console.log(`❌ Encontrados ${triggers.length} trigger(s):\n`);
      triggers.forEach((t, idx) => {
        console.log(`${idx + 1}. ${t.TRIGGER_NAME}`);
        console.log(`   Event: ${t.EVENT_MANIPULATION}`);
        console.log(`   Action: ${t.ACTION_STATEMENT.substring(0, 100)}...\n`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

verificarTriggers();
