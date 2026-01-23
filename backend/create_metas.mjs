import mysql from 'mysql2/promise';
import fs from 'fs';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

async function criarTabela() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    
    // Ler o arquivo SQL
    const sql = fs.readFileSync('./db_estrutura/create_metas_mensais.sql', 'utf-8');
    
    // Executar cada comando separado por ';'
    const comandos = sql.split(';').filter(cmd => cmd.trim());
    
    for (const comando of comandos) {
      if (comando.trim()) {
        console.log('Executando:', comando.substring(0, 50) + '...');
        await connection.query(comando);
      }
    }
    
    console.log('✅ Tabela metas_mensais criada com sucesso!');
    
    // Verificar dados inseridos
    const [metas] = await connection.query('SELECT * FROM metas_mensais');
    console.log(`✅ ${metas.length} registros inseridos`);
    
    await connection.end();
  } catch (error) {
    console.error('❌ Erro:', error.message);
    process.exit(1);
  }
}

criarTabela();
