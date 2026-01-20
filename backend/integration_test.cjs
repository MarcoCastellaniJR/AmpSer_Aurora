const mysql = require('mysql2/promise');

(async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'castellani',
    database: 'fabrica'
  });

  try {
    console.log('🧪 TESTE DE INTEGRAÇÃO COMPLETO\n');
    console.log('='.repeat(70));

    // 1. Verificar conexão
    console.log('\n1️⃣  CONEXÃO COM BANCO');
    const [dbStatus] = await connection.query('SELECT 1 as status');
    console.log('   ✅ Banco de dados conectado\n');

    // 2. Verificar tabelas
    console.log('2️⃣  ESTRUTURA DO BANCO');
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`   ✅ ${tables.length} tabelas encontradas:`);
    tables.forEach(t => {
      const tableName = Object.values(t)[0];
      console.log(`      • ${tableName}`);
    });

    // 3. Contar registros
    console.log('\n3️⃣  DADOS NO BANCO');
    const [osCount] = await connection.query('SELECT COUNT(*) as count FROM os');
    const [pecasCount] = await connection.query('SELECT COUNT(*) as count FROM peca');
    const [processosCount] = await connection.query('SELECT COUNT(*) as count FROM processo');
    const [funcionariosCount] = await connection.query('SELECT COUNT(*) as count FROM funcionarios');
    
    console.log(`   ✅ OS: ${osCount[0].count} registros`);
    console.log(`   ✅ Peças: ${pecasCount[0].count} registros`);
    console.log(`   ✅ Processos: ${processosCount[0].count} registros`);
    console.log(`   ✅ Funcionários: ${funcionariosCount[0].count} registros`);

    // 4. Verificar a OS-8700 e suas peças/processos
    console.log('\n4️⃣  FLUXO COMPLETO (OS-8700)');
    const [os_8700] = await connection.query(
      'SELECT * FROM os WHERE codigo = "OS-8700"'
    );
    
    if (os_8700.length > 0) {
      const osId = os_8700[0].id;
      console.log(`   ✅ OS-8700 encontrada (ID: ${osId})`);
      
      // Peças dessa OS
      const [pecas] = await connection.query(
        'SELECT * FROM peca WHERE os_id = ?',
        [osId]
      );
      console.log(`   ✅ Peças: ${pecas.length}`);
      
      pecas.forEach(peca => {
        console.log(`      • ${peca.nome} (ID: ${peca.id})`);
      });

      // Processos das peças
      if (pecas.length > 0) {
        for (const peca of pecas) {
          const [processos] = await connection.query(
            'SELECT * FROM processo WHERE peca_id = ?',
            [peca.id]
          );
          if (processos.length > 0) {
            console.log(`      └─ Processos da "${peca.nome}": ${processos.length}`);
            processos.forEach(p => {
              console.log(`         • ${p.nome_processo || p.nome} (${p.status})`);
            });
          }
        }
      }
    } else {
      console.log('   ⚠️  OS-8700 não encontrada');
    }

    // 5. Verificar schema da tabela processo
    console.log('\n5️⃣  SCHEMA DA TABELA PROCESSO');
    const [processSchema] = await connection.query('DESC processo');
    console.log('   Colunas:');
    processSchema.forEach(col => {
      const required = col.Null === 'NO' ? '(obrigatória)' : '(opcional)';
      const defaultVal = col.Default ? ` = ${col.Default}` : '';
      console.log(`      • ${col.Field}: ${col.Type} ${required}${defaultVal}`);
    });

    // 6. Teste de INSERT
    console.log('\n6️⃣  TESTE DE INSERT SIMULADO');
    console.log('   Simular criação de novo processo:');
    
    const pecaTest = pecas?.[0];
    if (pecaTest) {
      const novoNome = `Teste ${new Date().getTime()}`;
      const maxOrdem = await connection.query(
        'SELECT MAX(ordem) as max_ordem FROM processo WHERE peca_id = ?',
        [pecaTest.id]
      );
      const proxOrdem = (maxOrdem[0][0]?.max_ordem ?? 0) + 1;
      
      console.log(`   Valores a inserir:`);
      console.log(`      • nome: ${novoNome}`);
      console.log(`      • prioridade: media`);
      console.log(`      • peca_id: ${pecaTest.id}`);
      console.log(`      • nome_processo: ${novoNome}`);
      console.log(`      • duracao_horas: 2`);
      console.log(`      • ordem: ${proxOrdem}`);
      console.log(`      • status: planejado`);
      
      // Na verdade não criar, só simular
      console.log('   ✅ Simulação ok (INSERT não executado)');
    }

    console.log('\n' + '='.repeat(70));
    console.log('✅ TESTE DE INTEGRAÇÃO COMPLETO COM SUCESSO!\n');

  } catch (error) {
    console.error('❌ Erro:', error.message);
  } finally {
    await connection.end();
  }
})();
