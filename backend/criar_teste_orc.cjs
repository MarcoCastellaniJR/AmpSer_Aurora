// Script para criar um orçamento de teste
const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

async function criarTesteOrcamento() {
  let connection;
  try {
    console.log('🔗 Conectando ao banco de dados...');
    connection = await mysql.createConnection(dbConfig);
    
    console.log('\n📝 Criando orçamento de teste...');
    
    const numero = `ORC-${Date.now()}`;
    const cliente = 'EMPRESA TESTE';
    const descricao = 'Orçamento de teste para verificar status ENVIADO';
    const valor = 1000.00;
    const percentual = 10;
    const status = 'enviado';
    const dataEnviar = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    console.log('Dados a inserir:');
    console.log('  Número:', numero);
    console.log('  Cliente:', cliente);
    console.log('  Valor: R$', valor);
    console.log('  Status:', status);
    console.log('  Data Enviar:', dataEnviar);
    
    const [result] = await connection.query(
      `INSERT INTO orcamentos 
       (numero, cliente, descricao, valor, percentual, status, data_prevista_entrega, data_enviar, data_fechamento) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [numero, cliente, descricao, valor, percentual, status, null, dataEnviar, null]
    );
    
    console.log('\n✅ Orçamento criado com ID:', result.insertId);
    
    console.log('\n📋 Verificando dados salvos:');
    const [check] = await connection.query('SELECT * FROM orcamentos WHERE id = ?', [result.insertId]);
    
    if (check.length > 0) {
      const orc = check[0];
      console.log('  ID:', orc.id);
      console.log('  Número:', orc.numero);
      console.log('  Cliente:', orc.cliente);
      console.log('  Status:', orc.status);
      console.log('  Valor:', orc.valor);
      console.log('  Data Enviar:', orc.data_enviar);
    }
    
    console.log('\n📊 Listando todos os orçamentos:');
    const [todos] = await connection.query('SELECT id, numero, cliente, status FROM orcamentos');
    console.log(`Total: ${todos.length} orçamentos`);
    todos.forEach((orc) => {
      console.log(`  - ${orc.numero} (${orc.cliente}) - Status: ${orc.status}`);
    });
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔓 Conexão fechada');
    }
  }
}

criarTesteOrcamento();
