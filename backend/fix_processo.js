import mysql from 'mysql2/promise';

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    console.log('🔧 Atualizando tabela processo...\n');
    
    // Verificar colunas existentes
    const [columns] = await connection.execute('DESC processo');
    const colNames = new Set(columns.map(col => col.Field));
    
    // Adicionar colunas faltantes
    const colsToAdd = [
      { name: 'peca_id', sql: 'ALTER TABLE processo ADD COLUMN peca_id INT NOT NULL' },
      { name: 'nome_processo', sql: 'ALTER TABLE processo ADD COLUMN nome_processo VARCHAR(255)' },
      { name: 'status', sql: 'ALTER TABLE processo ADD COLUMN status VARCHAR(50) DEFAULT "planejado"' },
      { name: 'data_inicio_real', sql: 'ALTER TABLE processo ADD COLUMN data_inicio_real DATETIME' },
      { name: 'data_fim_real', sql: 'ALTER TABLE processo ADD COLUMN data_fim_real DATETIME' },
      { name: 'funcionario_id', sql: 'ALTER TABLE processo ADD COLUMN funcionario_id INT' },
      { name: 'duracao_horas', sql: 'ALTER TABLE processo ADD COLUMN duracao_horas INT' },
      { name: 'ordem', sql: 'ALTER TABLE processo ADD COLUMN ordem INT DEFAULT 1' }
    ];
    
    for (const col of colsToAdd) {
      if (!colNames.has(col.name)) {
        console.log(`  Adding ${col.name}...`);
        await connection.execute(col.sql);
        console.log(`  ✅ ${col.name} adicionada`);
      } else {
        console.log(`  ✓ ${col.name} já existe`);
      }
    }

    console.log('\n=== ESTRUTURA FINAL DA TABELA processo ===\n');
    const [rows] = await connection.execute('DESC processo');
    rows.forEach(row => {
      console.log(`${row.Field}: ${row.Type}`);
    });

  } catch (err) {
    console.error('❌ Erro:', err.message);
  } finally {
    await connection.end();
  }
})();
