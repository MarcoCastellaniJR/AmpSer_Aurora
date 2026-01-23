import { gerarPDFRelatorio } from './services/pdfService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  try {
    const payloadPath = path.join(__dirname, 'test_relatorio_tudo_preenchido.json');
    if (!fs.existsSync(payloadPath)) {
      throw new Error('Arquivo de teste não encontrado: ' + payloadPath);
    }
    const json = JSON.parse(fs.readFileSync(payloadPath, 'utf-8'));
    const dados = json.dados;

    console.log('📄 Carregando dados completos...');
    console.log('OS:', dados.osNumero, '| Empresa:', dados.empresa);

    console.log('🚀 Gerando PDF...');
    const pdfBuffer = await gerarPDFRelatorio(dados);

    const fileName = `Relatorio_TUDO_${new Date().toISOString().slice(0, 10)}_${Date.now()}.pdf`;
    const downloadsDir = path.join(process.env.HOME || process.env.USERPROFILE || '/', 'Downloads');
    const filePath = path.join(downloadsDir, fileName);

    fs.writeFileSync(filePath, pdfBuffer);

    console.log('✅ PDF gerado com sucesso!');
    console.log('📁 Arquivo:', fileName);
    console.log('📍 Caminho:', filePath);
    console.log('📦 Tamanho:', (pdfBuffer.length / 1024).toFixed(2), 'KB');
  } catch (err) {
    console.error('❌ Erro ao gerar PDF completo:', err.message);
    process.exit(1);
  }
}

main();
