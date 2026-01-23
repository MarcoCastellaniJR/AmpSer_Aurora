import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ler logo em base64
let logoBase64 = '';
try {
  const logoPath = path.join(__dirname, '../logo_base64.txt');
  logoBase64 = fs.readFileSync(logoPath, 'utf-8').trim();
} catch (e) {
  console.warn('Logo não encontrado, usando placeholder:', e.message);
}

export async function gerarPDFPop(dados) {
  try {
    if (!dados || !dados.pecas) {
      throw new Error('Dados do POP inválidos');
    }

    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    // Gerar HTML com estrutura visual similar ao relatório
    const html = gerarHTMLPop(dados);

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
      printBackground: true,
    });

    await browser.close();

    if (!pdfBuffer || pdfBuffer.length === 0) {
      throw new Error('PDF gerado com tamanho zero');
    }

    console.log('✅ PDF gerado com sucesso, tamanho:', pdfBuffer.length);
    return pdfBuffer;
  } catch (error) {
    console.error('❌ Erro ao gerar PDF POP:', error.message);
    throw error;
  }
}

function gerarHTMLPop(dados) {
  const yellow = '#f0c22b';
  const black = '#000';
  const logo = logoBase64 ? `data:image/png;base64,${logoBase64}` : '';
  const transparentPixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9YdK9e4AAAAASUVORK5CYII=';

  if (!dados.pecas || !Array.isArray(dados.pecas)) {
    console.warn('⚠️ Aviso: dados.pecas não é um array válido');
    dados.pecas = [];
  }

  const pecasHtml = dados.pecas
    .map((peca) => {
      try {
        let dadosJson = {};
        
        // Tentar parsear dados_json se for string
        if (peca.dados_json) {
          if (typeof peca.dados_json === 'string') {
            try {
              dadosJson = JSON.parse(peca.dados_json);
            } catch (e) {
              console.warn('⚠️ Não conseguiu fazer parse de dados_json para peça:', peca.nome);
              dadosJson = {};
            }
          } else if (typeof peca.dados_json === 'object') {
            dadosJson = peca.dados_json;
          }
        }

        const campos = Object.entries(dadosJson)
          .filter(([k]) => !k.endsWith('_status'))
          .map(([chave, valor]) => {
            const statusKey = `${chave}_status`;
            const status = dadosJson[statusKey] || 'pendente';
            const statusColor = status === 'ok' ? '#27ae60' : status === 'analisar' ? '#f0c22b' : status === 'rejeitado' ? '#ef4444' : '#9ca3af';
            
            // Buscar imagens associadas a este campo
            const imagensAssociadas = peca.imagens_campos && peca.imagens_campos[chave] ? peca.imagens_campos[chave] : [];
            
            let imagensHtml = '';
            if (imagensAssociadas.length > 0) {
              imagensHtml = `
                <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #e0e0e0;">
                  <div style="font-size: 10px; font-weight: 700; color: #666; margin-bottom: 8px;">Imagens associadas:</div>
                  <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;">
                    ${imagensAssociadas.map((img) => {
                      const srcAttr = img.base64 ? img.base64 : (img.url?.startsWith('http') ? img.url : transparentPixel);
                      const legenda = img.descricao || 'Sem descrição';
                      const aviso = img.base64 ? '' : 'Imagem não encontrada';
                      return `
                        <div style="border: 1px solid #ddd; border-radius: 3px; overflow: hidden; background: #f5f5f5;">
                          <img src="${srcAttr}" alt="${legenda}" style="width: 100%; height: 60px; object-fit: cover; display: block;" />
                          <div style="font-size: 8px; color: #666; padding: 3px; text-align: center; border-top: 1px solid #ddd;">
                            ${legenda}${aviso ? ` • ${aviso}` : ''}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }

            return `
              <div style="margin-bottom: 12px; padding: 10px; background: #f9f9f9; border-left: 3px solid ${statusColor}; border-radius: 4px;">
                <div style="font-weight: 900; color: #000; font-size: 12px; margin-bottom: 4px;">${chave}</div>
                <div style="color: #333; font-size: 11px;">${valor || 'N/A'}</div>
                <div style="color: ${statusColor}; font-size: 10px; margin-top: 4px; font-weight: 600;">Status: ${status}</div>
                ${imagensHtml}
              </div>
            `;
          })
          .join('');

        return `
          <div class="section">
            <div class="section-title">PARTE: ${peca.nome || 'Sem nome'}</div>
            ${peca.descricao ? `<p style="color: #666; font-size: 11px; margin: 8px 0; font-style: italic;">${peca.descricao}</p>` : ''}
            <div style="color: #000; font-size: 10px; margin-bottom: 10px;">
              <strong>Status:</strong> ${peca.status || 'pendente'}
            </div>
            ${campos.length > 0 ? `<div>${campos}</div>` : '<p style="color: #9ca3af; font-size: 11px;">Nenhum campo dinâmico configurado</p>'}
          </div>
        `;
      } catch (err) {
        console.error('❌ Erro ao processar peça:', err.message);
        return `<div class="section"><div class="section-title">❌ Erro ao processar: ${peca.nome}</div></div>`;
      }
    })
    .join('');

  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>POP - Ponto de Operação</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: Arial, Helvetica, sans-serif;
          background: #fff;
          color: #000;
          padding: 0;
        }

        .logo-header {
          background: ${black};
          padding: 15px;
          text-align: center;
          border-bottom: 3px solid ${yellow};
        }

        .logo-header img {
          max-height: 60px;
          width: auto;
        }

        .container {
          max-width: 210mm;
          margin: 20px auto;
          padding: 0;
        }

        .pop-header {
          background: #f5f5f5;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 15px;
        }

        .pop-header-title {
          color: ${black};
          font-weight: 900;
          font-size: 16px;
          margin-bottom: 12px;
          border-bottom: 2px solid ${yellow};
          padding-bottom: 8px;
        }

        .pop-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          font-size: 11px;
        }

        .info-item {
          display: flex;
          flex-direction: column;
        }

        .info-label {
          font-weight: 900;
          color: ${black};
          margin-bottom: 2px;
        }

        .info-value {
          color: #666;
        }

        .section {
          background: #fff;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 15px;
        }

        .section-title {
          color: ${black};
          font-weight: 900;
          font-size: 14px;
          margin-bottom: 12px;
          border-bottom: 2px solid #ddd;
          padding-bottom: 8px;
        }

        .campo-item {
          margin-bottom: 12px;
          padding: 10px;
          background: #f9f9f9;
          border-left: 3px solid #ddd;
          border-radius: 4px;
        }

        .campo-label {
          font-weight: 900;
          color: #000;
          font-size: 12px;
          margin-bottom: 4px;
        }

        .campo-valor {
          color: #333;
          font-size: 11px;
        }

        .campo-status {
          color: #9ca3af;
          font-size: 10px;
          margin-top: 4px;
          font-weight: 600;
        }

        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          font-size: 10px;
          color: #666;
          text-align: center;
        }

        .data-info {
          font-size: 10px;
          color: #999;
          margin-top: 10px;
        }

        @media print {
          body {
            margin: 0;
            padding: 0;
          }
          .container {
            margin: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="logo-header">
        ${logo ? `<img src="${logo}" alt="Logo Amparo Service" style="height: 60px; margin: 5px 0;">` : `<div style="color: ${yellow}; font-size: 18px; font-weight: bold;">AMPARO SERVICE</div>`}
      </div>

      <div class="container">
        <!-- Dados do POP -->
        <div class="pop-header">
          <div class="pop-header-title">📋 POP - PONTO DE OPERAÇÃO</div>
          <div class="pop-info-grid">
            <div class="info-item" style="grid-column: 1 / -1;">
              <span class="info-label">NOME POP:</span>
              <span class="info-value">${dados.pop_nome || 'N/A'}</span>
            </div>
            <div class="info-item" style="grid-column: 1 / -1;">
              <span class="info-label">DESCRIÇÃO DA TAREFA:</span>
              <span class="info-value">${dados.pop_descricao || 'Sem descrição'}</span>
            </div>
            <div class="info-item">
              <span class="info-label">TOTAL DE PARTES:</span>
              <span class="info-value">${dados.pecas?.length || 0}</span>
            </div>
          </div>
          <div class="data-info">Gerado em ${dados.data_geracao} às ${dados.hora_geracao}</div>
        </div>

        <!-- Partes do POP -->
        ${pecasHtml}

        <div class="footer">
          <p>Documento gerado automaticamente pelo sistema Amparo Service</p>
          <p>POP ID: ${dados.pop_id}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
