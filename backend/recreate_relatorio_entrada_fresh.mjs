import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

try {
  const connection = await mysql.createConnection(dbConfig);
  
  console.log('[INFO] Recriando tabela relatorio_entrada...\n');
  
  // 1. Remover tabela existente
  console.log('[STEP 1] Removendo tabela antiga...');
  await connection.query('DROP TABLE IF EXISTS relatorio_entrada');
  console.log('   [OK] Tabela removida\n');
  
  // 2. Criar tabela nova com estrutura limpa
  console.log('[STEP 2] Criando tabela nova...');
  const createTableSQL = `
    CREATE TABLE relatorio_entrada (
      id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID interno único',
      
      -- Informações da OS
      os_id VARCHAR(255) COMMENT 'Código da OS',
      data_entrada DATE COMMENT 'Data de entrada do relatório',
      
      -- Informações da Empresa
      empresa_id INT COMMENT 'ID da empresa',
      empresa_nome VARCHAR(255) COMMENT 'Nome da empresa',
      cnpj VARCHAR(30) COMMENT 'CNPJ da empresa',
      
      -- Informações do Solicitante
      solicitante VARCHAR(255) COMMENT 'Nome do solicitante',
      email_empresa VARCHAR(255) COMMENT 'Email da empresa',
      telefone_empresa VARCHAR(30) COMMENT 'Telefone da empresa',
      cep VARCHAR(12) COMMENT 'CEP da empresa',
      endereco TEXT COMMENT 'Endereço da empresa',
      
      -- Informações do Técnico
      tecnico VARCHAR(255) COMMENT 'Nome do técnico',
      telefone_tecnico VARCHAR(30) COMMENT 'Telefone do técnico',
      email_tecnico VARCHAR(255) COMMENT 'Email do técnico',
      
      -- Informações do Cliente
      cliente_telefone VARCHAR(30) COMMENT 'Telefone do cliente',
      
      -- Informações do Equipamento
      equipamento VARCHAR(255) COMMENT 'Tipo de equipamento',
      fabricante VARCHAR(255) COMMENT 'Fabricante',
      modelo VARCHAR(255) COMMENT 'Modelo',
      numero_serie VARCHAR(255) COMMENT 'Número de série',
      
      -- Informações do Relatório
      observacoes TEXT COMMENT 'Observações/Problema reportado',
      imagens_json LONGTEXT COMMENT 'JSON com referências das imagens',
      imagens_paths LONGTEXT COMMENT 'JSON com caminhos absolutos das imagens salvas',
      
      -- Timestamps
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Data de criação',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Data de última atualização',
      
      INDEX idx_os_id (os_id),
      INDEX idx_empresa_id (empresa_id),
      INDEX idx_data_entrada (data_entrada)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE utf8mb4_unicode_ci
  `;
  
  await connection.query(createTableSQL);
  console.log('   [OK] Tabela criada com sucesso\n');
  
  // 3. Verificar estrutura
  console.log('[STEP 3] Verificando estrutura...');
  const [columns] = await connection.query('DESCRIBE relatorio_entrada');
  
  console.log(`   Total de colunas: ${columns.length}\n`);
  columns.forEach((col, idx) => {
    const type = `${col.Type}${col.Null === 'YES' ? ' NULL' : ' NOT NULL'}`;
    console.log(`   [${(idx + 1).toString().padStart(2)}] ${col.Field.padEnd(20)} ${type.padEnd(30)} ${col.Key || ''}`);
  });
  
  await connection.end();
  console.log('\n[OK] Tabela recriada com sucesso!');
  
} catch (err) {
  console.error('[ERROR] Erro:', err.message);
  process.exit(1);
}
