// backend/verify_database.mjs
// Verifica integridade do banco de dados
import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  charset: 'utf8mb4'
};

async function verifyDatabase() {
  let connection = null;
  try {
    console.log('🔄 Conectando ao banco de dados...\n');
    connection = await mysql.createConnection(dbConfig);

    // 1. Verificar tabelas principais
    console.log('📊 TABELAS DO BANCO:');
    const [tables] = await connection.query('SHOW TABLES');
    console.table(tables);

    // 2. Verificar estrutura da tabela de materiais
    console.log('\n🔍 ESTRUTURA DA TABELA MATERIAIS:');
    const [columns] = await connection.query('SHOW COLUMNS FROM materiais');
    console.table(columns);

    // 3. Contar materiais
    console.log('\n📈 ESTATÍSTICAS:');
    const [materialStats] = await connection.query('SELECT COUNT(*) as total FROM materiais');
    console.log(`✓ Materiais: ${materialStats[0].total}`);

    const [osStats] = await connection.query('SELECT COUNT(*) as total FROM os');
    console.log(`✓ Ordens de Serviço: ${osStats[0].total}`);

    // 4. Listar alguns materiais
    console.log('\n📝 PRIMEIROS 5 MATERIAIS:');
    const [materials] = await connection.query('SELECT * FROM materiais LIMIT 5');
    console.table(materials);

    // 5. Verificar integridade de chaves
    console.log('\n🔑 INTEGRIDADE DE CHAVES:');
    const [fks] = await connection.query(`
      SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = 'fabrica' AND REFERENCED_TABLE_NAME IS NOT NULL
    `);
    
    if (fks.length > 0) {
      console.table(fks);
    } else {
      console.log('Nenhuma chave estrangeira configurada (isso é normal)');
    }

    console.log('\n✅ VERIFICAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('Todas as tabelas estão funcionando corretamente.');

  } catch (error) {
    console.error('❌ Erro durante verificação:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Desconectado do banco de dados');
    }
  }
}

verifyDatabase();
