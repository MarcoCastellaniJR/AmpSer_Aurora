const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  port: 3306
};

async function addColumns() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado ao banco de dados');

    // Verificar se as colunas já existem
    const [columns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'fabrica' 
      AND TABLE_NAME = 'orcamentos' 
      AND COLUMN_NAME IN ('data_enviar', 'data_fechamento')
    `);

    const existingColumns = columns.map(c => c.COLUMN_NAME);

    // Adicionar data_enviar se não existir
    if (!existingColumns.includes('data_enviar')) {
      await connection.query(`
        ALTER TABLE orcamentos 
        ADD COLUMN data_enviar DATE DEFAULT NULL
      `);
      console.log('✅ Coluna data_enviar adicionada');
    } else {
      console.log('ℹ️  Coluna data_enviar já existe');
    }

    // Adicionar data_fechamento se não existir
    if (!existingColumns.includes('data_fechamento')) {
      await connection.query(`
        ALTER TABLE orcamentos 
        ADD COLUMN data_fechamento DATE DEFAULT NULL
      `);
      console.log('✅ Coluna data_fechamento adicionada');
    } else {
      console.log('ℹ️  Coluna data_fechamento já existe');
    }

    // Atualizar orçamentos existentes com data_enviar (1 semana após criação)
    await connection.query(`
      UPDATE orcamentos 
      SET data_enviar = DATE_ADD(DATE(data_criacao), INTERVAL 7 DAY)
      WHERE status = 'rascunho' AND data_enviar IS NULL
    `);
    console.log('✅ data_enviar calculada para rascunhos existentes');

    // Atualizar orçamentos enviados com data_fechamento (1 semana após atualização)
    await connection.query(`
      UPDATE orcamentos 
      SET data_fechamento = DATE_ADD(DATE(COALESCE(data_atualizacao, data_criacao)), INTERVAL 7 DAY)
      WHERE status = 'enviado' AND data_fechamento IS NULL
    `);
    console.log('✅ data_fechamento calculada para enviados existentes');

    console.log('✅ Migração concluída com sucesso!');
  } catch (error) {
    console.error('❌ Erro na migração:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addColumns();
