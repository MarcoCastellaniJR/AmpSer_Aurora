import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import os from 'os';

async function gerarPDFTeste() {
  try {
    const agora = new Date();
    const dataStr = agora.toISOString().slice(0, 10);
    const horaStr = agora.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileName = `Relatorio_Teste_${dataStr}_${horaStr}.pdf`;
    const downloadsDir = path.join(os.homedir(), 'Downloads');
    
    if (!fs.existsSync(downloadsDir)) {
      fs.mkdirSync(downloadsDir, { recursive: true });
    }

    console.log('📁 Pasta Downloads:', downloadsDir);

    // Dados fictícios
    const dados = {
      os: 'OS-9999',
      empresa: 'Cliente de Teste',
      tecnico: 'Técnico Demo',
      data: dataStr,
      problema: 'Relatório fictício gerado para testes de exportação.',
      itens: [
        { secao: 'Haste', detalhe: 'Troca da haste', medida: 'Ø50mm', status: 'SIM' },
        { secao: 'Camisa', detalhe: 'Polimento superficial', medida: 'Ø80mm', status: 'SIM' },
        { secao: 'Amortecimento', detalhe: 'Troca da bucha', medida: '25 x 40 x 7', status: 'NÃO' },
      ],
    };

    console.log('📄 Criando PDF...');

    // Cria PDF (fundo branco, texto preto, linhas pretas)
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const margin = 40;
    let y = 800;
    const lh = 18;

    const drawText = (text, opts = {}) => {
      page.drawText(text, {
        x: opts.x ?? margin,
        y: opts.y ?? y,
        size: opts.size ?? 12,
        font: opts.bold ? helveticaBold : helvetica,
        color: rgb(0, 0, 0),
      });
    };

    const drawLine = (yPos) => {
      page.drawLine({
        start: { x: margin, y: yPos },
        end: { x: page.getWidth() - margin, y: yPos },
        color: rgb(0, 0, 0),
        thickness: 1,
      });
    };

    // Título
    drawText('Relatório Técnico — Teste', { y, size: 18, bold: true });
    y -= lh * 1.5;
    drawLine(y);
    y -= lh;

    // Cabeçalho
    drawText(`OS: ${dados.os}`);
    drawText(`Empresa: ${dados.empresa}`, { y: y - lh });
    drawText(`Técnico: ${dados.tecnico}`, { y: y - lh * 2 });
    drawText(`Data: ${dados.data}`, { y: y - lh * 3 });
    y -= lh * 4.5;
    drawLine(y);
    y -= lh;

    // Problema relatado
    drawText('Problema Relatado:', { bold: true });
    y -= lh;
    drawText(dados.problema, { y });
    y -= lh * 2;
    drawLine(y);
    y -= lh;

    // Itens
    drawText('Itens / Serviços:', { bold: true, size: 14 });
    y -= lh * 1.2;

    dados.itens.forEach((item) => {
      drawText(`Seção: ${item.secao}`);
      drawText(`Detalhe: ${item.detalhe}`, { y: y - lh });
      drawText(`Medida: ${item.medida}`, { y: y - lh * 2 });
      drawText(`Troca: ${item.status}`, { y: y - lh * 3 });
      y -= lh * 4;
      drawLine(y);
      y -= lh;
    });

    console.log('💾 Salvando PDF...');
    const pdfBytes = await pdfDoc.save();
    const filePath = path.join(downloadsDir, fileName);
    fs.writeFileSync(filePath, pdfBytes);

    console.log('✅ PDF gerado com sucesso!');
    console.log('📍 Local:', filePath);
    console.log('📦 Tamanho:', Math.round(pdfBytes.length / 1024), 'KB');

    return { success: true, path: filePath, fileName };
  } catch (error) {
    console.error('❌ Erro ao gerar PDF:', error.message);
    return { success: false, error: error.message };
  }
}

gerarPDFTeste();
