import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function testarInsert() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    console.log('🧪 Testando INSERT na tabela relatorio_entrada...\n');
    
    const campos = [
      'os_id', 'data_entrada', 'empresa_id', 'empresa_nome',
      'solicitante', 'cnpj', 'email_empresa', 'endereco',
      'telefone_empresa', 'cep', 'tecnico', 'telefone_tecnico',
      'email_tecnico', 'cliente_telefone', 'equipamento',
      'fabricante', 'modelo', 'numero_serie', 'observacoes', 'imagens'
    ];
    
    const valores = [
      '74-75-76',           // os_id
      '2026-01-29',         // data_entrada
      1,                    // empresa_id
      'EMPRESA TEST',       // empresa_nome
      'João Silva',         // solicitante
      '12.345.678/0001-90', // cnpj
      'test@email.com',     // email_empresa
      'Rua ABC, 123',       // endereco
      '(11) 98765-4321',    // telefone_empresa
      '01234-567',          // cep
      'Castellani',         // tecnico
      '(11) 98765-4321',    // telefone_tecnico
      'tech@email.com',     // email_tecnico
      '(11) 98765-4321',    // cliente_telefone
      'Cilindro Hidráulico',// equipamento
      'Bosch',              // fabricante
      'Model-X',            // modelo
      'SN-12345',           // numero_serie
      'Equipamento com defeito', // observacoes
      '[]'                  // imagens
    ];
    
    const placeholders = campos.map(() => '?').join(', ');
    const query = `INSERT INTO relatorio_entrada (${campos.join(', ')}) VALUES (${placeholders})`;
    
    console.log('Query:', query);
    console.log('\nValores:');
    campos.forEach((campo, idx) => {
      console.log(`  [${idx}] ${campo.padEnd(20)}: ${valores[idx]}`);
    });
    
    console.log('\n🔄 Executando INSERT...');
    const [result] = await connection.query(query, valores);
    
    console.log('\n✅ INSERT bem-sucedido!');
    console.log(`   ID gerado: ${result.insertId}`);
    
  } catch (error) {
    console.error('\n❌ ERRO ao fazer INSERT:');
    console.error('   Mensagem:', error.message);
    console.error('   Code:', error.code);
    console.error('   SQL:', error.sql);
  } finally {
    if (connection) await connection.end();
  }
}

testarInsert();
