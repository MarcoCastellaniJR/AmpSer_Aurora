const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica'
};

(async () => {
  try {
    const conn = await mysql.createConnection(dbConfig);
    
    // Limpar a tabela
    console.log('Limpando tabela pop_peca...');
    await conn.query('DELETE FROM pop_foto');
    await conn.query('DELETE FROM pop_processo');
    await conn.query('DELETE FROM pop_peca');
    console.log('✅ Tabelas limpas\n');
    
    // Testar inserção de novo POP
    console.log('Inserindo POP #1 - Lavadora...');
    const dados = {
      'Temperatura Ideal': '30°C',
      'Tipo de Limpeza': 'Com água morna',
      'Duração': '45 minutos'
    };
    
    const [result] = await conn.query(
      'INSERT INTO pop_peca (numero_pop, nome, descricao, descricao_tarefa, dados_json, status) VALUES (?, ?, ?, ?, ?, ?)',
      [1, 'Lavadora Industrial', 'Máquina de lavar modelo XL', 'Etapa 1, Etapa 2, Etapa 3', JSON.stringify(dados), 'pendente']
    );
    console.log(`✅ POP criada! ID: ${result.insertId}`);
    
    // Verificar dados inseridos
    const [pops] = await conn.query('SELECT * FROM pop_peca WHERE id = ?', [result.insertId]);
    if (pops.length > 0) {
      const pop = pops[0];
      console.log('\n✅ Dados inseridos com sucesso:');
      console.log(`   numero_pop: ${pop.numero_pop}`);
      console.log(`   nome: ${pop.nome}`);
      console.log(`   descricao: ${pop.descricao}`);
      console.log(`   descricao_tarefa: ${pop.descricao_tarefa}`);
      console.log(`   dados_json: ${pop.dados_json}`);
      console.log(`   status: ${pop.status}`);
    }
    
    await conn.end();
  } catch(e) { 
    console.error('❌ Erro:', e.message);
  }
})();
