import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function recriarTabela() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('[INFO] Iniciando recriação da tabela relatorio_entrada...\n');
    
    // Drop foreign keys first
    console.log('[STEP 1] Removendo foreign keys...');
    try {
      await connection.query(`
        ALTER TABLE relatorios_entrada_imagens 
        DROP FOREIGN KEY relatorios_entrada_imagens_ibfk_1
      `);
      console.log('   [OK] FK removida');
    } catch (e) {
      console.log('   [INFO] Nenhuma FK encontrada (ok)');
    }
    
    // Drop existing table
    console.log('\n[STEP 2] Removendo tabela antiga...');
    try {
      await connection.query('DROP TABLE IF EXISTS relatorio_entrada');
      console.log('   [OK] Tabela removida');
    } catch (e) {
      console.log('   [WARN] Erro ao remover:', e.message);
    }
    
    // Create fresh table
    console.log('\n[STEP 3] Criando nova tabela...');
    const createTableQuery = `
CREATE TABLE relatorio_entrada (
  id INT AUTO_INCREMENT PRIMARY KEY,
  os_id VARCHAR(60),
  data_entrada DATE,
  empresa_id INT,
  empresa_nome VARCHAR(255),
  solicitante VARCHAR(255),
  cnpj VARCHAR(30),
  email_empresa VARCHAR(255),
  telefone_empresa VARCHAR(30),
  cep VARCHAR(12),
  endereco TEXT,
  tecnico VARCHAR(255),
  telefone_tecnico VARCHAR(30),
  email_tecnico VARCHAR(255),
  cliente_telefone VARCHAR(30),
  equipamento VARCHAR(255),
  fabricante VARCHAR(255),
  modelo VARCHAR(255),
  numero_serie VARCHAR(255),
  observacoes TEXT,
  imagens_json LONGTEXT,
  imagens_paths LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_os_id (os_id),
  INDEX idx_empresa_id (empresa_id),
  INDEX idx_data_entrada (data_entrada)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;
    
    await connection.query(createTableQuery);
    console.log('   [OK] Tabela criada com sucesso');
    
    // Verify structure
    console.log('\n[STEP 4] Verificando estrutura da tabela...');
    const [columns] = await connection.query('DESCRIBE relatorio_entrada');
    console.log('\n[DATA] Colunas criadas:');
    columns.forEach((col, idx) => {
      console.log(`   ${idx + 1}. ${col.Field.padEnd(25)} ${col.Type.padEnd(30)} ${col.Null === 'YES' ? '(nullable)' : '(NOT NULL)'}`);
    });
    
    console.log('\n[OK] Tabela relatorio_entrada recriada com sucesso!');
    console.log(`   Total de colunas: ${columns.length}`);
    
  } catch (error) {
    console.error('[ERROR] Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

recriarTabela();
