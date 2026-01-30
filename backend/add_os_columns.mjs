// Script para adicionar colunas os_codigo e os_nome à tabela orcamentos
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

async function addOsColumns() {
  try {
    console.log('🔧 Conectando ao banco de dados...');
    const connection = await mysql.createConnection(dbConfig);
    
    console.log('✅ Conectado com sucesso!');
    
    // Adicionar coluna os_codigo
    try {
      console.log('📝 Adicionando coluna os_codigo...');
      await connection.query(`
        ALTER TABLE orcamentos 
        ADD COLUMN os_codigo VARCHAR(50) NULL 
        COMMENT 'Código da Ordem de Serviço'
      `);
      console.log('✅ Coluna os_codigo adicionada!');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️  Coluna os_codigo já existe');
      } else {
        throw error;
      }
    }
    
    // Adicionar coluna os_nome
    try {
      console.log('📝 Adicionando coluna os_nome...');
      await connection.query(`
        ALTER TABLE orcamentos 
        ADD COLUMN os_nome VARCHAR(255) NULL 
        COMMENT 'Nome ou descrição da Ordem de Serviço'
      `);
      console.log('✅ Coluna os_nome adicionada!');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️  Coluna os_nome já existe');
      } else {
        throw error;
      }
    }
    
    // Criar índice
    try {
      console.log('📝 Criando índice idx_os_codigo...');
      await connection.query(`
        CREATE INDEX idx_os_codigo ON orcamentos(os_codigo)
      `);
      console.log('✅ Índice idx_os_codigo criado!');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('ℹ️  Índice idx_os_codigo já existe');
      } else {
        throw error;
      }
    }
    
    // Verificar colunas
    console.log('\n📋 Verificando colunas criadas:');
    const [columns] = await connection.query(`
      SHOW COLUMNS FROM orcamentos WHERE Field LIKE 'os_%'
    `);
    console.table(columns);
    
    await connection.end();
    console.log('\n✅ Script executado com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao executar script:', error);
    process.exit(1);
  }
}

addOsColumns();
