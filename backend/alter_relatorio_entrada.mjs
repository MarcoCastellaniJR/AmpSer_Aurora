import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function alterarTabela() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔄 Iniciando alterações na tabela relatorio_entrada...\n');
    
    // Campos a adicionar
    const campos = [
      'os_numero VARCHAR(50) NULL AFTER os_id',
      'solicitante VARCHAR(150) NULL',
      'cnpj VARCHAR(20) NULL',
      'email_empresa VARCHAR(150) NULL',
      'endereco VARCHAR(300) NULL',
      'telefone_empresa VARCHAR(20) NULL',
      'cep VARCHAR(10) NULL',
      'tecnico VARCHAR(150) NULL',
      'telefone_tecnico VARCHAR(20) NULL',
      'email_tecnico VARCHAR(150) NULL'
    ];
    
    for (const campo of campos) {
      const query = `ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS ${campo}`;
      try {
        const [result] = await connection.query(query);
        console.log(`✅ ${campo.split(' ')[0]} adicionado`);
      } catch (err) {
        if (err.code !== 'ER_DUP_FIELDNAME') {
          console.error(`❌ Erro ao adicionar ${campo}:`, err.message);
        }
      }
    }
    
    // Verificar estrutura final
    console.log('\n📋 Estrutura final da tabela:\n');
    const [rows] = await connection.query('DESCRIBE relatorio_entrada');
    rows.forEach(row => {
      console.log(`  ${row.Field}: ${row.Type}`);
    });
    
    console.log('\n✅ Alterações concluídas!');
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

alterarTabela();
