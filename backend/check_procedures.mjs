import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function verificarProcedures() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔍 Verificando Stored Procedures e Functions...\n');
    
    const [procedures] = await connection.query(`
      SELECT 
        ROUTINE_NAME, 
        ROUTINE_TYPE, 
        ROUTINE_DEFINITION
      FROM 
        INFORMATION_SCHEMA.ROUTINES
      WHERE 
        ROUTINE_SCHEMA = 'fabrica'
        AND (ROUTINE_DEFINITION LIKE '%relatorio_entrada%' AND ROUTINE_DEFINITION LIKE '%os_id%')
    `);
    
    if (procedures.length === 0) {
      console.log('✅ Nenhuma procedure/function com relatorio_entrada e os_id encontrada');
    } else {
      console.log(`❌ Encontradas ${procedures.length} procedure(s)/function(s):\n`);
      procedures.forEach((p, idx) => {
        console.log(`${idx + 1}. ${p.ROUTINE_NAME} (${p.ROUTINE_TYPE})`);
        console.log(`   Definition: ${p.ROUTINE_DEFINITION.substring(0, 300)}...\n`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

verificarProcedures();
