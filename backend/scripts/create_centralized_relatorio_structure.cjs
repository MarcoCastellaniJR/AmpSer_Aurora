const mysql = require('mysql2/promise');

async function createCentralizedStructure() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'castellani',
      database: 'fabrica'
    });

    console.log('🔗 Conectado ao MySQL');

    // Criar tabela centralizada para TODOS os itens do relatório
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS relatorio_itens (
        id INT AUTO_INCREMENT PRIMARY KEY,
        relatorio_id INT NOT NULL,
        secao VARCHAR(100) NOT NULL COMMENT 'Ex: VEDACOES, HASTE, CAMISA, etc',
        item_codigo VARCHAR(50) NOT NULL COMMENT 'Código único: VEDACOES_01, HASTE_01, etc',
        servico TEXT NOT NULL,
        sim TINYINT(1) DEFAULT 0,
        nao TINYINT(1) DEFAULT 0,
        troca TINYINT(1) DEFAULT 0,
        inclusao TINYINT(1) DEFAULT 0,
        dimensao VARCHAR(255) DEFAULT NULL,
        observacao TEXT DEFAULT NULL,
        ordem INT DEFAULT 0 COMMENT 'Ordem de exibição dentro da seção',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE,
        UNIQUE KEY unique_item (relatorio_id, item_codigo),
        INDEX idx_relatorio_secao (relatorio_id, secao),
        INDEX idx_item_codigo (item_codigo)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      COMMENT='Tabela centralizada para todos os itens de serviços do relatório';
    `;

    await connection.execute(createTableSQL);
    console.log('✅ Tabela relatorio_itens criada com sucesso!');

    // Verificar se existe
    const [tables] = await connection.execute(
      "SHOW TABLES LIKE 'relatorio_itens'"
    );
    console.log('📊 Tabela existe:', tables.length > 0);

    // Mostrar estrutura
    const [columns] = await connection.execute('DESCRIBE relatorio_itens');
    console.log('\n📋 Estrutura da tabela:');
    console.table(columns.map(col => ({
      Campo: col.Field,
      Tipo: col.Type,
      Nulo: col.Null,
      Chave: col.Key,
      Padrão: col.Default
    })));

  } catch (error) {
    console.error('❌ Erro:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createCentralizedStructure()
  .then(() => {
    console.log('\n✅ Estrutura centralizada criada com sucesso!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Falha ao criar estrutura:', error);
    process.exit(1);
  });
