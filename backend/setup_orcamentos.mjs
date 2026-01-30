import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
  port: process.env.DATABASE_PORT || 3306,
};

async function setupOrcamentos() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Conectado ao banco de dados');

    // Criar tabela
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS orcamentos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        numero VARCHAR(50) NOT NULL UNIQUE,
        cliente VARCHAR(150) NOT NULL,
        descricao TEXT NOT NULL,
        valor DECIMAL(12, 2) NOT NULL,
        percentual INT DEFAULT 0 CHECK (percentual >= 0 AND percentual <= 100),
        status ENUM('rascunho', 'enviado', 'aceito', 'recusado', 'finalizado') DEFAULT 'rascunho',
        data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        data_prevista_entrega DATE NOT NULL,
        data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_status (status),
        INDEX idx_cliente (cliente),
        INDEX idx_data_criacao (data_criacao)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;

    await connection.query(createTableSQL);
    console.log('✅ Tabela de orçamentos criada/verificada');

    // Verificar se já existem dados
    const [existingData] = await connection.query('SELECT COUNT(*) as count FROM orcamentos');
    
    if (existingData[0].count === 0) {
      console.log('📝 Inserindo dados de exemplo...');

      // Dados de exemplo
      const exemplos = [
        {
          numero: 'ORC-2026-001',
          cliente: 'Empresa ABC Ltda',
          descricao: 'Confecção de 50 peças de usinagem em alumínio com acabamento em anodização',
          valor: 2500.50,
          percentual: 75,
          status: 'aceito',
          data_prevista_entrega: '2026-02-15',
        },
        {
          numero: 'ORC-2026-002',
          cliente: 'Indústria XYZ',
          descricao: 'Fabricação de suporte metálico para máquina - quantidade: 10 unidades',
          valor: 1850.00,
          percentual: 45,
          status: 'enviado',
          data_prevista_entrega: '2026-02-20',
        },
        {
          numero: 'ORC-2026-003',
          cliente: 'Manufatura Brasil S.A.',
          descricao: 'Usinagem de peças em aço inox com tolerância de 0,05mm',
          valor: 3200.75,
          percentual: 20,
          status: 'rascunho',
          data_prevista_entrega: '2026-03-01',
        },
        {
          numero: 'ORC-2026-004',
          cliente: 'Distribuidora Comercial',
          descricao: 'Serviço de revestimento e pintura de estruturas metálicas',
          valor: 4500.00,
          percentual: 60,
          status: 'aceito',
          data_prevista_entrega: '2026-02-28',
        },
        {
          numero: 'ORC-2026-005',
          cliente: 'Empresa 360 Soluções',
          descricao: 'Fabricação de caixas de transmissão em plástico reforçado - 25 unidades',
          valor: 1200.00,
          percentual: 0,
          status: 'recusado',
          data_prevista_entrega: '2026-02-25',
        },
        {
          numero: 'ORC-2026-006',
          cliente: 'Fábrica Premium Ltda',
          descricao: 'Corte e dobra de chapas de aço carbono de espessura 3mm',
          valor: 2800.30,
          percentual: 30,
          status: 'enviado',
          data_prevista_entrega: '2026-03-10',
        },
        {
          numero: 'ORC-2026-007',
          cliente: 'Tech Solutions Inc',
          descricao: 'Usinagem de componentes eletrônicos em latão - lote de 100 peças',
          valor: 5600.00,
          percentual: 100,
          status: 'finalizado',
          data_prevista_entrega: '2026-01-20',
        },
        {
          numero: 'ORC-2026-008',
          cliente: 'Construtora Modelo',
          descricao: 'Fabricação de dobradiças e fechos em ferro galvanizado',
          valor: 980.50,
          percentual: 55,
          status: 'enviado',
          data_prevista_entrega: '2026-02-12',
        },
      ];

      for (const exemplo of exemplos) {
        const insertSQL = `
          INSERT INTO orcamentos 
          (numero, cliente, descricao, valor, percentual, status, data_prevista_entrega) 
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        await connection.query(insertSQL, [
          exemplo.numero,
          exemplo.cliente,
          exemplo.descricao,
          exemplo.valor,
          exemplo.percentual || 0,
          exemplo.status,
          exemplo.data_prevista_entrega,
        ]);
        console.log(`✅ Inserido: ${exemplo.numero}`);
      }

      console.log('✅ Todos os dados de exemplo foram inseridos!');
    } else {
      console.log('ℹ️ Tabela já contém dados. Pulando inserção de exemplos.');
      const [data] = await connection.query('SELECT COUNT(*) as count FROM orcamentos');
      console.log(`📊 Total de orçamentos no banco: ${data[0].count}`);
    }

    // Listar todos os orçamentos
    const [allData] = await connection.query(`
      SELECT 
        id, numero, cliente, valor, status, 
        DATE_FORMAT(data_criacao, '%d/%m/%Y') as data_entrada,
        DATE_FORMAT(data_prevista_entrega, '%d/%m/%Y') as data_prevista
      FROM orcamentos 
      ORDER BY data_criacao DESC
    `);

    console.log('\n📋 Orçamentos cadastrados:');
    console.table(allData);

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('✅ Conexão encerrada');
    }
  }
}

setupOrcamentos();
