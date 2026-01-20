import mysql from 'mysql2/promise';

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    console.log('🔧 Adicionando coluna os_id à tabela peca...\n');
    
    // Primeiro, verificar se a coluna já existe
    const [columns] = await connection.execute('DESC peca');
    const hasOsId = columns.some(col => col.Field === 'os_id');
    
    if (hasOsId) {
      console.log('✅ Coluna os_id já existe na tabela peca');
    } else {
      // Adicionar coluna os_id
      await connection.execute(`
        ALTER TABLE peca 
        ADD COLUMN os_id INT NOT NULL AFTER id
      `);
      console.log('✅ Coluna os_id adicionada com sucesso!');
    }

    // Verificar estrutura atualizada
    const [rows] = await connection.execute('DESC peca');
    console.log('\n=== ESTRUTURA ATUAL DA TABELA peca ===\n');
    console.log(rows);

  } catch (err) {
    console.error('❌ Erro:', err.message);
  } finally {
    await connection.end();
  }
})();
