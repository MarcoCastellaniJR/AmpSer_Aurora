import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { gerarPDFRelatorio } from './services/pdfService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Script para gerar PDF em background
 * Uso: node gerar-pdf-relatorio.mjs <caminhoJSON> <diretorioSaida> <nomeArquivo>
 */

async function main() {
  const [, , caminhoJSON, diretorioSaida, nomeArquivo] = process.argv;

  if (!caminhoJSON || !diretorioSaida || !nomeArquivo) {
    console.error('❌ Argumentos inválidos');
    console.error('Uso: node gerar-pdf-relatorio.mjs <caminhoJSON> <diretorioSaida> <nomeArquivo>');
    process.exit(1);
  }

  try {
    console.log('📖 Lendo dados do relatório...');
    console.log('   Arquivo:', caminhoJSON);
    
    if (!fs.existsSync(caminhoJSON)) {
      throw new Error(`Arquivo não encontrado: ${caminhoJSON}`);
    }

    const dados = JSON.parse(fs.readFileSync(caminhoJSON, 'utf-8'));
    console.log('✅ Dados carregados com sucesso');

    console.log('🎨 Gerando PDF com pdfService.js validado...');
    const pdfBuffer = await gerarPDFRelatorio(dados);
    console.log('✅ PDF gerado com sucesso');

    console.log('💾 Criando diretório de saída...');
    if (!fs.existsSync(diretorioSaida)) {
      fs.mkdirSync(diretorioSaida, { recursive: true });
    }

    const caminhoCompleto = path.join(diretorioSaida, nomeArquivo);
    console.log(`📝 Salvando PDF em: ${caminhoCompleto}`);
    fs.writeFileSync(caminhoCompleto, pdfBuffer);
    console.log('✅ PDF salvo com sucesso!');
    
    // Limpar arquivo temporário
    try {
      fs.unlinkSync(caminhoJSON);
      console.log('🗑️ Arquivo temporário removido');
    } catch (e) {
      console.warn('⚠️ Não conseguiu remover arquivo temporário:', e.message);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao gerar PDF:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

main();
