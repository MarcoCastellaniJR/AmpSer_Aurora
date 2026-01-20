// backend/adicionar_materiais.mjs
// Script para adicionar materiais ao banco de dados
import mysql from 'mysql2/promise';
import readline from 'readline';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
  charset: 'utf8mb4'
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function pergunta(texto) {
  return new Promise(resolve => {
    rl.question(texto, resolve);
  });
}

async function adicionarMateriais() {
  let connection = null;
  try {
    console.log('\n🔄 Conectando ao banco de dados...\n');
    connection = await mysql.createConnection(dbConfig);

    const materiais = [];
    
    console.log('📝 Adicione os materiais (deixe nome em branco para finalizar)\n');
    
    let contador = 1;
    while (true) {
      const nome = await pergunta(`${contador}. Nome do material: `);
      
      if (!nome.trim()) {
        break;
      }
      
      const descricao = await pergunta(`   Descrição (opcional): `);
      materiais.push({ nome: nome.trim(), descricao: descricao.trim() || null });
      contador++;
      console.log('');
    }

    if (materiais.length === 0) {
      console.log('\n❌ Nenhum material adicionado.');
      rl.close();
      return;
    }

    console.log(`\n📊 Total de ${materiais.length} material(is) para adicionar:`);
    materiais.forEach((m, i) => {
      console.log(`  ${i + 1}. ${m.nome} - ${m.descricao || '(sem descrição)'}`);
    });

    const confirma = await pergunta('\n✅ Confirmar adição? (s/n): ');
    
    if (confirma.toLowerCase() !== 's') {
      console.log('❌ Operação cancelada.');
      rl.close();
      return;
    }

    console.log('\n🔄 Inserindo materiais...\n');
    
    for (const mat of materiais) {
      await connection.execute(
        'INSERT INTO materiais (nome, descricao) VALUES (?, ?)',
        [mat.nome, mat.descricao]
      );
      console.log(`✓ ${mat.nome}`);
    }

    console.log(`\n✅ ${materiais.length} material(is) adicionado(s) com sucesso!\n`);

    // Listar todos
    const [rows] = await connection.query('SELECT id, nome, descricao FROM materiais ORDER BY nome');
    console.log('📋 Lista completa de materiais:\n');
    console.table(rows);

  } catch (error) {
    console.error('\n❌ Erro:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
    rl.close();
  }
}

adicionarMateriais();
