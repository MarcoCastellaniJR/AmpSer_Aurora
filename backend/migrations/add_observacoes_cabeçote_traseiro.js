import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'root',
  database: process.env.DATABASE_NAME || 'fabrica',
};

export async function up() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('Adding observacoes_cabeçote_traseiro column to relatorios...');
    
    await connection.execute(`
      ALTER TABLE relatorios 
      ADD COLUMN observacoes_cabeçote_traseiro LONGTEXT NULL
    `);
    
    console.log('✓ Column observacoes_cabeçote_traseiro added successfully');
    
    await connection.end();
  } catch (error) {
    console.error('✗ Error adding column:', error.message);
    throw error;
  }
}

export async function down() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('Removing observacoes_cabeçote_traseiro column from relatorios...');
    
    await connection.execute(`
      ALTER TABLE relatorios 
      DROP COLUMN observacoes_cabeçote_traseiro
    `);
    
    console.log('✓ Column observacoes_cabeçote_traseiro removed successfully');
    
    await connection.end();
  } catch (error) {
    console.error('✗ Error removing column:', error.message);
    throw error;
  }
}
