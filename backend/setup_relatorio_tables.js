import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

async function setupTables() {
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_HOST || 'localhost',
    user: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || 'root',
    database: process.env.DATABASE_NAME || 'fabrica',
  });

  try {
    const sqlPath = path.join(process.cwd(), 'db_estrutura', 'relatorio_schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf-8');
    
    // Dividir por ; e executar cada comando
    const commands = sql.split(';').filter(cmd => cmd.trim());
    
    for (const cmd of commands) {
      console.log(`Executando: ${cmd.slice(0, 80)}...`);
      await connection.execute(cmd);
    }
    
    console.log('✓ Tabelas de relatórios criadas com sucesso!');
  } catch (error) {
    console.error('Erro ao criar tabelas:', error);
  } finally {
    await connection.end();
  }
}

setupTables();
