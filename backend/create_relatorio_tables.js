import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  port: 3306
};

async function createTables() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado ao banco de dados');

    // Criar tabela relatorio_cilindro
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS relatorio_cilindro (
        id INT AUTO_INCREMENT PRIMARY KEY,
        os_id INT NOT NULL,
        haste_detalhe TEXT,
        haste_medida VARCHAR(255),
        haste_troca VARCHAR(10) DEFAULT 'NAO',
        camisa_detalhe TEXT,
        camisa_medida VARCHAR(255),
        camisa_troca VARCHAR(10) DEFAULT 'NAO',
        portico_detalhe TEXT,
        portico_medida VARCHAR(255),
        portico_troca VARCHAR(10) DEFAULT 'NAO',
        observacoes_vedacoes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabela relatorio_cilindro criada');

    // Criar tabela relatorio_vedacoes
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS relatorio_vedacoes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        relatorio_id INT NOT NULL,
        vedacao_id INT NOT NULL,
        quantidade INT DEFAULT 1,
        observacao TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabela relatorio_vedacoes criada');

    // Criar tabela vedacao_opcoes
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS vedacao_opcoes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        descricao TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabela vedacao_opcoes criada');

    // Inserir vedações de exemplo
    await connection.execute(`
      INSERT IGNORE INTO vedacao_opcoes (id, nome) VALUES
      (1, 'Anel O-Ring NBR'),
      (2, 'Anel O-Ring Viton'),
      (3, 'Retentor Simples'),
      (4, 'Retentor Duplo'),
      (5, 'Gaxeta de Bronze'),
      (6, 'Anel de Vedação PU'),
      (7, 'Anel de Desgaste'),
      (8, 'Junta Metálica')
    `);
    console.log('✅ Vedações de exemplo inseridas');

    console.log('\n🎉 Todas as tabelas foram criadas com sucesso!');
  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
    process.exit(0);
  }
}

createTables();
