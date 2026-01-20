import mysql from 'mysql2/promise';

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    console.log('🔧 Adicionando coluna status à tabela peca...\n');
    
    // Verificar se a coluna status existe
    const [columns] = await connection.execute('DESC peca');
    const hasStatus = columns.some(col => col.Field === 'status');
    
    if (!hasStatus) {
      // Adicionar coluna status
      await connection.execute(`
        ALTER TABLE peca 
        ADD COLUMN status VARCHAR(50) DEFAULT 'ativa' AFTER nome
      `);
      console.log('✅ Coluna status adicionada com sucesso!');
    } else {
      console.log('✅ Coluna status já existe na tabela peca');
    }

    // Verificar estrutura final
    const [rows] = await connection.execute('DESC peca');
    console.log('\n=== ESTRUTURA FINAL DA TABELA peca ===\n');
    rows.forEach(row => {
      console.log(`${row.Field}: ${row.Type} (${row.Null === 'NO' ? 'NOT NULL' : 'NULL'}, ${row.Default ? `DEFAULT: ${row.Default}` : 'NO DEFAULT'})`);
    });

  } catch (err) {
    console.error('❌ Erro:', err.message);
  } finally {
    await connection.end();
  }
})();
