const mysql = require('mysql2/promise');

async function testNewStructure() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'castellani',
      database: 'fabrica'
    });

    console.log('🔗 Conectado ao MySQL\n');

    // 1. Verificar se as tabelas existem
    console.log('📋 Verificando estrutura...');
    const [relatorios] = await connection.execute("SHOW TABLES LIKE 'relatorios'");
    const [itens] = await connection.execute("SHOW TABLES LIKE 'relatorio_itens'");
    const [materiais] = await connection.execute("SHOW TABLES LIKE 'relatorio_materiais_compra'");
    
    console.log('✅ Tabela relatorios:', relatorios.length > 0 ? 'OK' : 'FALTA');
    console.log('✅ Tabela relatorio_itens:', itens.length > 0 ? 'OK' : 'FALTA');
    console.log('✅ Tabela relatorio_materiais_compra:', materiais.length > 0 ? 'OK' : 'FALTA');

    // 2. Verificar se existe OS de teste
    const [osRows] = await connection.execute(
      "SELECT id, codigo FROM ordens_servico WHERE codigo = 'OS-0000' LIMIT 1"
    );
    
    let osId;
    if (osRows.length === 0) {
      console.log('\n⚠️  OS-0000 não encontrada, criando...');
      const [result] = await connection.execute(
        "INSERT INTO ordens_servico (codigo, descricao, status) VALUES ('OS-0000', 'OS de Teste - Nova Estrutura', 'ativa')"
      );
      osId = result.insertId;
      console.log('✅ OS-0000 criada com ID:', osId);
    } else {
      osId = osRows[0].id;
      console.log('✅ OS-0000 já existe com ID:', osId);
    }

    // 3. Verificar empresa
    const [empresaRows] = await connection.execute("SELECT id FROM empresas LIMIT 1");
    if (empresaRows.length === 0) {
      console.log('❌ Nenhuma empresa encontrada no banco!');
      return;
    }
    const empresaId = empresaRows[0].id;
    console.log('✅ Empresa ID:', empresaId);

    // 4. Criar relatório de teste
    console.log('\n📝 Criando relatório de teste...');
    const [relResult] = await connection.execute(
      `INSERT INTO relatorios (
        os_id, empresa_id, os_numero, 
        observacoes_gerais, observacoes_haste, observacoes_camisa,
        status, ativo
      ) VALUES (?, ?, ?, ?, ?, ?, 'finalizado', 1)`,
      [osId, empresaId, '0000', 'Teste da nova estrutura centralizada', 'Haste OK', 'Camisa OK']
    );
    
    const relatorioId = relResult.insertId;
    console.log('✅ Relatório criado com ID:', relatorioId);

    // 5. Inserir itens de teste com códigos únicos
    console.log('\n📊 Inserindo itens de teste...');
    
    const testItems = [
      { secao: 'HASTE', codigo: 'HASTE_01', servico: 'MEDIDA ENCONTRADA HASTE DIANTEIRA', sim: 1, dimensao: '50mm', observacao: 'Pequeno risco' },
      { secao: 'HASTE', codigo: 'HASTE_02', servico: 'MEDIDA ENCONTRADA HASTE TRASEIRA', nao: 1 },
      { secao: 'HASTE', codigo: 'HASTE_03', servico: 'BANHO DE CROMO', sim: 1, observacao: 'Necessário' },
      { secao: 'HASTE', codigo: 'HASTE_07', servico: 'TROCA DA HASTE', nao: 1 },
      { secao: 'CAMISA', codigo: 'CAMISA_01', servico: 'MEDIDA ENCONTRADA', sim: 1, dimensao: '100mm' },
      { secao: 'CAMISA', codigo: 'CAMISA_08', servico: 'TROCA DA CAMISA', nao: 1 },
      { secao: 'EMBOLO', codigo: 'EMBOLO_01', servico: 'MEDIDA ENCONTRADA', sim: 1, dimensao: '95mm', observacao: 'Desgaste uniforme' },
      { secao: 'EMBOLO', codigo: 'EMBOLO_04', servico: 'TROCA DO EMBOLO', nao: 1 }
    ];

    for (const item of testItems) {
      await connection.execute(
        `INSERT INTO relatorio_itens (
          relatorio_id, secao, item_codigo, servico, sim, nao, dimensao, observacao, ordem
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          relatorioId,
          item.secao,
          item.codigo,
          item.servico,
          item.sim || 0,
          item.nao || 0,
          item.dimensao || null,
          item.observacao || null,
          0
        ]
      );
    }
    
    console.log(`✅ ${testItems.length} itens inseridos`);

    // 6. Inserir material de teste
    console.log('\n🔧 Inserindo material de teste...');
    await connection.execute(
      `INSERT INTO relatorio_materiais_compra (relatorio_id, secao, medidas, material)
       VALUES (?, ?, ?, ?)`,
      [relatorioId, 'Troca de Haste', '50mm x 2m', 'Aço 1045']
    );
    console.log('✅ Material inserido');

    // 7. Verificar dados inseridos
    console.log('\n🔍 Verificando dados...');
    
    const [relCheck] = await connection.execute(
      'SELECT * FROM relatorios WHERE id = ?',
      [relatorioId]
    );
    console.log('📄 Relatório:', relCheck[0]);

    const [itensCheck] = await connection.execute(
      'SELECT secao, item_codigo, servico, sim, nao, dimensao, observacao FROM relatorio_itens WHERE relatorio_id = ? ORDER BY secao, ordem',
      [relatorioId]
    );
    console.log('\n📋 Itens salvos:');
    console.table(itensCheck);

    const [matCheck] = await connection.execute(
      'SELECT * FROM relatorio_materiais_compra WHERE relatorio_id = ?',
      [relatorioId]
    );
    console.log('\n🔧 Materiais salvos:');
    console.table(matCheck);

    console.log('\n✅ TESTE COMPLETO! Relatório ID:', relatorioId);
    console.log(`📱 Teste no navegador: http://localhost:3000/RELATORIOS?id=${relatorioId}`);

  } catch (error) {
    console.error('\n❌ Erro:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testNewStructure()
  .then(() => {
    console.log('\n✅ Script finalizado com sucesso!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Falha no teste:', error);
    process.exit(1);
  });
