const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function updateStatusEnum() {
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    console.log('🔨 Atualizando ENUM de status na tabela orcamentos...');
    
    // Alterar coluna status para aceitar novos valores
    await connection.query(`
      ALTER TABLE orcamentos 
      MODIFY COLUMN status ENUM(
        'entrada_orcamento',
        'relatorio_tecnico',
        'cotacao',
        'enviado',
        'recusado',
        'finalizado'
      ) DEFAULT 'entrada_orcamento'
    `);
    
    console.log('✅ ENUM de status atualizado com sucesso!');
    
    // Atualizar registros antigos (se houver)
    console.log('\n🔄 Migrando status antigos para novos...');
    
    // rascunho -> entrada_orcamento
    const [result1] = await connection.query(`
      UPDATE orcamentos SET status = 'entrada_orcamento' WHERE status = 'rascunho'
    `);
    console.log(`  ✅ ${result1.affectedRows} registros migrados: rascunho -> entrada_orcamento`);
    
    // aceito -> cotacao (ou pode ser relatorio_tecnico, dependendo da lógica)
    const [result2] = await connection.query(`
      UPDATE orcamentos SET status = 'cotacao' WHERE status = 'aceito'
    `);
    console.log(`  ✅ ${result2.affectedRows} registros migrados: aceito -> cotacao`);
    
    // Verificar estrutura atualizada
    const [columns] = await connection.query(`
      SHOW COLUMNS FROM orcamentos WHERE Field = 'status'
    `);
    
    console.log('\n📋 Estrutura da coluna status:');
    console.table(columns);
    
  } catch (error) {
    console.error('❌ Erro ao atualizar status:', error.message);
    if (error.message.includes('Unknown column')) {
      console.log('\n💡 Dica: Alguns status antigos podem não existir na tabela');
    }
  } finally {
    await connection.end();
  }
}

updateStatusEnum();
