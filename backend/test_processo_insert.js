import mysql from 'mysql2/promise';

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    console.log('=== ESTRUTURA COMPLETA DA TABELA processo ===\n');
    const [rows] = await connection.execute('DESC processo');
    rows.forEach(row => {
      console.log(`${row.Field}: ${row.Type} (${row.Null === 'NO' ? 'NOT NULL' : 'NULL'}${row.Default ? `, DEFAULT: ${row.Default}` : ''}, ${row.Key ? `KEY: ${row.Key}` : ''})`);
    });

    console.log('\n=== CONSTRAINTS E FOREIGN KEYS ===\n');
    const [constraints] = await connection.execute(`
      SELECT CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_NAME = 'processo' AND TABLE_SCHEMA = 'fabrica'
    `);
    console.log(constraints);

    console.log('\n=== TESTE DE INSERT ===\n');
    try {
      // Tenta inserir um processo de teste
      await connection.execute(`
        INSERT INTO processo (peca_id, nome_processo, status, ordem)
        VALUES (1, 'Teste INSERT', 'planejado', 1)
      `);
      console.log('✅ INSERT funcionou! Agora tentando SELECT...');
      
      const [test] = await connection.execute(`
        SELECT * FROM processo WHERE nome_processo = 'Teste INSERT'
      `);
      console.log('✅ Dado inserido:', test);
      
      // Deletar o teste
      await connection.execute(`
        DELETE FROM processo WHERE nome_processo = 'Teste INSERT'
      `);
      console.log('✅ Teste deletado');
    } catch (err) {
      console.error('❌ Erro no teste de INSERT:', err.message);
    }

  } catch (err) {
    console.error('❌ Erro geral:', err.message);
  } finally {
    await connection.end();
  }
})();
