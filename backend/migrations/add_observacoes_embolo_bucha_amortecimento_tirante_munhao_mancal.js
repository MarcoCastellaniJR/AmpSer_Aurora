import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
};

export async function up() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Adding observation columns for new sections...');
    await connection.execute(`
      ALTER TABLE relatorios
        ADD COLUMN observacoes_embolo LONGTEXT NULL,
        ADD COLUMN observacoes_bucha_guia LONGTEXT NULL,
        ADD COLUMN observacoes_amortecimento LONGTEXT NULL,
        ADD COLUMN observacoes_tirante LONGTEXT NULL,
        ADD COLUMN observacoes_munhao LONGTEXT NULL,
        ADD COLUMN observacoes_mancal LONGTEXT NULL
    `);
    console.log('✓ Observation columns added');
    await connection.end();
  } catch (error) {
    console.error('✗ Error adding observation columns:', error.message);
    throw error;
  }
}

export async function down() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Removing observation columns for new sections...');
    await connection.execute(`
      ALTER TABLE relatorios
        DROP COLUMN observacoes_embolo,
        DROP COLUMN observacoes_bucha_guia,
        DROP COLUMN observacoes_amortecimento,
        DROP COLUMN observacoes_tirante,
        DROP COLUMN observacoes_munhao,
        DROP COLUMN observacoes_mancal
    `);
    console.log('✓ Observation columns removed');
    await connection.end();
  } catch (error) {
    console.error('✗ Error removing observation columns:', error.message);
    throw error;
  }
}
