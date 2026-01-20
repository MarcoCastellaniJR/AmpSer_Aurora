import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
};

const tables = [
  {
    name: 'relatorio_embolo_servicos',
    sql: `CREATE TABLE IF NOT EXISTS relatorio_embolo_servicos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      relatorio_id INT NOT NULL,
      servico VARCHAR(255) NOT NULL,
      sim TINYINT(1) DEFAULT 0,
      nao TINYINT(1) DEFAULT 0,
      feito_feito TINYINT(1) DEFAULT 0,
      motivo TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE
    )`,
  },
  {
    name: 'relatorio_bucha_guia_servicos',
    sql: `CREATE TABLE IF NOT EXISTS relatorio_bucha_guia_servicos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      relatorio_id INT NOT NULL,
      servico VARCHAR(255) NOT NULL,
      sim TINYINT(1) DEFAULT 0,
      nao TINYINT(1) DEFAULT 0,
      feito_feito TINYINT(1) DEFAULT 0,
      motivo TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE
    )`,
  },
  {
    name: 'relatorio_amortecimento_servicos',
    sql: `CREATE TABLE IF NOT EXISTS relatorio_amortecimento_servicos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      relatorio_id INT NOT NULL,
      servico VARCHAR(255) NOT NULL,
      sim TINYINT(1) DEFAULT 0,
      nao TINYINT(1) DEFAULT 0,
      feito_feito TINYINT(1) DEFAULT 0,
      motivo TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE
    )`,
  },
  {
    name: 'relatorio_tirante_servicos',
    sql: `CREATE TABLE IF NOT EXISTS relatorio_tirante_servicos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      relatorio_id INT NOT NULL,
      servico VARCHAR(255) NOT NULL,
      sim TINYINT(1) DEFAULT 0,
      nao TINYINT(1) DEFAULT 0,
      feito_feito TINYINT(1) DEFAULT 0,
      motivo TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE
    )`,
  },
  {
    name: 'relatorio_munhao_servicos',
    sql: `CREATE TABLE IF NOT EXISTS relatorio_munhao_servicos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      relatorio_id INT NOT NULL,
      servico VARCHAR(255) NOT NULL,
      sim TINYINT(1) DEFAULT 0,
      nao TINYINT(1) DEFAULT 0,
      feito_feito TINYINT(1) DEFAULT 0,
      motivo TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE
    )`,
  },
  {
    name: 'relatorio_mancal_servicos',
    sql: `CREATE TABLE IF NOT EXISTS relatorio_mancal_servicos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      relatorio_id INT NOT NULL,
      servico VARCHAR(255) NOT NULL,
      sim TINYINT(1) DEFAULT 0,
      nao TINYINT(1) DEFAULT 0,
      feito_feito TINYINT(1) DEFAULT 0,
      motivo TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE
    )`,
  },
];

export async function up() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Creating new service tables...');
    for (const t of tables) {
      console.log(`Creating ${t.name} ...`);
      await connection.execute(t.sql);
    }
    console.log('✓ All new service tables created');
    await connection.end();
  } catch (error) {
    console.error('✗ Error creating tables:', error.message);
    throw error;
  }
}

export async function down() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Dropping new service tables...');
    for (const t of tables.reverse()) {
      console.log(`Dropping ${t.name} ...`);
      await connection.execute(`DROP TABLE IF EXISTS ${t.name}`);
    }
    console.log('✓ All new service tables dropped');
    await connection.end();
  } catch (error) {
    console.error('✗ Error dropping tables:', error.message);
    throw error;
  }
}
