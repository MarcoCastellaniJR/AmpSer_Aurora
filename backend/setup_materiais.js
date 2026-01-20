// backend/setup_materiais.js
// Execute este arquivo com: node setup_materiais.js
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  charset: 'utf8mb4'
};

async function setupMateriais() {
  let connection = null;
  try {
    console.log('🔄 Conectando ao banco de dados...');
    connection = await mysql.createConnection(dbConfig);

    // Ler o arquivo SQL
    const sqlPath = path.join(__dirname, 'db_estrutura', 'materiais_schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('📝 Executando script SQL...');
    
    // Dividir por ; e executar cada comando
    const commands = sql.split(';').filter(cmd => cmd.trim());
    
    for (const command of commands) {
      if (command.trim()) {
        console.log(`  ✓ ${command.substring(0, 50)}...`);
        await connection.query(command);
      }
    }

    console.log('✅ Tabela de materiais criada com sucesso!');
    console.log('📊 Listando materiais:');
    
    // Listar os materiais criados
    const [rows] = await connection.query('SELECT id, nome, descricao FROM materiais ORDER BY nome');
    console.table(rows);

    console.log(`\n✨ Total de ${rows.length} materiais inseridos!`);

  } catch (error) {
    console.error('❌ Erro ao configurar materiais:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Desconectado do banco de dados');
    }
  }
}

// Executar
setupMateriais();
