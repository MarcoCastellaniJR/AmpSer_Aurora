import fs from 'fs';
import path from 'path';

const SISTEMA_DIR = 'C:\\Users\\ENGENHARIA\\Documents\\SISTEMA';
const RELATORIO_TECNICO_DIR = path.join(SISTEMA_DIR, 'Relatório Técnico');

console.log('🔄 Movendo relatórios para a pasta "Relatório Técnico"...\n');

// Garantir que a pasta de destino existe
if (!fs.existsSync(RELATORIO_TECNICO_DIR)) {
  fs.mkdirSync(RELATORIO_TECNICO_DIR, { recursive: true });
  console.log('✅ Pasta criada:', RELATORIO_TECNICO_DIR);
}

// Listar todos os arquivos PDF na raiz de SISTEMA
const files = fs.readdirSync(SISTEMA_DIR);
const pdfFiles = files.filter(f => f.endsWith('.pdf'));

if (pdfFiles.length === 0) {
  console.log('ℹ️  Nenhum arquivo PDF encontrado para mover.');
} else {
  let movedCount = 0;
  pdfFiles.forEach(file => {
    const sourcePath = path.join(SISTEMA_DIR, file);
    const destPath = path.join(RELATORIO_TECNICO_DIR, file);

    try {
      fs.renameSync(sourcePath, destPath);
      console.log(`✅ Movido: ${file}`);
      movedCount++;
    } catch (err) {
      console.error(`❌ Erro ao mover ${file}:`, err.message);
    }
  });

  console.log(`\n✅ Total de arquivos movidos: ${movedCount}`);
}

// Listar conteúdo final
console.log('\n📋 Estrutura final:');
console.log('\nRAIZ (SISTEMA):');
const rootFiles = fs.readdirSync(SISTEMA_DIR).filter(f => {
  const stat = fs.statSync(path.join(SISTEMA_DIR, f));
  return !stat.isDirectory();
});
if (rootFiles.length === 0) {
  console.log('  (vazio)');
} else {
  rootFiles.forEach(f => console.log(`  - ${f}`));
}

console.log('\nRELATÓRIO TÉCNICO:');
const techFiles = fs.readdirSync(RELATORIO_TECNICO_DIR);
if (techFiles.length === 0) {
  console.log('  (vazio)');
} else {
  techFiles.forEach(f => console.log(`  - ${f}`));
}
