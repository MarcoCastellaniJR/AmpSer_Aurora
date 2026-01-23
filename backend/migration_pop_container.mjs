import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function run() {
  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado ao banco');

    // 1) Criar tabela pop_container
    await conn.query(`
      CREATE TABLE IF NOT EXISTS pop_container (
        id INT AUTO_INCREMENT PRIMARY KEY,
        codigo INT UNIQUE NOT NULL,
        nome VARCHAR(255) NOT NULL,
        descricao_tarefa TEXT NULL,
        status ENUM('pendente','em_processo','concluida','rejeitada') NOT NULL DEFAULT 'pendente',
        criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        atualizado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    console.log('✅ Tabela pop_container criada/OK');

    // 2) Adicionar coluna pop_id em pop_peca
    try {
      await conn.query(`ALTER TABLE pop_peca ADD COLUMN pop_id INT NULL AFTER numero_pop`);
      console.log('✅ Coluna pop_id adicionada em pop_peca');
    } catch (e) {
      if (e.message.includes('Duplicate column')) console.log('⚠️ Coluna pop_id já existe');
      else throw e;
    }

    // 3) Backfill: criar containers para cada numero_pop distinto e vincular
    const [distinct] = await conn.query('SELECT DISTINCT numero_pop FROM pop_peca WHERE numero_pop IS NOT NULL');
    console.log(`🔎 POPs distintos encontrados: ${distinct.length}`);

    for (const row of distinct) {
      const codigo = row.numero_pop;
      // pegar um nome base de uma peça (se houver)
      const [one] = await conn.query('SELECT nome FROM pop_peca WHERE numero_pop = ? LIMIT 1', [codigo]);
      const nome = one[0]?.nome ? `POP ${codigo} - ${one[0].nome}` : `POP ${codigo}`;

      // criar container se não existir
      await conn.query('INSERT IGNORE INTO pop_container (codigo, nome, status) VALUES (?, ?, ?)', [codigo, nome, 'pendente']);
      const [container] = await conn.query('SELECT id FROM pop_container WHERE codigo = ?', [codigo]);
      const popId = container[0].id;

      // vincular peças ao pop_id
      await conn.query('UPDATE pop_peca SET pop_id = ? WHERE numero_pop = ?', [popId, codigo]);
    }

    // 4) Criar FK (se possível)
    try {
      await conn.query('ALTER TABLE pop_peca ADD CONSTRAINT fk_pop_peca_pop FOREIGN KEY (pop_id) REFERENCES pop_container(id)');
      console.log('✅ FK adicionada');
    } catch (e) {
      console.log('⚠️ Não adicionou FK (pode já existir ou InnoDB config):', e.message);
    }

    console.log('\n✅ Migration pop_container concluída');
  } catch (error) {
    console.error('❌ Erro na migration:', error.message);
  } finally {
    if (conn) await conn.end();
  }
}

run();
