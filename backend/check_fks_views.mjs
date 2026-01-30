import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function verificarFKs() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔍 Verificando Foreign Keys na tabela relatorio_entrada...\n');
    
    const [fks] = await connection.query(`
      SELECT 
        CONSTRAINT_NAME, 
        COLUMN_NAME, 
        REFERENCED_TABLE_NAME, 
        REFERENCED_COLUMN_NAME
      FROM 
        INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE 
        TABLE_SCHEMA = 'fabrica' 
        AND TABLE_NAME = 'relatorio_entrada'
        AND REFERENCED_TABLE_NAME IS NOT NULL
    `);
    
    if (fks.length === 0) {
      console.log('✅ Nenhuma Foreign Key encontrada');
    } else {
      console.log(`❌ Encontradas ${fks.length} Foreign Key(s):\n`);
      fks.forEach((fk, idx) => {
        console.log(`${idx + 1}. ${fk.CONSTRAINT_NAME}`);
        console.log(`   Coluna: ${fk.COLUMN_NAME}`);
        console.log(`   Referencia: ${fk.REFERENCED_TABLE_NAME}.${fk.REFERENCED_COLUMN_NAME}\n`);
      });
    }
    
    // Verificar também VIEWS
    console.log('\n🔍 Verificando VIEWs que usam relatorio_entrada...\n');
    
    const [views] = await connection.query(`
      SELECT 
        TABLE_NAME, 
        VIEW_DEFINITION
      FROM 
        INFORMATION_SCHEMA.VIEWS
      WHERE 
        TABLE_SCHEMA = 'fabrica' 
        AND VIEW_DEFINITION LIKE '%relatorio_entrada%'
    `);
    
    if (views.length === 0) {
      console.log('✅ Nenhuma VIEW encontrada');
    } else {
      console.log(`❌ Encontradas ${views.length} VIEW(s):\n`);
      views.forEach((v, idx) => {
        console.log(`${idx + 1}. ${v.TABLE_NAME}`);
        console.log(`   Definition: ${v.VIEW_DEFINITION.substring(0, 200)}...\n`);
      });
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

verificarFKs();
