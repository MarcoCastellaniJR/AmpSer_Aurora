import fs from 'fs';
import path from 'path';

const SISTEMA_DIR = 'C:\\Users\\ENGENHARIA\\Documents\\SISTEMA\\Relatório Técnico';

// Criar as pastas se não existirem
if (!fs.existsSync(SISTEMA_DIR)) {
  fs.mkdirSync(SISTEMA_DIR, { recursive: true });
  console.log('✅ Pasta criada:', SISTEMA_DIR);
} else {
  console.log('📁 Pasta já existe:', SISTEMA_DIR);
}

// Listar arquivos na pasta
const files = fs.readdirSync(SISTEMA_DIR);
console.log(`📋 ${files.length} arquivo(s) encontrado(s):`);
files.forEach(file => console.log(`  - ${file}`));
