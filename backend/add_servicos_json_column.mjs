import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

async function addServicosJsonColumn() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('[INFO] Adicionando coluna servicos_json...');
    
    // Verificar se a coluna já existe
    const [existing] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'fabrica' 
      AND TABLE_NAME = 'relatorio_entrada' 
      AND COLUMN_NAME = 'servicos_json'
    `);
    
    if (existing.length > 0) {
      console.log('[INFO] Coluna servicos_json já existe!');
    } else {
      // Adicionar coluna servicos_json para armazenar estrutura completa dos serviços
      await connection.query(`
        ALTER TABLE relatorio_entrada 
        ADD COLUMN servicos_json LONGTEXT NULL 
        COMMENT 'JSON com estrutura completa: [{id, nome, observacoes, fotos: [{url, original, annotated}]}]'
      `);
      
      console.log('[OK] Coluna servicos_json adicionada com sucesso!');
    }
    
    // Verificar estrutura
    const [columns] = await connection.query(`
      SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_COMMENT 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'fabrica' 
      AND TABLE_NAME = 'relatorio_entrada' 
      AND COLUMN_NAME LIKE '%json%'
    `);
    
    console.log('\n[INFO] Colunas JSON na tabela:');
    console.table(columns);
    
    process.exit(0);
  } catch (error) {
    console.error('[ERROR]', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

addServicosJsonColumn();
