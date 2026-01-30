// Script para aumentar o tamanho das colunas para suportar múltiplas OS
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

async function fixColumnsSize() {
  try {
    console.log('🔧 Conectando ao banco de dados...');
    const connection = await mysql.createConnection(dbConfig);
    
    console.log('✅ Conectado com sucesso!');
    
    // Verificar estrutura atual
    console.log('\n📋 Estrutura atual das colunas:');
    const [currentColumns] = await connection.query(`
      SHOW COLUMNS FROM orcamentos WHERE Field IN ('numero', 'os_codigo', 'os_nome')
    `);
    console.table(currentColumns);
    
    // Aumentar tamanho da coluna numero para suportar nomes longos
    console.log('\n📝 Aumentando tamanho da coluna numero...');
    await connection.query(`
      ALTER TABLE orcamentos 
      MODIFY COLUMN numero VARCHAR(500) NOT NULL
    `);
    console.log('✅ Coluna numero aumentada para VARCHAR(500)!');
    
    // Aumentar tamanho da coluna os_codigo para suportar múltiplas OS (ex: 74/75/76)
    console.log('📝 Aumentando tamanho da coluna os_codigo...');
    await connection.query(`
      ALTER TABLE orcamentos 
      MODIFY COLUMN os_codigo VARCHAR(200) NULL
    `);
    console.log('✅ Coluna os_codigo aumentada para VARCHAR(200)!');
    
    // Aumentar tamanho da coluna os_nome para suportar nomes longos
    console.log('📝 Aumentando tamanho da coluna os_nome...');
    await connection.query(`
      ALTER TABLE orcamentos 
      MODIFY COLUMN os_nome VARCHAR(500) NULL
    `);
    console.log('✅ Coluna os_nome aumentada para VARCHAR(500)!');
    
    // Verificar nova estrutura
    console.log('\n📋 Nova estrutura das colunas:');
    const [newColumns] = await connection.query(`
      SHOW COLUMNS FROM orcamentos WHERE Field IN ('numero', 'os_codigo', 'os_nome')
    `);
    console.table(newColumns);
    
    await connection.end();
    console.log('\n✅ Script executado com sucesso!');
    console.log('✅ Agora você pode usar múltiplas OS como: 74/75/76');
    
  } catch (error) {
    console.error('❌ Erro ao executar script:', error);
    process.exit(1);
  }
}

fixColumnsSize();
