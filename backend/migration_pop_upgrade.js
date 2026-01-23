// Script para executar migration POP - Adicionar número de POP, descrição tarefa e dados JSON
const mysql = require('mysql2/promise');
const fs = require('fs');

const dbConfig = {
  host: '127.0.0.1',
  user: 'root',
  password: '',
  database: 'fabrica'
};

async function executeMigration() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado ao banco de dados');

    // Executar cada statement de alteração
    const statements = [
      `ALTER TABLE pop_peca ADD COLUMN numero_pop INT UNIQUE NOT NULL DEFAULT 1 AFTER id`,
      `ALTER TABLE pop_peca ADD COLUMN descricao_tarefa TEXT AFTER descricao`,
      `ALTER TABLE pop_peca ADD COLUMN dados_json JSON DEFAULT NULL AFTER descricao_tarefa`,
      `CREATE INDEX idx_numero_pop ON pop_peca(numero_pop)`,
    ];

    for (const stmt of statements) {
      try {
        await connection.query(stmt);
        console.log(`✅ Executado: ${stmt.substring(0, 60)}...`);
      } catch (e) {
        // Ignorar se coluna já existe
        if (e.message.includes('already exists') || e.message.includes('Duplicate column')) {
          console.log(`⚠️  Coluna já existe: ${stmt.substring(0, 60)}...`);
        } else {
          console.error(`❌ Erro: ${e.message}`);
        }
      }
    }

    // Verificar estrutura resultante
    const [rows] = await connection.query('DESC pop_peca');
    console.log('\n📋 Estrutura atualizada da tabela pop_peca:');
    console.table(rows.map(r => ({ Field: r.Field, Type: r.Type, Null: r.Null, Key: r.Key })));

    console.log('\n✅ Migration concluída com sucesso!');
  } catch (error) {
    console.error('❌ Erro na migration:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

executeMigration();
