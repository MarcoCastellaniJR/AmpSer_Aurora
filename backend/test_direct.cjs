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
    
    // Verificar dados existentes
    const [pecas] = await conn.query('SELECT id, numero_pop, nome FROM pop_peca LIMIT 5');
    console.log('POPs existentes:');
    pecas.forEach(p => console.log(`  ID: ${p.id}, Número: ${p.numero_pop}, Nome: ${p.nome}`));
    
    // Tentar inserir uma nova
    console.log('\nTentando inserir POP #1...');
    const [result] = await conn.query(
      'INSERT INTO pop_peca (numero_pop, nome, status) VALUES (?, ?, ?)',
      [1, 'Test POP', 'pendente']
    );
    console.log(`Sucesso! ID inserido: ${result.insertId}`);
    
    await conn.end();
  } catch(e) { 
    console.error('Erro:', e.message);
    console.error('Code:', e.code);
  }
})();
