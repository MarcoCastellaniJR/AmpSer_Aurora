// Script para testar os orçamentos no banco de dados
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

async function testarOrcamentos() {
  let connection;
  try {
    console.log('🔗 Conectando ao banco de dados...');
    connection = await mysql.createConnection(dbConfig);
    
    console.log('\n1️⃣ Verificando estrutura da tabela orcamentos:');
    const [structure] = await connection.query('DESCRIBE orcamentos');
    console.log('Colunas:', structure.map((col) => col.Field).join(', '));
    
    console.log('\n2️⃣ Contando orçamentos por status:');
    const [counts] = await connection.query(`
      SELECT status, COUNT(*) as total 
      FROM orcamentos 
      GROUP BY status
    `);
    console.table(counts);
    
    console.log('\n3️⃣ Listando todos os orçamentos:');
    const [orcamentos] = await connection.query(`
      SELECT id, numero, cliente, status, valor, data_criacao, data_enviar 
      FROM orcamentos 
      ORDER BY data_criacao DESC
    `);
    
    if (orcamentos.length === 0) {
      console.log('❌ Nenhum orçamento encontrado!');
    } else {
      console.log(`✅ Total: ${orcamentos.length} orçamentos\n`);
      orcamentos.forEach((orc) => {
        console.log(`  ID: ${orc.id}`);
        console.log(`  Número: ${orc.numero}`);
        console.log(`  Cliente: ${orc.cliente}`);
        console.log(`  Status: ${orc.status}`);
        console.log(`  Valor: R$ ${orc.valor}`);
        console.log(`  Criado: ${orc.data_criacao}`);
        console.log(`  Enviar em: ${orc.data_enviar}`);
        console.log(`  ---`);
      });
    }
    
    console.log('\n4️⃣ Testando query exata que o servidor usa:');
    const [result] = await connection.query('SELECT * FROM orcamentos ORDER BY data_criacao DESC');
    console.log(`Retornou ${result.length} orçamentos`);
    if (result.length > 0) {
      console.log('Primeiro orçamento:', JSON.stringify(result[0], null, 2));
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔓 Conexão fechada');
    }
  }
}

testarOrcamentos();
