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

async function insertTestData() {
  let connection;
  try {
    console.log('🔌 Conectando ao banco de dados...');
    connection = await mysql.createConnection(dbConfig);
    
    console.log('📋 Inserindo dados de teste para POP...');
    
    // Buscar uma OS para vincular
    const [osRows] = await connection.query('SELECT id FROM os LIMIT 1');
    const osId = osRows.length > 0 ? osRows[0].id : null;
    
    // Inserir peça de teste
    const [pecaResult] = await connection.query(
      'INSERT INTO pop_peca (os_id, nome, descricao, status) VALUES (?, ?, ?, ?)',
      [osId, 'Peça de Teste - Eixo Principal', 'Eixo principal para montagem do mecanismo', 'em_processo']
    );
    const pecaId = pecaResult.insertId;
    console.log(`✅ Peça de teste criada (ID: ${pecaId})`);
    
    // Inserir processos de teste
    const processos = [
      { nome: 'Acabamento', descricao: 'Acabamento superficial', status: 'em_andamento', observacao: 'Usar lixadeira' },
      { nome: 'Pintura', descricao: 'Aplicar tinta de proteção', status: 'nao_iniciado', observacao: 'Aguardando conclusão do acabamento' },
      { nome: 'Montagem', descricao: 'Montar componentes', status: 'nao_iniciado', observacao: null },
    ];
    
    for (const proc of processos) {
      const [procResult] = await connection.query(
        'INSERT INTO pop_processo (peca_id, nome, descricao, status, observacao) VALUES (?, ?, ?, ?, ?)',
        [pecaId, proc.nome, proc.descricao, proc.status, proc.observacao]
      );
      console.log(`✅ Processo "${proc.nome}" criado (ID: ${procResult.insertId})`);
    }
    
    console.log('🎉 Dados de teste inseridos com sucesso!');
    console.log('\n📝 Para adicionar fotos, use a interface do frontend e faça upload das imagens.');
    
  } catch (error) {
    console.error('❌ Erro ao inserir dados de teste:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

insertTestData();
