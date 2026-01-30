const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

async function criarOrcamentosTeste() {
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    console.log('🔨 Criando orçamentos de teste...\n');
    
    const orcamentosTeste = [
      {
        numero: 'ORC-2026-001',
        cliente: 'Empresa Teste A',
        descricao: 'Reparo em máquina industrial',
        valor: 5000.00,
        percentual: 15.50,
        status: 'entrada_orcamento'
      },
      {
        numero: 'ORC-2026-002',
        cliente: 'Empresa Teste B',
        descricao: 'Manutenção preventiva completa',
        valor: 8500.00,
        percentual: 25.00,
        status: 'relatorio_tecnico'
      },
      {
        numero: 'ORC-2026-003',
        cliente: 'Empresa Teste C',
        descricao: 'Troca de componentes',
        valor: 3200.00,
        percentual: 10.00,
        status: 'cotacao'
      }
    ];
    
    for (const orc of orcamentosTeste) {
      const dataEnviar = new Date();
      dataEnviar.setDate(dataEnviar.getDate() + 7);
      
      const [result] = await connection.query(`
        INSERT INTO orcamentos (numero, cliente, descricao, valor, percentual, status, data_enviar)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [orc.numero, orc.cliente, orc.descricao, orc.valor, orc.percentual, orc.status, dataEnviar]);
      
      console.log(`✅ Orçamento criado: ${orc.numero} - Status: ${orc.status}`);
    }
    
    console.log('\n📊 Orçamentos criados com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await connection.end();
  }
}

criarOrcamentosTeste();
