import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
};

async function run() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('Adicionando coluna observacoes_camisa na tabela relatorios...');
    
    // Verificar se coluna já existe
    const [rows] = await connection.execute(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_NAME='relatorios' AND COLUMN_NAME='observacoes_camisa' AND TABLE_SCHEMA=DATABASE()`
    );
    
    if (rows.length === 0) {
      // Adicionar coluna
      await connection.execute(
        `ALTER TABLE relatorios ADD COLUMN observacoes_camisa LONGTEXT NULL AFTER observacoes_haste`
      );
      console.log('✓ Coluna observacoes_camisa adicionada com sucesso.');
    } else {
      console.log('✓ Coluna observacoes_camisa já existe.');
    }
    
  } catch (error) {
    console.error('Erro:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

run();
