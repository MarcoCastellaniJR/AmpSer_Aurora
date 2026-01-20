// backend/limpar_materiais.mjs
// Limpa todos os materiais da tabela
import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  charset: 'utf8mb4'
};

async function limparMateriais() {
  let connection = null;
  try {
    console.log('🔄 Conectando ao banco de dados...');
    connection = await mysql.createConnection(dbConfig);

    console.log('🗑️  Deletando todos os materiais...');
    const [result] = await connection.query('DELETE FROM materiais');
    
    console.log(`✅ ${result.affectedRows} materiais deletados com sucesso!`);
    
    // Resetar o AUTO_INCREMENT
    await connection.query('ALTER TABLE materiais AUTO_INCREMENT = 1');
    console.log('🔄 AUTO_INCREMENT resetado para 1');
    
    // Verificar que está vazio
    const [rows] = await connection.query('SELECT COUNT(*) as total FROM materiais');
    console.log(`\n📊 Materiais restantes: ${rows[0].total}`);
    console.log('✨ Tabela pronta para adicionar novos materiais!');

  } catch (error) {
    console.error('❌ Erro ao limpar materiais:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Desconectado do banco de dados');
    }
  }
}

limparMateriais();
