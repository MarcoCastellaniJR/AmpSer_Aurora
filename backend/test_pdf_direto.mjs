import { gerarPDFRelatorio } from './services/pdfService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function teste() {
  try {
    console.log('📄 Carregando dados de teste...');
    const json = JSON.parse(fs.readFileSync('./test_relatorio_completo.json', 'utf-8'));
    const dados = json.dados;
    
    console.log('🚀 Gerando PDF...');
    const pdfBuffer = await gerarPDFRelatorio(dados);
    
    const fileName = `Teste_PDF_${new Date().toISOString().slice(0, 10)}_${Date.now()}.pdf`;
    const downloadsDir = path.join(process.env.HOME || process.env.USERPROFILE || '/', 'Downloads');
    const filePath = path.join(downloadsDir, fileName);
    
    fs.writeFileSync(filePath, pdfBuffer);
    
    console.log('✅ PDF gerado com sucesso!');
    console.log('📁 Arquivo:', fileName);
    console.log('📍 Caminho:', filePath);
    console.log('📦 Tamanho:', (pdfBuffer.length / 1024).toFixed(2), 'KB');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    process.exit(1);
  }
}

teste();
