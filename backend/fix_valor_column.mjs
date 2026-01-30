// Script para verificar e corrigir a coluna valor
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

async function fixValorColumn() {
  try {
    console.log('🔧 Conectando ao banco de dados...');
    const connection = await mysql.createConnection(dbConfig);
    
    console.log('✅ Conectado com sucesso!');
    
    // Verificar estrutura atual
    console.log('\n📋 Estrutura atual da coluna valor:');
    const [currentColumns] = await connection.query(`
      SHOW COLUMNS FROM orcamentos WHERE Field = 'valor'
    `);
    console.table(currentColumns);
    
    // Aumentar precisão da coluna valor para suportar valores maiores
    console.log('\n📝 Aumentando precisão da coluna valor...');
    await connection.query(`
      ALTER TABLE orcamentos 
      MODIFY COLUMN valor DECIMAL(15,2) NOT NULL
    `);
    console.log('✅ Coluna valor aumentada para DECIMAL(15,2)!');
    console.log('✅ Agora suporta valores até 9.999.999.999.999,99');
    
    // Verificar nova estrutura
    console.log('\n📋 Nova estrutura da coluna valor:');
    const [newColumns] = await connection.query(`
      SHOW COLUMNS FROM orcamentos WHERE Field = 'valor'
    `);
    console.table(newColumns);
    
    await connection.end();
    console.log('\n✅ Script executado com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao executar script:', error);
    process.exit(1);
  }
}

fixValorColumn();
