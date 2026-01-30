import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

const SISTEMA_FOTOS_DIR = 'C:/Users/ENGENHARIA/Documents/SISTEMA/RelatórioDeFotos';
const LOGO_PATH = path.resolve('public', 'logo.png'); // ajuste se necessário
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'castellani',
  database: 'fabrica',
};

async function exportarRelatorioFotos(osId) {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query('SELECT * FROM relatorio_entrada WHERE os_id = ?', [osId]);
    if (!rows.length) throw new Error('Relatório não encontrado');
    const relatorio = rows[0];
    const servicos = relatorio.servicos_json ? JSON.parse(relatorio.servicos_json) : [];
    const empresa = relatorio.empresa_nome || '';
    const dataEntrada = relatorio.data_entrada ? relatorio.data_entrada.toISOString().slice(0,10) : '';

    // Criar PDF
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    let y;

    // Capa
    let page = pdfDoc.addPage([595, 842]); // A4 portrait
    y = 800;
    if (fs.existsSync(LOGO_PATH)) {
      const logoBytes = fs.readFileSync(LOGO_PATH);
      const logoImg = await pdfDoc.embedPng(logoBytes);
      page.drawImage(logoImg, { x: 40, y: y-80, width: 120, height: 60 });
    }
    page.drawText('Relatório de Fotos', { x: 200, y: y, size: 24, font: fontBold, color: rgb(0,0,0.5) });
    y -= 40;
    page.drawText(`Empresa: ${empresa}`, { x: 40, y: y, size: 14, font });
    y -= 20;
    page.drawText(`Data de Entrada: ${dataEntrada}`, { x: 40, y: y, size: 12, font });
    y -= 40;
    page.drawText('Índice:', { x: 40, y: y, size: 16, font: fontBold });
    y -= 20;
    // Índice com links
    const indiceY = [];
    servicos.forEach((s, idx) => {
      page.drawText(`${idx+1}. ${s.nome}`, { x: 60, y: y, size: 12, font, color: rgb(0,0,0.7) });
      indiceY.push({ idx, y });
      y -= 18;
    });

    // Páginas de serviços
    const servicePages = [];
    for (let i = 0; i < servicos.length; i++) {
      const s = servicos[i];
      let p = pdfDoc.addPage([595, 842]);
      let sy = 800;
      p.drawText(`Serviço ${i+1}: ${s.nome}`, { x: 40, y: sy, size: 18, font: fontBold, color: rgb(0.1,0.1,0.5) });
      sy -= 30;
      if (s.observacoes) {
        p.drawText('Observações:', { x: 40, y: sy, size: 12, font: fontBold });
        sy -= 18;
        p.drawText(s.observacoes, { x: 60, y: sy, size: 12, font });
        sy -= 30;
      }
      if (Array.isArray(s.fotos)) {
        for (let f = 0; f < s.fotos.length; f++) {
          const foto = s.fotos[f];
          const imgPath = path.join('public', foto.url.replace('/relatoriosIMG/', 'relatoriosIMG/'));
          if (fs.existsSync(imgPath)) {
            const imgBytes = fs.readFileSync(imgPath);
            let img;
            if (imgPath.endsWith('.png')) img = await pdfDoc.embedPng(imgBytes);
            else if (imgPath.endsWith('.jpg') || imgPath.endsWith('.jpeg')) img = await pdfDoc.embedJpg(imgBytes);
            else continue;
            p.drawImage(img, { x: 60, y: sy-200, width: 300, height: 200 });
            sy -= 220;
            p.drawText(`Foto ${f+1}`, { x: 60, y: sy, size: 10, font });
            sy -= 20;
          }
        }
      }
      servicePages.push(p);
    }

    // Links do índice
    indiceY.forEach(({idx, y}, i) => {
      page.drawRectangle({ x: 60, y: y-2, width: 300, height: 16, color: rgb(1,1,1), opacity: 0 });
      page.annotateLink({ x: 60, y: y-2, width: 300, height: 16, page: servicePages[i] });
    });

    // Salvar PDF
    const fileName = `RelatorioFotos_${osId}_${Date.now()}.pdf`;
    const outPath = path.join(SISTEMA_FOTOS_DIR, fileName);
    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync(outPath, pdfBytes);
    console.log('[OK] PDF gerado:', outPath);
  } catch (e) {
    console.error('[ERRO]', e.message);
  } finally {
    if (connection) await connection.end();
  }
}

// Use o OS ID do relatório de entrada já criado
exportarRelatorioFotos('OS 74/75/76 - Cilindro Elevador da Enchedora');
