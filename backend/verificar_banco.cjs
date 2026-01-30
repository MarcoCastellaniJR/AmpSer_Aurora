const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  port: 3306
};

async function verificarBanco() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado ao banco de dados\n');

    // Verificar estrutura da tabela
    const [cols] = await connection.query('DESCRIBE orcamentos');
    console.log('📋 ESTRUTURA DA TABELA ORCAMENTOS:\n');
    console.log('Field'.padEnd(25) + ' | Type'.padEnd(20) + ' | Null | Key | Default');
    console.log('-'.repeat(85));
    cols.forEach(col => {
      console.log(
        col.Field.padEnd(25) + ' | ' +
        col.Type.padEnd(20) + ' | ' +
        col.Null.padEnd(4) + ' | ' +
        (col.Key || '-').padEnd(3) + ' | ' +
        (col.Default || '-')
      );
    });

    // Contar registros
    const [count] = await connection.query('SELECT COUNT(*) as total FROM orcamentos');
    console.log(`\n✅ Total de registros: ${count[0].total}`);

    // Verificar dados
    const [data] = await connection.query('SELECT id, numero, cliente, status, data_enviar, data_fechamento FROM orcamentos LIMIT 3');
    if (data.length > 0) {
      console.log('\n📊 Amostra de dados:');
      data.forEach(row => {
        console.log(`  - ${row.numero} (${row.cliente}): ${row.status} | Enviar: ${row.data_enviar} | Fechar: ${row.data_fechamento}`);
      });
    }

    console.log('\n✅ VERIFICAÇÃO CONCLUÍDA - TUDO PRONTO!');
    console.log('   Você pode apagar os dados com: DELETE FROM orcamentos;');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

verificarBanco();
