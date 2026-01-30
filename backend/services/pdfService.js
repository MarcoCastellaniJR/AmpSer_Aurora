import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ler logo em base64
let logoBase64 = '';
try {
  const logoPath = path.join(__dirname, '../logo_base64.txt');
  logoBase64 = fs.readFileSync(logoPath, 'utf-8').trim();
} catch (e) {
  console.warn('Logo não encontrado, usando placeholder:', e.message);
}

export async function gerarPDFRelatorio(dados) {
  try {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    // Se customHtml for fornecido, use-o. Caso contrário, use o HTML padrão.
    const html = dados.customHtml ? dados.customHtml : gerarHTMLRelatorio(dados);

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
      printBackground: true,
    });

    await browser.close();

    return pdfBuffer;
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    throw error;
  }
}

function gerarHTMLRelatorio(dados) {
  const yellow = '#f0c22b';
  const black = '#000';
  const logo = logoBase64 ? `data:image/png;base64,${logoBase64}` : '';

  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Relatório Técnico</title>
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
          border-bottom: 2px solid ${yellow};
          padding-bottom: 8px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-bottom: 12px;
        }

        .form-field {
          display: flex;
          flex-direction: column;
        }

        .form-field label {
          font-weight: 900;
          font-size: 11px;
          color: ${black};
          margin-bottom: 4px;
        }

        .form-field input,
        .form-field select,
        .form-field textarea {
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 8px;
          font-size: 12px;
          color: #000;
          background: #fff;
          font-family: inherit;
        }

        .form-field textarea {
          resize: vertical;
          min-height: 60px;
        }

        .table {
          width: 100%;
          border-collapse: collapse;
          margin: 12px 0;
          font-size: 11px;
        }

        .table th {
          background: #f5f5f5;
          color: ${black};
          padding: 8px;
          text-align: left;
          font-weight: 900;
          border: 1px solid #ddd;
        }

        .table td {
          padding: 8px;
          border: 1px solid #ddd;
          color: #000;
        }

        .table tr:nth-child(even) {
          background: #fafafa;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        .triple-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 15px;
        }

        .material-item {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 12px;
          padding: 12px;
          border-bottom: 1px solid #ddd;
          align-items: center;
        }

        .material-label {
          color: ${black};
          font-weight: 900;
          font-size: 11px;
        }

        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          font-size: 10px;
          color: #666;
          text-align: center;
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
        <!-- Dados da OS -->
        <div class="section">
          <div class="section-title">DADOS DA OS / CLIENTE</div>
          <div class="form-grid">
            <div class="form-field">
              <label>TÉCNICO RESPONSÁVEL</label>
              <input type="text" value="${dados.tecnico || ''}" readonly>
            </div>
            <div class="form-field">
              <label>DATA</label>
              <input type="text" value="${dados.data || ''}" readonly>
            </div>
            <div class="form-field">
              <label>EMPRESA</label>
              <input type="text" value="${dados.empresa || ''}" readonly>
            </div>
            <div class="form-field">
              <label>NF CONSERTO Nº</label>
              <input type="text" value="${dados.nfConserto || ''}" readonly>
            </div>
            <div class="form-field">
              <label>EQUIPAMENTO</label>
              <input type="text" value="${dados.equipamento || ''}" readonly>
            </div>
            <div class="form-field">
              <label>MÁQUINA</label>
              <input type="text" value="${dados.maquina || ''}" readonly>
            </div>
            <div class="form-field">
              <label>CÓDIGO DA O.S.</label>
              <input type="text" value="${dados.osNumero || ''}" readonly>
            </div>
            <div class="form-field">
              <label>NOME DA O.S.</label>
              <input type="text" value="${dados.osNome || ''}" readonly>
            </div>
            <div class="form-field">
              <label>O.S. ANTIGA Nº</label>
              <input type="text" value="${dados.osAntiga || ''}" readonly>
            </div>
            <div class="form-field triple-grid">
              <div class="form-field">
                <label>ØHASTE</label>
                <input type="text" value="${dados.oHaste || ''}" readonly>
              </div>
              <div class="form-field">
                <label>ØCAMISA</label>
                <input type="text" value="${dados.oCamisa || ''}" readonly>
              </div>
              <div class="form-field">
                <label>ØCURSO</label>
                <input type="text" value="${dados.oCurso || ''}" readonly>
              </div>
            </div>
            <div class="form-field full-width">
              <label>PROBLEMA RELATADO</label>
              <textarea readonly>${dados.problema || ''}</textarea>
            </div>
          </div>
        </div>

        <!-- Vedações -->
        ${dados.vedacoes && dados.vedacoes.length > 0 ? `
          <div class="section">
            <div class="section-title">VEDAÇÕES</div>
            <table class="table">
              <thead>
                <tr>
                  <th>VEDAÇÃO</th>
                  <th>MEDIDAS</th>
                  <th style="width: 60px; text-align: center;">QTD</th>
                  <th style="width: 70px; text-align: center;">TROCA</th>
                  <th style="width: 90px; text-align: center;">INCLUSÃO</th>
                  <th>USO</th>
                </tr>
              </thead>
              <tbody>
                ${dados.vedacoes.map(ved => {
                  const nomeVed = ved.nome || ved.vedacaoNome || ved.vedacaoId || '';
                  const uso = ved.usoNome || ved.usoId || '';
                  return `
                    <tr>
                      <td>${nomeVed}</td>
                      <td>${ved.medidas || ''}</td>
                      <td style="text-align: center;">${ved.quantidade ?? 1}</td>
                      <td style="text-align: center; font-weight: bold;">${ved.troca ? '✓' : ''}</td>
                      <td style="text-align: center; font-weight: bold;">${ved.inclusao ? '✓' : ''}</td>
                      <td>${uso}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
            ${dados.observacoesVedacoes ? `
              <div style="margin-top: 8px; font-size: 11px;"><strong>Observações:</strong> ${dados.observacoesVedacoes}</div>
            ` : ''}
          </div>
        ` : ''}

        <!-- Materiais para Compra -->
        ${dados.materiaisPraCompra && dados.materiaisPraCompra.length > 0 ? `
          <div class="section">
            <div class="section-title">MATERIAL PARA COMPRA</div>
            <table class="table">
              <thead>
                <tr>
                  <th>PRODUTO / NOME</th>
                  <th>MEDIDAS</th>
                  <th>MATERIAL</th>
                  <th style="width: 80px; text-align: center;">QTD</th>
                </tr>
              </thead>
              <tbody>
                ${dados.materiaisPraCompra.map(mat => `
                  <tr>
                    <td>${(mat.nome || mat.secao || '') + (mat.isManual ? ' (Manual)' : '')}</td>
                    <td>${mat.medidas || ''}</td>
                    <td>${mat.material || ''}</td>
                    <td style="text-align: center;">${mat.quantidade ?? 1}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        <!-- Tabelas de Serviços -->
        ${gerarTabelasServicos(dados, black, yellow)}

        <div class="footer">
          <p>Relatório gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function gerarTabelasServicos(dados, black, yellow) {
  const servicos = [
    { nome: 'HASTE', key: 'hasteServicos', obs: 'observacoesHaste' },
    { nome: 'CAMISA', key: 'camisaServicos', obs: 'observacoesCamisa' },
    { nome: 'CABEÇOTE DIANTEIRO', key: 'cabeçoteDianteiroServicos', obs: 'observacoesCabeçoteDianteiro' },
    { nome: 'CABEÇOTE TRASEIRO', key: 'cabeçoteTraseirosServicos', obs: 'observacoesCabeçoteTraseiro' },
    { nome: 'EMBOLO', key: 'emboloServicos', obs: 'observacoesEmbolo' },
    { nome: 'BUCHA GUIA', key: 'buchaGuiaServicos', obs: 'observacoesBuchaGuia' },
    { nome: 'AMORTECIMENTO', key: 'amortecimentoServicos', obs: 'observacoesAmortecimento' },
    { nome: 'TIRANTE', key: 'tiranteServicos', obs: 'observacoesTirante' },
    { nome: 'MUNHÃO', key: 'munhaoServicos', obs: 'observacoesMunhao' },
    { nome: 'MANCAL', key: 'mancalServicos', obs: 'observacoesMancal' },
  ];

  let html = '';

  servicos.forEach(servico => {
    const itens = dados[servico.key] || [];
    const observacoes = dados[servico.obs] || '';

    if (itens.length > 0) {
      html += `
        <div class="section">
          <div class="section-title">${servico.nome}</div>
          <table class="table">
            <thead>
              <tr>
                <th>SERVIÇO</th>
                <th style="width: 80px;">SIM</th>
                <th style="width: 80px;">NÃO</th>
                <th>DIMENSÕES</th>
                <th>OBSERVAÇÃO</th>
              </tr>
            </thead>
            <tbody>
              ${itens.map(item => `
                <tr>
                  <td>${item.servico || ''}</td>
                  <td style="text-align: center; font-weight: bold;">${item.sim ? '✓' : ''}</td>
                  <td style="text-align: center; font-weight: bold;">${item.nao ? '✓' : ''}</td>
                  <td>${item.dimensoes || ''}</td>
                  <td>${item.observacao || ''}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${observacoes ? `
            <div style="margin-top: 10px; padding: 10px; background: #f9f9f9; border-left: 3px solid ${yellow};">
              <strong>Observações:</strong> ${observacoes}
            </div>
          ` : ''}
        </div>
      `;
    }
  });

  return html;
}
