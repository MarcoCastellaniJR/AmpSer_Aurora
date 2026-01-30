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

    console.log('📝 HTML gerado, tamanho:', html.length, 'caracteres');
    
    // Salvar HTML para debug
    try {
      fs.writeFileSync(path.join(__dirname, '../debug_html_pop.html'), html);
      console.log('📄 HTML salvo em debug_html_pop.html para inspeção');
    } catch (e) {
      console.warn('⚠️ Não conseguiu salvar HTML de debug:', e.message);
    }
    
    // Definir viewport
    await page.setViewport({ width: 1200, height: 1600 });
    
    // Usar setContent com waitUntil 'domcontentloaded'
    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    
    // Esperar renderização
    await new Promise(resolve => setTimeout(resolve, 2000));

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '3mm', right: '3mm', bottom: '3mm', left: '3mm' },
      printBackground: true,
      preferCSSPageSize: false,
      scale: 1,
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
  const yellowBorder = '#f0c22b';
  const logo = logoBase64 ? `data:image/png;base64,${logoBase64}` : '';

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
          .filter(([k]) => !k.endsWith('_status') && !k.endsWith('_descricao'))
          .map(([chave, valor]) => {
            const statusKey = `${chave}_status`;
            const status = dadosJson[statusKey] || 'pendente';
            const descricaoKey = `${chave}_descricao`;
            const descricao = dadosJson[descricaoKey] || '';
            
            // Buscar imagens associadas a este campo
            const imagensAssociadas = peca.imagens_campos && peca.imagens_campos[chave] ? peca.imagens_campos[chave] : [];
            
            let imagensHtml = '';
            if (imagensAssociadas && Array.isArray(imagensAssociadas) && imagensAssociadas.length > 0) {
              const imagensList = imagensAssociadas.map((img) => {
                const srcAttr = img && img.base64 ? img.base64 : (img && img.url && img.url.startsWith('http') ? img.url : '');
                const legenda = img && img.descricao ? img.descricao : 'Sem descrição';
                return srcAttr ? `
                  <div style="flex: 0 1 auto; max-width: 80px; border: 1px solid #999; border-radius: 2px; overflow: hidden; background: #fff; display: flex; flex-direction: column;">
                    <img src="${srcAttr}" alt="${legenda}" style="width: 100%; height: auto; max-height: 80px; object-fit: contain; padding: 2px;" />
                    <div style="font-size: 6px; color: #666; padding: 2px; border-top: 1px solid #ddd; background: #f9f9f9; text-align: center; min-height: 12px; display: flex; align-items: center; justify-content: center;">
                      ${legenda}
                    </div>
                  </div>
                ` : '';
              }).join('');
              
              if (imagensList) {
                imagensHtml = `
                  <div style="margin-top: 6px; padding: 6px; border-top: 1px solid #ddd;">
                    <div style="font-size: 7px; font-weight: 700; color: #333; margin-bottom: 3px; text-transform: uppercase;">Imagens:</div>
                    <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                      ${imagensList}
                    </div>
                  </div>
                `;
              }
            }

            return `
              <div style="margin-bottom: 10px; padding: 8px; background: #fff; border: 1px solid #000; border-radius: 3px; page-break-inside: avoid;">
                <!-- NOME DO CAMPO - DESTAQUE -->
                <div style="font-weight: 900; color: #fff; font-size: 10px; margin-bottom: 4px; text-transform: uppercase; padding: 4px 6px; background: #000; border-radius: 2px;">🔍 ${chave}</div>
                
                <!-- VALOR DO CAMPO -->
                <div style="margin-bottom: 6px;">
                  <div style="font-size: 8px; font-weight: 700; color: #333; margin-bottom: 2px; text-transform: uppercase;">Valor:</div>
                  <div style="color: #000; font-size: 9px; line-height: 1.3; padding: 4px; background: #f9f9f9; border: 1px solid #999; border-radius: 2px; word-break: break-word; min-height: 18px; font-weight: 500;">${valor || 'N/A'}</div>
                </div>
                
                <!-- DESCRIÇÃO DO CAMPO -->
                ${descricao ? `
                  <div style="margin-bottom: 6px;">
                    <div style="font-size: 8px; font-weight: 700; color: #333; margin-bottom: 2px; text-transform: uppercase;">Descrição:</div>
                    <div style="color: #333; font-size: 8px; line-height: 1.2; padding: 4px; background: #fffef0; border-left: 2px solid #f0c22b; border-radius: 1px; font-style: italic;">${descricao}</div>
                  </div>
                ` : ''}
                
                <!-- STATUS DO CAMPO (2 OPÇÕES - CHECKBOXES COMPACTOS) -->
                <div style="margin-bottom: 6px;">
                  <div style="font-size: 7px; font-weight: 600; color: #000; margin-bottom: 3px; text-transform: uppercase;">Status:</div>
                  <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                    <div style="flex: 1; min-width: 70px; border: 2px solid #6b7280; border-radius: 3px; padding: 4px; background: #f3f4f6; text-align: center; min-height: 35px; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                      <div style="font-size: 16px; line-height: 1; margin-bottom: 2px;">☐</div>
                      <div style="font-size: 7px; font-weight: 700; color: #6b7280; text-transform: uppercase;">SIM</div>
                    </div>
                    <div style="flex: 1; min-width: 70px; border: 2px solid #6b7280; border-radius: 3px; padding: 4px; background: #f3f4f6; text-align: center; min-height: 35px; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                      <div style="font-size: 16px; line-height: 1; margin-bottom: 2px;">☐</div>
                      <div style="font-size: 7px; font-weight: 700; color: #6b7280; text-transform: uppercase;">NÃO</div>
                    </div>
                  </div>
                </div>
                
                <!-- SEÇÃO DE ANOTAÇÕES (2 LINHAS) -->
                <div style="margin-bottom: 2px;">
                  <div style="font-size: 7px; font-weight: 600; color: #666; margin-bottom: 2px;">Anotações:</div>
                  <div style="border: 1px solid #ddd; border-radius: 2px; background: #fff; min-height: 40px; padding: 3px; font-size: 8px; line-height: 1.4; color: #333;">
                  </div>
                </div>
                
                <!-- IMAGENS ASSOCIADAS -->
                ${imagensHtml}
              </div>
            `;
          })
          .join('');

        return `
          <div class="section" style="page-break-inside: auto; margin-bottom: 0; padding-bottom: 12px; border-bottom: 4px solid #000;">
            <div class="section-title" style="font-size: 8px; font-weight: 700; color: #fff; background: #34495e; padding: 4px 6px; margin-bottom: 1px; border-radius: 2px;">PEÇA: ${peca.nome || 'Sem nome'}</div>
            ${peca.descricao ? `<p style="color: #666; font-size: 7px; margin: 2px 0 3px 0; font-style: italic; padding: 2px 3px; background: #f0f0f0; border-left: 1px solid #f0c22b; border-radius: 1px;">📝 ${peca.descricao}</p>` : ''}
            <div style="color: #000; font-size: 7px; margin-bottom: 4px; padding: 2px 3px; background: #e8e8e8; border-radius: 1px;">
              <strong>Status:</strong> <span style="display: inline-block; margin-left: 2px; padding: 1px 4px; background: #f0c22b; color: #000; border-radius: 1px; font-weight: 700; font-size: 6px;">${peca.status || 'pendente'}</span>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 4px; font-size: 7px; color: #000;">
              <div style="flex: 1; min-width: 120px; border: 1px solid #ccc; border-radius: 2px; padding: 3px 4px; background: #fff;">
                <div style="font-weight: 700; margin-bottom: 2px;">Técnico responsável</div>
                <div style="height: 10px; border-top: 1px dashed #ccc;"></div>
              </div>
              <div style="width: 90px; border: 1px solid #ccc; border-radius: 2px; padding: 3px 4px; background: #fff;">
                <div style="font-weight: 700; margin-bottom: 2px;">Data</div>
                <div style="height: 10px; border-top: 1px dashed #ccc;"></div>
              </div>
              <div style="flex: 1; min-width: 120px; border: 1px solid #ccc; border-radius: 2px; padding: 3px 4px; background: #fff;">
                <div style="font-weight: 700; margin-bottom: 2px;">Assinatura</div>
                <div style="height: 10px; border-top: 1px dashed #ccc;"></div>
              </div>
            </div>
            ${campos.length > 0 ? `<div style="margin-top: 3px;">${campos}</div>` : '<p style="color: #9ca3af; font-size: 7px; padding: 4px; background: #f5f5f5; border-radius: 1px; text-align: center;">ℹ️ Nenhum campo</p>'}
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
      <title>POP - Formulário Imprimível</title>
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
          line-height: 1.5;
        }

        .logo-header {
          background: #000;
          padding: 12px;
          text-align: center;
          border-bottom: 3px solid #f0c22b;
        }

        .logo-header img {
          max-height: 50px;
          width: auto;
        }

        .container {
          max-width: 210mm;
          margin: 0 auto;
          padding: 12px;
        }

        .pop-header {
          background: linear-gradient(135deg, #f9f9f9 0%, #fff 100%);
          border: 2px solid #999;
          border-radius: 6px;
          padding: 16px;
          margin-bottom: 18px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.08);
        }

        .pop-header-title {
          color: #000;
          font-weight: 900;
          font-size: 16px;
          margin-bottom: 14px;
          border-bottom: 3px solid #f0c22b;
          padding-bottom: 8px;
          text-transform: uppercase;
        }

        .pop-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 12px;
          font-size: 11px;
          margin-bottom: 12px;
        }

        .info-item {
          display: flex;
          flex-direction: column;
          padding: 8px;
          background: #f5f5f5;
          border: 1px solid #ddd;
          border-radius: 3px;
        }

        .info-label {
          font-weight: 900;
          color: #000;
          margin-bottom: 3px;
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .info-value {
          color: #333;
          line-height: 1.3;
          font-size: 10px;
        }

        .pop-header .info-item:nth-child(1),
        .pop-header .info-item:nth-child(4) {
          grid-column: 1 / -1;
        }

        .section {
          background: #fff;
          border: 2px solid #999;
          border-radius: 6px;
          padding: 16px;
          margin-bottom: 16px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.08);
        }

        .section-title {
          color: #000;
          font-weight: 900;
          font-size: 14px;
          margin-bottom: 12px;
          border-bottom: 2px solid #f0c22b;
          padding-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .footer {
          margin-top: 30px;
          padding: 16px;
          border-top: 2px solid #ddd;
          border-radius: 6px;
          background: #f9f9f9;
          font-size: 10px;
          color: #666;
          text-align: center;
          line-height: 1.6;
        }

        .data-info {
          font-size: 10px;
          color: #999;
          margin-top: 12px;
          padding-top: 10px;
          border-top: 1px solid #eee;
          text-align: center;
          font-weight: 500;
        }

        @media print {
          body {
            margin: 0;
            padding: 0;
            background: #fff;
          }
          .container {
            margin: 0;
            padding: 12mm;
          }
          .section {
            page-break-inside: avoid;
          }
        }

        @page {
          margin: 10mm;
          size: A4;
        }
      </style>
    </head>
    <body>
      <div class="logo-header">
        ${logo ? `<img src="${logo}" alt="Logo Amparo Service" style="height: 50px;">` : `<div style="color: #f0c22b; font-size: 18px; font-weight: bold;">AMPARO SERVICE</div>`}
      </div>

      <div class="container">
        <!-- CABEÇALHO POP -->
        <div class="pop-header">
          <div class="pop-header-title">📋 POP - Formulário de Inspeção</div>
          <div class="pop-info-grid" style="grid-template-columns: 1fr 1fr;">
            <div class="info-item">
              <span class="info-label">Nome da POP:</span>
              <span class="info-value" style="font-weight: 600;">${dados.pop_nome || 'N/A'}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Total de Partes:</span>
              <span class="info-value" style="font-weight: 600;">${dados.pecas?.length || 0}</span>
            </div>
          </div>
          <div class="pop-info-grid" style="grid-template-columns: 1fr;">
            <div class="info-item">
              <span class="info-label">Descrição/Tarefa:</span>
              <span class="info-value" style="line-height: 1.4;">${dados.pop_descricao || 'Sem descrição'}</span>
            </div>
          </div>
          <div class="data-info">Gerado em ${dados.data_geracao} às ${dados.hora_geracao}</div>
        </div>

        <!-- SEÇÕES DAS PARTES -->
        ${pecasHtml}

        <!-- RODAPÉ -->
        <div class="footer">
          <p style="margin-bottom: 6px; font-weight: 600;">Documento de Inspeção - Sistema Amparo Service</p>
          <p style="margin-bottom: 3px;">POP: ${dados.pop_nome}</p>
          <p style="color: #999; font-size: 9px;">Este documento deve ser preenchido durante a inspeção. Marque a caixa de seleção correspondente ao resultado e adicione anotações conforme necessário.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
