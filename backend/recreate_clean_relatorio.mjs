import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function recriarTabelaLimpa() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🔄 Recriando tabela relatorio_entrada COMPLETAMENTE LIMPA...\n');
    
    // 1. Drop completamente
    console.log('1️⃣ Dropando tabela antiga...');
    try {
      await connection.query('DROP TABLE IF EXISTS relatorio_entrada');
      console.log('   ✅ Tabela removida');
    } catch (e) {
      console.log('   ⚠️', e.message);
    }
    
    // 2. Criar nova sem FKs nem nada
    console.log('\n2️⃣ Criando tabela nova SEM constraints...');
    await connection.query(`
CREATE TABLE relatorio_entrada (
  id INT AUTO_INCREMENT PRIMARY KEY,
  os_numero VARCHAR(100),
  data_entrada DATE,
  empresa_id INT,
  empresa_nome VARCHAR(255),
  solicitante VARCHAR(255),
  cnpj VARCHAR(30),
  email_empresa VARCHAR(255),
  endereco TEXT,
  telefone_empresa VARCHAR(30),
  cep VARCHAR(12),
  tecnico VARCHAR(255),
  telefone_tecnico VARCHAR(30),
  email_tecnico VARCHAR(255),
  cliente_telefone VARCHAR(30),
  equipamento VARCHAR(255),
  fabricante VARCHAR(255),
  modelo VARCHAR(255),
  numero_serie VARCHAR(255),
  observacoes TEXT,
  imagens LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('   ✅ Tabela criada');
    
    // 3. Verificar estrutura
    console.log('\n3️⃣ Verificando estrutura...');
    const [cols] = await connection.query('DESCRIBE relatorio_entrada');
    console.log(`   Total de colunas: ${cols.length}`);
    cols.forEach((col, idx) => {
      console.log(`   ${idx + 1}. ${col.Field.padEnd(20)} ${col.Type.padEnd(20)}`);
    });
    
    console.log('\n✅ Tabela recriada com sucesso SEM constraints!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    if (connection) await connection.end();
  }
}

recriarTabelaLimpa();
