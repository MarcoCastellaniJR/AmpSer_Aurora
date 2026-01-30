// backend/server.js
// Servidor Express para Amparo Service

import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';
import AdmZip from 'adm-zip';
import multer from 'multer';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { enviarEmail, enviarRelatorioTecnico } from './services/emailService.js';
import { gerarPDFRelatorio } from './services/pdfService.js';
import { gerarPDFPop } from './services/popPdfService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
// Caminho absoluto para a cópia fixa em SISTEMA (Windows) - com subpasta "Relatório Técnico"
const SISTEMA_DIR = 'C:\\Users\\ENGENHARIA\\Documents\\SISTEMA\\Relatório Técnico';
// Compartilhamento de rede para disponibilizar relatórios a outros usuários
const REDE_DIR = '\\\\Servidor\\REDE- AMPARO SERVICE\\relatorios_tec';

// Gera caminho único evitando sobrescrita (_v2, _v3...)
function getUniquePath(dir, baseName) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const ext = path.extname(baseName);
  const base = path.basename(baseName, ext);
  let counter = 1;
  let candidate = path.join(dir, baseName);
  while (fs.existsSync(candidate)) {
    counter += 1;
    candidate = path.join(dir, `${base}_v${counter}${ext}`);
  }
  return { fullPath: candidate, fileName: path.basename(candidate) };
}

// Salvar uma cópia na rede; falhas são apenas logadas
function saveToRede(fileName, pdfBuffer) {
  try {
    if (!REDE_DIR) return;
    if (!fs.existsSync(REDE_DIR)) {
      fs.mkdirSync(REDE_DIR, { recursive: true });
    }
    const { fullPath } = getUniquePath(REDE_DIR, fileName);
    fs.writeFileSync(fullPath, pdfBuffer);
    console.log('[OK] Cópia salva em REDE:', fullPath);
  } catch (err) {
    console.error('[ERROR] Erro ao salvar cópia em REDE:', err.message);
  }
}

// Função para obter IP local
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const LOCAL_IP = getLocalIP();

// Garantir que a pasta SISTEMA/Relatório Técnico existe
if (!fs.existsSync(SISTEMA_DIR)) {
  fs.mkdirSync(SISTEMA_DIR, { recursive: true });
  console.log('[OK] Pasta criada na inicialização:', SISTEMA_DIR);
}
if (REDE_DIR && !fs.existsSync(REDE_DIR)) {
  try {
    fs.mkdirSync(REDE_DIR, { recursive: true });
    console.log('[OK] Pasta de rede verificada/criada:', REDE_DIR);
  } catch (err) {
    console.error('[ERROR] Não foi possível preparar a pasta de rede:', err.message);
  }
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Middleware para logar todas as requisições (DEBUG) - ANTES de static files
app.use((req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.path}`);
  next();
});

app.use(express.static('public'));
// Servir imagens do CHAT_IMG como arquivos estáticos
app.use('/CHAT_IMG', express.static(path.join(__dirname, 'CHAT_IMG')));

// Configurar multer para upload temporário
const upload = multer({ storage: multer.memoryStorage() });

// Database configuration
const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
  port: process.env.DATABASE_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Test database connection
async function testConnection() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query('SELECT 1 as connection_test');
    console.log('[OK] Banco de dados conectado com sucesso!');
    await connection.end();
    return true;
  } catch (error) {
    console.error('[ERROR] Erro ao conectar ao banco de dados:', error.message);
    return false;
  }
}

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor rodando corretamente', timestamp: new Date() });
});

// Endpoint para copiar imagem para pasta do pedido
app.post('/api/copiar-imagem-pedido', async (req, res) => {
  try {
    const { pedidoId, osId, caminhoOrigem, nomeDestino } = req.body;

    if (!pedidoId || osId === undefined || osId === null || !caminhoOrigem || !nomeDestino) {
      return res.status(400).json({ sucesso: false, mensagem: 'pedidoId, osId, caminhoOrigem e nomeDestino são obrigatórios' });
    }

    console.log(`📥 Requisição de cópia: os=${osId}, pedido=${pedidoId}, origem="${caminhoOrigem}", destino="${nomeDestino}"`);

    // Criar diretório do pedido se não existir: CHAT_IMG/OS/{osId}/pedidos/pedido_{pedidoId}/
    const pastaImogensPedido = path.join(__dirname, 'CHAT_IMG', `OS_${osId}`, 'pedidos', `pedido_${pedidoId}`);
    console.log(`📁 Pasta de destino: ${pastaImogensPedido}`);
    
    if (!fs.existsSync(pastaImogensPedido)) {
      fs.mkdirSync(pastaImogensPedido, { recursive: true });
      console.log(`✅ Diretório criado: ${pastaImogensPedido}`);
    }

    // Resolver caminho da imagem original - pode ser absoluto ou relativo
    let caminhoCompleto = caminhoOrigem;
    
    // Se for caminho relativo, resolve relativo ao __dirname
    if (!path.isAbsolute(caminhoOrigem)) {
      caminhoCompleto = path.join(__dirname, caminhoOrigem.replace(/^\/?/, ''));
    }
    
    console.log(`🔍 Procurando arquivo: ${caminhoCompleto}`);
    
    if (!fs.existsSync(caminhoCompleto)) {
      console.warn(`❌ Arquivo não encontrado: ${caminhoCompleto}`);
      return res.status(404).json({ sucesso: false, mensagem: 'Arquivo não encontrado', caminhoTentado: caminhoCompleto });
    }

    console.log(`✅ Arquivo encontrado, copiando...`);

    // Copiar imagem para a pasta do pedido
    const caminhoDestino = path.join(pastaImogensPedido, nomeDestino);
    fs.copyFileSync(caminhoCompleto, caminhoDestino);

    const caminhoRelativo = `/CHAT_IMG/OS_${osId}/pedidos/pedido_${pedidoId}/${nomeDestino}`;
    console.log(`✅ Imagem copiada com sucesso: ${caminhoDestino}`);

    res.json({
      sucesso: true,
      mensagem: 'Imagem copiada com sucesso',
      caminhoRelativo: caminhoRelativo
    });
  } catch (error) {
    console.error('❌ Erro ao copiar imagem:', error.message);
    res.status(500).json({ sucesso: false, mensagem: 'Erro ao copiar imagem', erro: error.message });
  }
});

// Endpoint para extrair imagens do Excel
app.post('/api/extrair-imagens-excel', upload.single('arquivo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ sucesso: false, mensagem: 'Arquivo não fornecido' });
    }

    console.log(`📥 Extraindo imagens do arquivo: ${req.file.originalname}`);

    const zip = new AdmZip(req.file.buffer);
    const imagemDir = path.join(__dirname, 'CHAT_IMG');
    
    // Criar diretório se não existir
    if (!fs.existsSync(imagemDir)) {
      fs.mkdirSync(imagemDir, { recursive: true });
    }

    const imagensExtraidas = [];
    let contagem = 0;

    // Procurar por imagens no arquivo ZIP (XLSX é um ZIP)
    zip.getEntries().forEach((entry) => {
      // Procurar em word/media/ (onde Excel armazena imagens)
      if (entry.entryName.includes('word/media/') || entry.entryName.includes('ppt/media/') || entry.entryName.includes('xl/media/')) {
        const extensao = path.extname(entry.entryName);
        const nomeArquivo = `imagem_${contagem}${extensao}`;
        const caminhoSalvo = path.join(imagemDir, nomeArquivo);

        // Salvar imagem
        fs.writeFileSync(caminhoSalvo, entry.getData());
        imagensExtraidas.push({
          nome: nomeArquivo,
          caminho: `/CHAT_IMG/${nomeArquivo}`,
          tamanho: entry.getData().length
        });
        contagem++;
        console.log(`✅ Imagem extraída: ${nomeArquivo}`);
      }
    });

    res.json({
      sucesso: true,
      mensagem: `${contagem} imagem(ns) extraída(s) com sucesso`,
      imagens: imagensExtraidas,
      total: contagem
    });
  } catch (error) {
    console.error('❌ Erro ao extrair imagens:', error);
    res.status(500).json({ sucesso: false, mensagem: 'Erro ao extrair imagens', erro: error.message });
  }
});

// Endpoint para buscar imagem pelo nome da peça
app.get('/api/buscar-imagem', (req, res) => {
  try {
    const nomePeca = req.query.nome;
    
    if (!nomePeca) {
      return res.status(400).json({ message: 'Nome da peça é obrigatório' });
    }

    const imagemDir = path.join(__dirname, 'CHAT_IMG');

    // Procurar recursivamente por arquivos que contenham o nome
    const encontrarImagem = (dir) => {
      try {
        const arquivos = fs.readdirSync(dir);
        
        for (const arquivo of arquivos) {
          const caminhoCompleto = path.join(dir, arquivo);
          const stats = fs.statSync(caminhoCompleto);

          // Se é diretório, buscar recursivamente
          if (stats.isDirectory()) {
            const resultado = encontrarImagem(caminhoCompleto);
            if (resultado) return resultado;
          }
          // Se é arquivo, verificar se o nome combina
          else if (stats.isFile()) {
            const nomeArquivo = arquivo.toLowerCase();
            const nomePecaLower = nomePeca.toLowerCase();
            
            // Tenta match exato ou parcial
            if (nomeArquivo.includes(nomePecaLower)) {
              // Retornar caminho relativo
              const relativo = path.relative(
                imagemDir,
                caminhoCompleto
              );
              return `http://${req.hostname}:${PORT}/CHAT_IMG/${relativo.replace(/\\/g, '/')}`;
            }
          }
        }
      } catch (err) {
        console.error('Erro ao buscar imagem:', err);
      }
      return null;
    };

    const imagemPath = encontrarImagem(imagemDir);

    if (imagemPath) {
      console.log(`✅ Imagem encontrada para "${nomePeca}": ${imagemPath}`);
      res.json({
        sucesso: true,
        imagem: imagemPath,
        nome: nomePeca
      });
    } else {
      console.log(`❌ Imagem não encontrada para "${nomePeca}"`);
      res.status(404).json({
        sucesso: false,
        mensagem: 'Imagem não encontrada',
        nome: nomePeca
      });
    }
  } catch (error) {
    console.error('Erro ao buscar imagem:', error);
    res.status(500).json({ message: 'Erro ao buscar imagem' });
  }
});

// API de funcionários
app.get('/api/funcionarios', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query('SELECT id, nome FROM funcionarios ORDER BY nome ASC');
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar funcionários:', error);
    res.status(500).json({ error: 'Erro ao buscar funcionários' });
  } finally {
    if (connection) await connection.end();
  }
});

// API de ordens de serviço
app.get('/api/ordens-servico', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query('SELECT id, codigo, codigo AS codigo_os, descricao, status, data_inicio, data_fim FROM os ORDER BY codigo DESC');
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar ordens de serviço:', error);
    res.status(500).json({ error: 'Erro ao buscar ordens de serviço' });
  } finally {
    if (connection) await connection.end();
  }
});

// Criar ordem de serviço
app.post('/api/ordens-servico', async (req, res) => {
  let connection;
  try {
    const { codigoOs, descricao, status = 'ABERTA', dataInicio = null, dataFim = null } = req.body || {};

    if (!codigoOs || !descricao) {
      return res.status(400).json({ error: 'codigoOs e descricao são obrigatórios' });
    }

    connection = await mysql.createConnection(dbConfig);

    // Verificar duplicidade de código
    const [existentes] = await connection.query('SELECT id FROM os WHERE codigo = ? LIMIT 1', [codigoOs]);
    if (existentes.length > 0) {
      return res.status(409).json({ error: 'Já existe uma OS com este código', id: existentes[0].id });
    }

    const [result] = await connection.query(
      'INSERT INTO os (codigo, descricao, status, data_inicio, data_fim) VALUES (?, ?, ?, ?, ?)',
      [codigoOs, descricao, status, dataInicio, dataFim]
    );

    return res.status(201).json({ id: result.insertId, codigo: codigoOs, codigo_os: codigoOs, descricao, status });
  } catch (error) {
    console.error('Erro ao criar OS:', error.message);
    res.status(500).json({ error: 'Erro ao criar OS' });
  } finally {
    if (connection) await connection.end();
  }
});

// Excluir ordem de serviço (cascade manual)
app.delete('/api/ordens-servico/:id', async (req, res) => {
  let connection;
  const startTime = Date.now();
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID da OS é obrigatório' });

    console.log(`🗑️ [DELETE /api/ordens-servico/${id}] Iniciando...`);
    connection = await mysql.createConnection(dbConfig);
    
    // Usar execute em vez de query para prepared statements
    await connection.execute('SET FOREIGN_KEY_CHECKS=0');

    const safeDelete = async (sql, params = [], label = '') => {
      const delStart = Date.now();
      try {
        const [r] = await connection.execute(sql, params);
        const affected = (r?.affectedRows) || 0;
        const delDuration = Date.now() - delStart;
        console.log(`  ✅ ${label}: ${affected} registros (${delDuration}ms)`);
        return affected;
      } catch (err) {
        console.warn(`  ⚠️ ${label}: ${err.message}`);
        return 0;
      }
    };

    await safeDelete('DELETE FROM processo WHERE peca_id IN (SELECT id FROM peca WHERE os_id = ?)', [id], 'processos');
    await safeDelete('DELETE FROM peca WHERE os_id = ?', [id], 'pecas');
    await safeDelete('DELETE FROM pedido_item WHERE pedido_id IN (SELECT id FROM pedido_compra WHERE os_id = ?)', [id], 'pedido_itens');
    await safeDelete('DELETE FROM pedido_compra WHERE os_id = ?', [id], 'pedidos_compra');
    await safeDelete('DELETE FROM chat_message WHERE os_id = ?', [id], 'chat');

    const [osResult] = await connection.execute('DELETE FROM os WHERE id = ?', [id]);
    const osAffected = osResult?.affectedRows || 0;
    
    console.log(`🗑️ DELETE os result:`, osAffected);

    if (osAffected === 0) {
      await connection.execute('SET FOREIGN_KEY_CHECKS=1').catch(() => {});
      await connection.end();
      console.log(`❌ OS não encontrada com id ${id}`);
      return res.status(404).json({ error: 'OS não encontrada' });
    }

    await connection.execute('SET FOREIGN_KEY_CHECKS=1').catch(() => {});
    await connection.end();
    
    const totalDuration = Date.now() - startTime;
    console.log(`✅✅✅ [DELETE] OS ${id} apagada com SUCESSO em ${totalDuration}ms`);
    return res.json({ success: true, message: 'OS apagada com sucesso (cascade)', removed: { os: osAffected }, duration: totalDuration });
  } catch (error) {
    console.error(`❌❌❌ [DELETE] Erro ao apagar OS:`, error.message);
    try { 
      await connection?.execute('SET FOREIGN_KEY_CHECKS=1').catch(() => {});
      await connection?.end(); 
    } catch (_) {}
    if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED') {
      return res.status(409).json({ error: 'Não é possível apagar: OS vinculada a processos/peças/pedidos' });
    }
    return res.status(500).json({ error: 'Erro ao apagar OS', details: error.message });
  }
});

// API de pedidos de compra
app.get('/api/pedidos-compra', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { osId } = req.query;
    let query = `
      SELECT 
        p.id, 
        p.codigo, 
        p.os_id, 
        p.fornecedor, 
        p.observacoes, 
        p.criado_em,
        o.codigo as os_codigo
      FROM pedido_compra p
      LEFT JOIN os o ON p.os_id = o.id
    `;
    const params = [];
    if (osId) {
      query += ' WHERE p.os_id = ?';
      params.push(osId);
    }
    query += ' ORDER BY p.codigo DESC';
    
    const [rows] = await connection.query(query, params);
    console.log('📦 Pedidos retornados:', rows.map(r => ({ id: r.id, os_id: r.os_id, os_codigo: r.os_codigo })));
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar pedidos de compra:', error);
    res.status(500).json({ error: 'Erro ao buscar pedidos de compra' });
  } finally {
    if (connection) await connection.end();
  }
});

// API de itens de pedido
app.get('/api/pedidos-compra/items', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query('SELECT id, pedido_id, nome, descricao, quantidade, preco, status FROM pedido_item ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    console.error('Erro ao buscar itens de pedido:', error);
    res.status(500).json({ error: 'Erro ao buscar itens de pedido' });
  } finally {
    if (connection) await connection.end();
  }
});

// Endpoint de teste de e-mail simples
app.post('/api/email/teste', async (req, res) => {
  try {
    console.log('📧 Enviando e-mail de teste...');
    
    const destinatario = process.env.EMAIL_ENGENHARIA;
    if (!destinatario) {
      return res.status(400).json({ success: false, error: 'EMAIL_ENGENHARIA não configurado no .env' });
    }

    const resultado = await enviarEmail({
      destinatarios: [destinatario],
      assunto: 'Teste',
      texto: 'Teste',
      html: '<p>Teste</p>',
    });

    if (resultado.success) {
      return res.json({ 
        success: true, 
        message: 'E-mail de teste enviado com sucesso!',
        destinatario,
        messageId: resultado.messageId 
      });
    }

    return res.status(500).json({ success: false, error: resultado.error });
  } catch (error) {
    console.error('❌ Erro ao enviar e-mail de teste:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// API de envio de e-mail (Relatório)
app.post('/api/email/enviar-relatorio', async (req, res) => {
  try {
    const {
      destinatarios = [],
      osNumero,
      empresa,
      tecnico,
      pdfPath,
      assunto,
      html,
      texto,
      anexos = [],
    } = req.body || {};

    let resultado;

    if (osNumero && empresa) {
      // Usa o helper específico se vier info de OS
      resultado = await enviarRelatorioTecnico({
        destinatarios,
        osNumero,
        empresa,
        tecnico,
        pdfPath,
      });
    } else {
      // Envio genérico
      resultado = await enviarEmail({
        destinatarios,
        assunto: assunto || 'Relatório Técnico',
        html,
        texto,
        anexos,
      });
    }

    if (resultado.success) {
      return res.json({ success: true, messageId: resultado.messageId, response: resultado.response });
    }

    return res.status(500).json({ success: false, error: resultado.error || 'Falha ao enviar e-mail' });
  } catch (error) {
    console.error('Erro ao processar envio de e-mail:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Exportação de PDF de teste (dados fictícios, sem banco) -> salva em Downloads
app.post('/api/relatorios/exportar-teste', async (req, res) => {
  try {
    const agora = new Date();
    const dataStr = agora.toISOString().slice(0, 10);
    const horaStr = agora.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileName = `Relatorio_Teste_${dataStr}_${horaStr}.pdf`;
    const downloadsDir = path.join(os.homedir(), 'Downloads');
    if (!fs.existsSync(downloadsDir)) {
      fs.mkdirSync(downloadsDir, { recursive: true });
    }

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

    const pdfBytes = await pdfDoc.save();
    const filePath = path.join(downloadsDir, fileName);
    fs.writeFileSync(filePath, pdfBytes);

    return res.json({ success: true, path: filePath, fileName });
  } catch (error) {
    console.error('Erro ao exportar PDF de teste:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Nova rota: Exportar relatório com Puppeteer (layout igual página)
app.post('/api/relatorios/exportar', async (req, res) => {
  try {
    const { dados } = req.body;

    if (!dados) {
      return res.status(400).json({ success: false, error: 'Dados do relatório são obrigatórios' });
    }

    console.log('📄 Gerando PDF com layout da página...');
    const pdfBuffer = await gerarPDFRelatorio(dados);

    const agora = new Date();
    const dataStr = agora.toISOString().slice(0, 10);
    const horaStr = agora.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileName = `Relatorio_OS-${dados.osNumero || 'DRAFT'}_${dataStr}_${horaStr}.pdf`;
    // Salvar somente em SISTEMA (sem cópia em Downloads)
    const { fullPath: sistemaPath, fileName: sistemaName } = getUniquePath(SISTEMA_DIR, fileName);

    try {
      fs.writeFileSync(sistemaPath, pdfBuffer);
      console.log('📂 Cópia salva em SISTEMA:', sistemaPath);
      saveToRede(sistemaName, pdfBuffer);
    } catch (err) {
      console.error('⚠️ Erro ao salvar cópia em SISTEMA:', err.message);
    }

    console.log('✅ PDF exportado com sucesso!');
    console.log('📦 Tamanho:', Math.round(pdfBuffer.length / 1024), 'KB');

    return res.json({ success: true, sistemaPath, sistemaFileName: sistemaName, size: pdfBuffer.length });
  } catch (error) {
    console.error('Erro ao exportar PDF:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Rota: Download direto do PDF (retorna blob para save as)
app.post('/api/relatorios/exportar-download', async (req, res) => {
  try {
    const { dados } = req.body;

    if (!dados) {
      return res.status(400).json({ success: false, error: 'Dados do relatório são obrigatórios' });
    }

    console.log('📥 Gerando PDF para download...');
    console.log('Dados recebidos:', JSON.stringify({
      osNumero: dados.osNumero,
      empresa: dados.empresa,
      tecnico: dados.tecnico,
      hasVedacoes: !!dados.vedacoes,
      hasMateriais: !!dados.materiaisPraCompra,
    }));
    
    const pdfBuffer = await gerarPDFRelatorio(dados);

    const agora = new Date();
    const dataStr = agora.toISOString().slice(0, 10);
    const horaStr = agora.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileName = `Relatorio_OS-${dados.osNumero || 'DRAFT'}_${dataStr}_${horaStr}.pdf`;
    let headerName = fileName;

    // Salvar cópia fixa em SISTEMA com nome único
    try {
      const { fullPath: sistemaPath, fileName: sistemaName } = getUniquePath(SISTEMA_DIR, fileName);
      fs.writeFileSync(sistemaPath, pdfBuffer);
      console.log('📂 Cópia salva em SISTEMA (download route):', sistemaPath);
      headerName = sistemaName; // Usar nome único também no header para o download
      saveToRede(sistemaName, pdfBuffer);
    } catch (err) {
      console.error('⚠️ Erro ao salvar em SISTEMA (download route):', err.message);
    }

    // Retornar o PDF como blob para o navegador abrir "Save As"
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${headerName}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    
    console.log('✅ PDF enviado para download:', fileName);
    return res.send(pdfBuffer);
  } catch (error) {
    console.error('❌ Erro ao gerar PDF para download:', error.message);
    console.error('Stack:', error.stack);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Nova rota: Ler PDF da pasta SISTEMA e retornar para download
app.post('/api/relatorios/download-from-sistema', async (req, res) => {
  try {
    const { filePath, fileName } = req.body;

    if (!filePath || !fileName) {
      return res.status(400).json({ success: false, error: 'Caminho do arquivo não fornecido' });
    }

    console.log('📖 Lendo PDF da pasta SISTEMA:', filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: 'Arquivo não encontrado em SISTEMA' });
    }

    const pdfBuffer = fs.readFileSync(filePath);

    console.log('✅ PDF lido com sucesso da pasta SISTEMA');
    console.log('   Tamanho:', (pdfBuffer.length / 1024).toFixed(2), 'KB');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    return res.send(pdfBuffer);
  } catch (error) {
    console.error('Erro ao ler PDF da pasta SISTEMA:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Rota: Gerar PDF e enviar por email para destinatários cadastrados
app.post('/api/relatorios/enviar-email', async (req, res) => {
  try {
    const { dados, destinatarioPrincipal = 'engenharia@amparoservice.com.br', copias = [] } = req.body || {};

    if (!dados) {
      return res.status(400).json({ success: false, error: 'Dados do relatório são obrigatórios' });
    }

    console.log('📧 Gerando PDF e enviando por email...');
    const pdfBuffer = await gerarPDFRelatorio(dados);

    const agora = new Date();
    const dataStr = agora.toISOString().slice(0, 10);
    const horaStr = agora.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileName = `Relatorio_OS-${dados.osNumero || 'DRAFT'}_${dataStr}_${horaStr}.pdf`;

    const tempDir = path.join(os.tmpdir(), 'amparo_relatorios');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const tempFilePath = path.join(tempDir, fileName);
    fs.writeFileSync(tempFilePath, pdfBuffer);

    if (copias.length > 0) {
      console.log('📋 Cópias (CC):', copias.join(', '));
    }

    const assunto = `Relatório Técnico - OS ${dados.osNumero || 'DRAFT'} - ${dados.empresa || 'Cliente'}`;
    const texto = `
Segue em anexo o Relatório Técnico:

OS: ${dados.osNumero || 'DRAFT'}
Nome: ${dados.osNome || ''}
Empresa: ${dados.empresa || ''}
Técnico: ${dados.tecnico || ''}
Data: ${dados.data || ''}

--
Sistema Amparo Service
    `.trim();

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2 style="color: #f0c22b; background: #000; padding: 15px; text-align: center;">
          Relatório Técnico
        </h2>
        <div style="padding: 20px; border: 1px solid #ddd;">
          <p><strong>OS:</strong> ${dados.osNumero || 'DRAFT'}</p>
          <p><strong>Nome:</strong> ${dados.osNome || ''}</p>
          <p><strong>Empresa:</strong> ${dados.empresa || ''}</p>
          <p><strong>Técnico:</strong> ${dados.tecnico || ''}</p>
          <p><strong>Data:</strong> ${dados.data || ''}</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          <p>O relatório completo está em anexo no arquivo PDF.</p>
        </div>
        <footer style="margin-top: 20px; padding: 10px; background: #f5f5f5; text-align: center; font-size: 12px; color: #666;">
          Sistema Amparo Service
        </footer>
      </div>
    `;

    const emailResult = await enviarEmail({
      destinatarios: [destinatarioPrincipal],
      cc: copias,
      assunto,
      texto,
      html,
      anexos: [
        {
          filename: fileName,
          path: tempFilePath,
        },
      ],
    });

    try {
      fs.unlinkSync(tempFilePath);
    } catch (e) {
      console.warn('Aviso: não foi possível deletar arquivo temporário:', e.message);
    }

    if (emailResult.success) {
      console.log('✅ Email enviado com sucesso');
      return res.json({ 
        success: true, 
        message: 'Relatório enviado por email com sucesso',
        destinatarios: [destinatarioPrincipal, ...copias],
        messageId: emailResult.messageId,
      });
    } else {
      return res.status(500).json({ 
        success: false, 
        error: `Erro ao enviar email: ${emailResult.error}` 
      });
    }

  } catch (error) {
    console.error('Erro ao enviar relatório por email:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ROTAS DE VEDAÇÕES ====================

// GET /api/vedacoes-opcoes - Listar opções de vedações
app.get('/api/vedacoes-opcoes', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query('SELECT id, nome FROM vedacao_opcoes ORDER BY nome ASC');
    console.log('📋 Opções de vedações retornadas:', rows.length);
    res.json(rows);
  } catch (error) {
    console.error('❌ Erro ao buscar opções de vedações:', error.message);
    res.status(500).json({ error: 'Erro ao buscar opções de vedações' });
  } finally {
    if (connection) await connection.end();
  }
});

// ==================== ROTAS DE RELATÓRIO CILINDRO ====================

// GET /api/relatorio-cilindro/:osId - Buscar relatório por OS
app.get('/api/relatorio-cilindro/:osId', async (req, res) => {
  let connection;
  try {
    const { osId } = req.params;
    connection = await mysql.createConnection(dbConfig);
    
    // Buscar relatório principal
    const [relatorios] = await connection.query(
      'SELECT * FROM relatorio_cilindro WHERE os_id = ? ORDER BY created_at DESC LIMIT 1',
      [osId]
    );
    
    if (relatorios.length === 0) {
      return res.json(null);
    }
    
    const relatorio = relatorios[0];
    
    // Buscar vedações (apenas as que têm vedacao_id definido)
    const [vedacoes] = await connection.query(
      'SELECT * FROM relatorio_vedacoes WHERE relatorio_id = ? AND vedacao_id IS NOT NULL ORDER BY id ASC',
      [relatorio.id]
    );
    
    console.log(`📋 Relatório recuperado para OS ${osId}: ${vedacoes.length} vedações`);
    
    res.json({
      ...relatorio,
      vedacoes
    });
  } catch (error) {
    console.error('❌ Erro ao buscar relatório:', error.message);
    res.status(500).json({ error: 'Erro ao buscar relatório' });
  } finally {
    if (connection) await connection.end();
  }
});

// GET /api/relatorios - Buscar relatório por ID (com vedações)
app.get('/api/relatorios', async (req, res) => {
  let connection;
  try {
    const { id } = req.query;
    
    if (!id) {
      return res.status(400).json({ error: 'ID do relatório não fornecido' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    // Buscar relatório principal
    const [relatorios] = await connection.query(
      'SELECT * FROM relatorio_cilindro WHERE id = ?',
      [id]
    );
    
    if (relatorios.length === 0) {
      return res.json(null);
    }
    
    const relatorio = relatorios[0];
    
    // Buscar vedações (todas, inclusive as sem vedacao_id)
    const [vedacoes] = await connection.query(
      'SELECT * FROM relatorio_vedacoes WHERE relatorio_id = ? ORDER BY id ASC',
      [relatorio.id]
    );
    
    console.log(`📋 Relatório ${id} recuperado: ${vedacoes.length} vedações`);
    
    res.json({
      ...relatorio,
      vedacoes
    });
  } catch (error) {
    console.error('❌ Erro ao buscar relatório:', error.message);
    res.status(500).json({ error: 'Erro ao buscar relatório' });
  } finally {
    if (connection) await connection.end();
  }
});

// POST /api/relatorios/entrada - Salvar relatório de entrada com imagens
app.post('/api/relatorios/entrada', async (req, res) => {
  console.log('[ROUTE] POST /api/relatorios/entrada recebida');
  let connection;
  try {
    const payload = req.body;
    console.log('[PAYLOAD] Tamanho:', Object.keys(payload).length, 'campos');
    
    console.log('\n[POST] /api/relatorios/entrada');
    
    // Sanitizar e preparar os dados
    const sanitizar = (valor) => {
      if (valor === undefined || valor === null || valor === '') return null;
      return valor;
    };

    // Formatar data para MySQL (YYYY-MM-DD)
    const formatarData = (dataString) => {
      if (!dataString) return null;
      try {
        // Se já está no formato YYYY-MM-DD, retorna como está
        if (/^\d{4}-\d{2}-\d{2}$/.test(dataString)) {
          return dataString;
        }
        // Se está em ISO (2026-01-29T03:00:00.000Z), extrai apenas a data
        if (dataString.includes('T')) {
          return dataString.split('T')[0];
        }
        // Tenta parse se for outro formato
        const date = new Date(dataString);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0];
        }
        return null;
      } catch (e) {
        console.warn(`[WARN] Erro ao formatar data: ${dataString}`);
        return null;
      }
    };
    
    // Array com os dados no mesmo ordem das colunas da tabela
    // (SEM id pois é auto-increment)
    const dados = {
      os_id: sanitizar(payload.osId),
      data_entrada: formatarData(payload.dataEntrada),
      empresa_id: sanitizar(payload.empresaId),
      empresa_nome: sanitizar(payload.empresaNome),
      solicitante: sanitizar(payload.solicitante),
      cnpj: sanitizar(payload.cnpj),
      email_empresa: sanitizar(payload.emailEmpresa),
      telefone_empresa: sanitizar(payload.telefoneEmpresa),
      cep: sanitizar(payload.cep),
      endereco: sanitizar(payload.endereco),
      tecnico: sanitizar(payload.tecnico),
      telefone_tecnico: sanitizar(payload.telefoneTecnico),
      email_tecnico: sanitizar(payload.emailTecnico),
      cliente_telefone: sanitizar(payload.clienteTelefone),
      equipamento: sanitizar(payload.equipamento),
      fabricante: sanitizar(payload.fabricante),
      modelo: sanitizar(payload.modelo),
      numero_serie: sanitizar(payload.numeroSerie),
      observacoes: sanitizar(payload.observacoes)
    };
    
    // Processar imagens
    let imagensJson = '[]';
    let imagensPaths = '[]';
    let servicosJson = '[]';
    let totalImagens = 0;
    
    if (payload.imagens && payload.imagens !== '[]') {
      try {
        const servicos = JSON.parse(payload.imagens);
        
        console.log(`[DEBUG] Total de serviços recebidos: ${servicos.length}`);
        servicos.forEach((s, idx) => {
          console.log(`  Serviço ${idx}: ${s.nome}, Fotos: ${s.fotos ? s.fotos.length : 0}`);
        });
        
        if (Array.isArray(servicos) && servicos.length > 0) {
          const osDir = (dados.os_id || 'SEM_OS').replace(/[/\\:*?"<>|]/g, '_');
          const pastaOS = path.join(__dirname, 'public', 'relatoriosIMG', osDir);
          
          console.log(`[DEBUG] Salvando imagens em: ${pastaOS}`);
          
          // Criar pasta se não existir
          if (!fs.existsSync(pastaOS)) {
            fs.mkdirSync(pastaOS, { recursive: true });
            console.log(`[OK] Pasta criada: ${pastaOS}`);
          }
          
          const imagensRef = [];
          const imagensPastasRef = [];
          const servicosProcessados = [];
          
          // Processar cada serviço e suas fotos
          servicos.forEach((servico) => {
            const servicoProcessado = {
              id: servico.id,
              nome: servico.nome || 'Serviço sem nome',
              observacoes: servico.observacoes || '',
              fotos: []
            };
            
            if (servico.fotos && Array.isArray(servico.fotos)) {
              console.log(`[DEBUG] Processando serviço: ${servico.nome}, ${servico.fotos.length} fotos`);
              
              servico.fotos.forEach((foto, fIdx) => {
                console.log(`[DEBUG] Foto ${fIdx}:`);
                console.log(`  - Keys: ${Object.keys(foto).join(', ')}`);
                console.log(`  - annotated presente: ${!!foto.annotated}, tamanho: ${foto.annotated ? foto.annotated.substring(0, 50) : 'N/A'}`);
                console.log(`  - original presente: ${!!foto.original}, tamanho: ${foto.original ? foto.original.substring(0, 50) : 'N/A'}`);
                
                // Usar foto.annotated se existir, caso contrário usar foto.original
                const imagemBase64 = foto.annotated || foto.original;
                
                if (imagemBase64) {
                  console.log(`[DEBUG] Salvando foto ${fIdx} do serviço ${servico.nome}`);
                  // Padrão de nome: OS_SERVICO_FOTO_TIMESTAMP.png
                  const osLimpo = (dados.os_id || 'SEM_OS').replace(/[/\\:*?"<>|\s]/g, '_').substring(0, 30);
                  const servicoLimpo = (servico.nome || 'Servico').replace(/[/\\:*?"<>|\s]/g, '_').substring(0, 20);
                  const timestamp = Date.now() + fIdx;
                  const nomeArquivo = `${osLimpo}_${servicoLimpo}_foto${fIdx + 1}_${timestamp}.png`;
                  const caminhoCompleto = path.join(pastaOS, nomeArquivo);
                  try {
                    // Extrair base64 e salvar arquivo (aceita qualquer prefixo data:image)
                    const base64Data = imagemBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
                    fs.writeFileSync(caminhoCompleto, Buffer.from(base64Data, 'base64'));
                    const urlImagem = `/relatoriosIMG/${osDir}/${nomeArquivo}`;
                    // Guardar referência relativa (para frontend acessar)
                    imagensRef.push({
                      servico: servico.nome,
                      arquivo: nomeArquivo,
                      url: urlImagem
                    });
                    // Guardar caminho absoluto (para backend recuperar)
                    imagensPastasRef.push({
                      servico: servico.nome,
                      arquivo: nomeArquivo,
                      caminho: caminhoCompleto
                    });
                    // Adicionar foto ao serviço processado
                    servicoProcessado.fotos.push({
                      url: urlImagem,
                      arquivo: nomeArquivo,
                      temAnnotacao: !!foto.annotated
                    });
                    totalImagens++;
                    console.log(`[OK] Imagem salva: ${nomeArquivo} | temAnnotacao=${!!foto.annotated}`);
                  } catch (e) {
                    console.warn(`[WARN] Erro ao salvar: ${nomeArquivo} - ${e.message}`);
                  }
                } else {
                  console.log(`[WARN] Foto ${fIdx} sem imagem (annotated e original vazios)`);
                }
              });
            }
            
            servicosProcessados.push(servicoProcessado);
          });
          
          imagensJson = JSON.stringify(imagensRef);
          imagensPaths = JSON.stringify(imagensPastasRef);
          servicosJson = JSON.stringify(servicosProcessados);
          
          console.log(`[INFO] Total de ${totalImagens} imagens salvas para ${servicosProcessados.length} serviços`);
        }
      } catch (e) {
        console.warn(`[WARN] Erro ao processar imagens: ${e.message}`);
      }
    }
    
    // Conectar ao banco
    connection = await mysql.createConnection(dbConfig);
    
    // Verificar se já existe relatório com esta OS
    const [existente] = await connection.query(
      'SELECT id FROM relatorio_entrada WHERE os_id = ?',
      [dados.os_id]
    );
    
    let result;
    let isUpdate = false;
    
    if (existente.length > 0) {
      // UPDATE - Relatório existente
      isUpdate = true;
      const idExistente = existente[0].id;
      
      console.log(`[INFO] Atualizando relatório existente ID=${idExistente}, OS=${dados.os_id}`);
      
      const updateQuery = `
        UPDATE relatorio_entrada SET
          data_entrada = ?,
          empresa_id = ?,
          empresa_nome = ?,
          solicitante = ?,
          cnpj = ?,
          email_empresa = ?,
          telefone_empresa = ?,
          cep = ?,
          endereco = ?,
          tecnico = ?,
          telefone_tecnico = ?,
          email_tecnico = ?,
          cliente_telefone = ?,
          equipamento = ?,
          fabricante = ?,
          modelo = ?,
          numero_serie = ?,
          observacoes = ?,
          imagens_json = ?,
          imagens_paths = ?,
          servicos_json = ?
        WHERE id = ?
      `;
      
      const valores = [
        dados.data_entrada, dados.empresa_id, dados.empresa_nome,
        dados.solicitante, dados.cnpj, dados.email_empresa, dados.telefone_empresa,
        dados.cep, dados.endereco, dados.tecnico, dados.telefone_tecnico,
        dados.email_tecnico, dados.cliente_telefone, dados.equipamento,
        dados.fabricante, dados.modelo, dados.numero_serie, dados.observacoes,
        imagensJson, imagensPaths, servicosJson,
        idExistente
      ];
      
      const [updateResult] = await connection.query(updateQuery, valores);
      
      console.log(`[OK] Relatório atualizado ID=${idExistente}`);
      console.log(`[DATA] OS=${dados.os_id}, Empresa=${dados.empresa_nome}, Imagens=${totalImagens}`);
      
      res.json({
        success: true,
        id: idExistente,
        imagensSalvas: totalImagens,
        updated: true
      });
      
    } else {
      // INSERT - Novo relatório
      console.log(`[INFO] Criando novo relatório para OS=${dados.os_id}`);
      
      const camposDB = [
        'os_id', 'data_entrada', 'empresa_id', 'empresa_nome', 'solicitante',
        'cnpj', 'email_empresa', 'telefone_empresa', 'cep', 'endereco',
        'tecnico', 'telefone_tecnico', 'email_tecnico', 'cliente_telefone',
        'equipamento', 'fabricante', 'modelo', 'numero_serie', 'observacoes',
        'imagens_json', 'imagens_paths', 'servicos_json'
      ];
      
      const valores = [
        dados.os_id, dados.data_entrada, dados.empresa_id, dados.empresa_nome,
        dados.solicitante, dados.cnpj, dados.email_empresa, dados.telefone_empresa,
        dados.cep, dados.endereco, dados.tecnico, dados.telefone_tecnico,
        dados.email_tecnico, dados.cliente_telefone, dados.equipamento,
        dados.fabricante, dados.modelo, dados.numero_serie, dados.observacoes,
        imagensJson, imagensPaths, servicosJson
      ];
      
      const placeholders = camposDB.map(() => '?').join(', ');
      const query = `INSERT INTO relatorio_entrada (${camposDB.join(', ')}) VALUES (${placeholders})`;
      
      const [insertResult] = await connection.query(query, valores);
      
      console.log(`[OK] Relatório criado com ID ${insertResult.insertId}`);
      console.log(`[DATA] OS=${dados.os_id}, Empresa=${dados.empresa_nome}, Imagens=${totalImagens}`);
      
      res.json({
        success: true,
        id: insertResult.insertId,
        imagensSalvas: totalImagens
      });
    }
    
  } catch (error) {
    console.error('[ERROR] Erro:', error.message);
    res.status(500).json({ error: error.message });
  } finally {
    if (connection) await connection.end();
  }
});

// GET /api/relatorios/entrada - Buscar relatório de entrada por OS
app.get('/api/relatorios/entrada', async (req, res) => {
  let connection;
  try {
    const { osNumero } = req.query;
    
    if (!osNumero) {
      return res.status(400).json({ error: 'osNumero não fornecido' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    // Buscar relatório de entrada pelo código da OS
    const [relatorios] = await connection.query(
      'SELECT * FROM relatorio_entrada WHERE os_id = ? ORDER BY id DESC LIMIT 1',
      [osNumero]
    );
    
    if (relatorios.length === 0) {
      console.log('[INFO] Nenhum relatório encontrado para OS:', osNumero);
      return res.json(null);
    }
    
    console.log('[INFO] Relatório encontrado para OS:', osNumero);
    res.json(relatorios);
  } catch (error) {
    console.error('[ERROR] Erro ao buscar relatório de entrada:', error.message);
    res.status(500).json({ error: 'Erro ao buscar relatório' });
  } finally {
    if (connection) await connection.end();
  }
});

// GET /api/relatorios/entrada/lista - Listar todas as OS dos relatórios de entrada
app.get('/api/relatorios/entrada/lista', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    // Buscar todas as OS únicas dos relatórios de entrada
    const [relatorios] = await connection.query(
      'SELECT id, os_id, empresa_nome FROM relatorio_entrada WHERE os_id IS NOT NULL ORDER BY id DESC'
    );
    
    console.log('[INFO] Listando OS de relatórios:', relatorios.length);
    res.json(relatorios);
  } catch (error) {
    console.error('[ERROR] Erro ao listar OS de relatórios:', error.message);
    res.status(500).json({ error: 'Erro ao listar OS' });
  } finally {
    if (connection) await connection.end();
  }
});

// POST /api/relatorio-cilindro - Criar ou atualizar relatório
app.post('/api/relatorio-cilindro', async (req, res) => {
  let connection;
  try {
    const { osId, dados, vedacoes } = req.body;
    
    console.log('\n🔄 ===== POST /api/relatorio-cilindro =====');
    console.log(`OS ID: ${osId}`);
    console.log(`Dados recebidos:`, dados);
    console.log(`Vedações recebidas:`, vedacoes);
    console.log(`Quantidade de vedações: ${vedacoes?.length || 0}`);
    
    if (vedacoes && Array.isArray(vedacoes)) {
      vedacoes.forEach((v, i) => {
        console.log(`  [${i}] vedacaoId=${v.vedacaoId}, medidas='${v.medidas}', qtd=${v.quantidade}, troca=${v.troca}, inclusao=${v.inclusao}, usoId=${v.usoId}`);
      });
    }
    
    if (!osId) {
      return res.status(400).json({ error: 'OS ID é obrigatório' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    await connection.beginTransaction();
    
    // Verificar se já existe relatório
    const [existentes] = await connection.query(
      'SELECT id FROM relatorio_cilindro WHERE os_id = ?',
      [osId]
    );
    
    let relatorioId;
    
    if (existentes.length > 0) {
      // Atualizar
      relatorioId = existentes[0].id;
      await connection.query(
        `UPDATE relatorio_cilindro SET
          haste_detalhe = ?, haste_medida = ?, haste_troca = ?,
          camisa_detalhe = ?, camisa_medida = ?, camisa_troca = ?,
          portico_detalhe = ?, portico_medida = ?, portico_troca = ?,
          observacoes_vedacoes = ?
         WHERE id = ?`,
        [
          dados.haste_detalhe || null, dados.haste_medida || null, dados.haste_troca || 'NAO',
          dados.camisa_detalhe || null, dados.camisa_medida || null, dados.camisa_troca || 'NAO',
          dados.portico_detalhe || null, dados.portico_medida || null, dados.portico_troca || 'NAO',
          dados.observacoes_vedacoes || null,
          relatorioId
        ]
      );
      
      // Deletar vedações antigas
      await connection.query('DELETE FROM relatorio_vedacoes WHERE relatorio_id = ?', [relatorioId]);
    } else {
      // Criar novo
      const [result] = await connection.query(
        `INSERT INTO relatorio_cilindro (
          os_id,
          haste_detalhe, haste_medida, haste_troca,
          camisa_detalhe, camisa_medida, camisa_troca,
          portico_detalhe, portico_medida, portico_troca,
          observacoes_vedacoes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          osId,
          dados.haste_detalhe || null, dados.haste_medida || null, dados.haste_troca || 'NAO',
          dados.camisa_detalhe || null, dados.camisa_medida || null, dados.camisa_troca || 'NAO',
          dados.portico_detalhe || null, dados.portico_medida || null, dados.portico_troca || 'NAO',
          dados.observacoes_vedacoes || null
        ]
      );
      relatorioId = result.insertId;
    }
    
    // Inserir vedações
    if (vedacoes && Array.isArray(vedacoes) && vedacoes.length > 0) {
      console.log(`📋 Processando ${vedacoes.length} vedações para inserir:`);
      
      for (const ved of vedacoes) {
        const vedacaoId = ved.vedacao_id || ved.vedacaoId || null;
        const medidas = ved.medidas || null;
        const quantidade = ved.quantidade || 1;
        const troca = ved.troca ? 1 : 0;
        const inclusao = ved.inclusao ? 1 : 0;
        const usoId = ved.uso_id || ved.usoId || null;
        
        console.log(`  ➕ Vedação: ID=${vedacaoId}, Medidas=${medidas}, Qtd=${quantidade}, Troca=${troca}, Inclusão=${inclusao}, Uso=${usoId}`);
        
        await connection.query(
          `INSERT INTO relatorio_vedacoes (
            relatorio_id, vedacao_id, medidas, quantidade, troca, inclusao, uso_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            relatorioId,
            vedacaoId,
            medidas,
            quantidade,
            troca,
            inclusao,
            usoId
          ]
        );
      }
      console.log(`✅ ${vedacoes.length} vedações inseridas com sucesso`);
    } else {
      console.log('⚠️ Nenhuma vedação para inserir');
    }
    
    await connection.commit();
    console.log(`✅ Relatório salvo para OS ${osId}: ${vedacoes?.length || 0} vedações`);
    
    res.json({ success: true, relatorioId });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('❌ Erro ao salvar relatório:', error.message);
    res.status(500).json({ error: `Erro ao salvar relatório: ${error.message}` });
  } finally {
    if (connection) await connection.end();
  }
});

// ==================== CONCLUIR ORDEM DE SERVIÇO ====================

// Endpoint: Concluir OS (marcar como inativa e atualizar todas as peças e processos para concluído)
app.put('/api/ordens-servico/:id/concluir', async (req, res) => {
  let connection;
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ 
        success: false, 
        error: 'ID da OS é obrigatório' 
      });
    }

    console.log(`✅ [PUT /api/ordens-servico/${id}/concluir] Iniciando conclusão da OS...`);
    connection = await mysql.createConnection(dbConfig);

    // Atualizar todos os processos da OS para "concluido"
    const [updateProcessos] = await connection.execute(
      `UPDATE processo 
       SET status = 'concluido', data_fim_real = NOW() 
       WHERE peca_id IN (SELECT id FROM peca WHERE os_id = ?)`,
      [id]
    );
    console.log(`  ✅ ${updateProcessos.affectedRows} processos marcados como concluídos`);

    // Atualizar todas as peças da OS para "inativa" (concluída)
    const [updatePecas] = await connection.execute(
      'UPDATE peca SET status = "inativa" WHERE os_id = ?',
      [id]
    );
    console.log(`  ✅ ${updatePecas.affectedRows} peças marcadas como inativas (concluídas)`);

    // Atualizar a OS para "inativa" (concluída) e registrar data_fim
    const [updateOS] = await connection.execute(
      'UPDATE os SET status = "inativa", data_fim = NOW() WHERE id = ?',
      [id]
    );
    console.log(`  ✅ OS marcada como inativa (concluída)`);

    if (updateOS.affectedRows === 0) {
      await connection.end();
      return res.status(404).json({ 
        success: false, 
        error: 'OS não encontrada' 
      });
    }

    await connection.end();

    console.log(`✅✅✅ [PUT] OS ${id} concluída com SUCESSO!`);
    return res.json({ 
      success: true, 
      message: 'OS concluída com sucesso! Todas as peças e processos foram atualizados.',
      atualizacoes: {
        processos: updateProcessos.affectedRows,
        pecas: updatePecas.affectedRows,
        os: updateOS.affectedRows
      }
    });
  } catch (error) {
    console.error(`❌ [PUT] Erro ao concluir OS:`, error.message);
    try {
      await connection?.end();
    } catch (_) {}
    return res.status(500).json({ 
      success: false, 
      error: `Erro ao concluir OS: ${error.message}` 
    });
  }
});

// ==================== METAS MENSAIS ====================

// Rota: Obter metas de um ano
app.get('/api/metas/:ano', async (req, res) => {
  try {
    const { ano } = req.params;
    
    const connection = await mysql.createConnection(dbConfig);
    const [metas] = await connection.query(
      'SELECT * FROM metas_mensais WHERE ano = ? ORDER BY mes ASC',
      [ano]
    );
    await connection.end();

    return res.json({ success: true, metas });
  } catch (error) {
    console.error('Erro ao obter metas:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Rota: Atualizar meta mensal
app.put('/api/metas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { percentual_estimado, percentual_atual } = req.body;

    if (percentual_estimado === undefined || percentual_atual === undefined) {
      return res.status(400).json({ 
        success: false, 
        error: 'Percentuais estimado e atual são obrigatórios' 
      });
    }

    const connection = await mysql.createConnection(dbConfig);
    const [result] = await connection.query(
      'UPDATE metas_mensais SET percentual_estimado = ?, percentual_atual = ? WHERE id = ?',
      [percentual_estimado, percentual_atual, id]
    );
    await connection.end();

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Meta não encontrada' });
    }

    console.log(`✅ Meta #${id} atualizada: Estimado ${percentual_estimado}% | Atual ${percentual_atual}%`);
    return res.json({ success: true, message: 'Meta atualizada com sucesso' });
  } catch (error) {
    console.error('Erro ao atualizar meta:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== APIs POP (Ponto de Operação) ====================
// Containers (POPs)
app.get('/api/pop/containers', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.query(
      'SELECT id, codigo, nome, descricao_tarefa, status, criado_em, atualizado_em FROM pop_container ORDER BY atualizado_em DESC, id DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error('❌ Erro ao buscar POPs:', error.message);
    res.status(500).json({ error: 'Erro ao buscar POPs' });
  } finally {
    if (connection) await connection.end();
  }
});

app.post('/api/pop/containers', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { codigo, nome, descricao_tarefa, status = 'pendente' } = req.body;
    if (!nome) return res.status(400).json({ error: 'Nome da POP é obrigatório' });

    let codigoFinal = codigo;
    if (!codigoFinal) {
      const [maxRows] = await connection.query('SELECT MAX(codigo) AS maxCodigo FROM pop_container');
      const maxCodigo = maxRows?.[0]?.maxCodigo || 0;
      codigoFinal = maxCodigo + 1;
    }

    const [result] = await connection.query(
      'INSERT INTO pop_container (codigo, nome, descricao_tarefa, status) VALUES (?, ?, ?, ?)',
      [codigoFinal, nome, descricao_tarefa || null, status]
    );
    res.json({ id: result.insertId, codigo: codigoFinal });
  } catch (error) {
    console.error('❌ Erro ao criar container:', error.message);
    const isDuplicate = error.message.includes('Duplicate') || error.code === 'ER_DUP_ENTRY';
    res.status(500).json({ error: isDuplicate ? 'Código de POP já existe!' : 'Erro ao criar POP' });
  } finally {
    if (connection) await connection.end();
  }
});

// PUT container
app.put('/api/pop/containers', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { id, nome, descricao_tarefa, status } = req.body;
    if (!id) return res.status(400).json({ error: 'ID da POP é obrigatório' });
    await connection.query(
      'UPDATE pop_container SET nome = ?, descricao_tarefa = ?, status = ? WHERE id = ?',
      [nome, descricao_tarefa || null, status || 'pendente', id]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Erro ao atualizar container:', error.message);
    res.status(500).json({ error: 'Erro ao atualizar POP' });
  } finally {
    if (connection) await connection.end();
  }
});

// Peças (parts) dentro da POP
app.get('/api/pop/pecas', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { osId, popId } = req.query;
    let query = `SELECT id, pop_id, os_id, nome, descricao, dados_json, status, criado_em, atualizado_em FROM pop_peca`;
    const params = [];
    const where = [];
    if (osId) { where.push('os_id = ?'); params.push(osId); }
    if (popId) { where.push('pop_id = ?'); params.push(popId); }
    if (where.length) query += ' WHERE ' + where.join(' AND ');
    query += ' ORDER BY atualizado_em DESC, id DESC';
    const [rows] = await connection.query(query, params);
    const parsed = rows.map((row) => {
      try {
        // MySQL JSON fields can already arrive as objects; avoid double parsing.
        if (!row.dados_json) return { ...row, dados_json: {} };
        if (typeof row.dados_json === 'object') return { ...row, dados_json: row.dados_json };
        return { ...row, dados_json: JSON.parse(row.dados_json) };
      } catch (err) {
        console.error('⚠️ Erro ao parsear dados_json da peça', row.id, err.message);
        return { ...row, dados_json: {} };
      }
    });
    console.log('📋 Peças retornadas:', parsed.length);
    res.json(parsed);
  } catch (error) {
    console.error('❌ Erro ao buscar peças:', error.message);
    res.status(500).json({ error: 'Erro ao buscar peças' });
  } finally {
    if (connection) await connection.end();
  }
});

// POST nova peça
app.post('/api/pop/pecas', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { pop_id, os_id, nome, descricao, dados_json, status = 'pendente' } = req.body;
    console.log('📥 POST /api/pop/pecas recebido:', { pop_id, os_id, nome, temDescricao: !!descricao, temDadosJson: !!dados_json, status });
    if (!nome) return res.status(400).json({ error: 'Nome da peça é obrigatório' });
    if (!pop_id) return res.status(400).json({ error: 'POP ID é obrigatório para criar peça' });
    
    // Gerar numero_pop único GLOBALMENTE (não por POP, pois a constraint é UNIQUE global)
    const [maxRows] = await connection.query('SELECT MAX(numero_pop) AS maxNumero FROM pop_peca');
    const proximoNumero = (maxRows[0]?.maxNumero || 0) + 1;
    
    const dados_json_str = typeof dados_json === 'string' ? dados_json : JSON.stringify(dados_json || {});
    const [result] = await connection.query(
      'INSERT INTO pop_peca (pop_id, os_id, nome, descricao, dados_json, status, numero_pop) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [pop_id, os_id || null, nome, descricao || null, dados_json_str, status, proximoNumero]
    );
    console.log(`✅ Peça criada no POP ${pop_id}: ID ${result.insertId}, numero_pop ${proximoNumero}`);
    res.json({ id: result.insertId, pop_id, numero_pop: proximoNumero, message: 'Peça criada com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao criar peça:', error.message);
    res.status(500).json({ error: `Erro ao criar peça: ${error.message}` });
  } finally {
    if (connection) await connection.end();
  }
});

// PUT atualizar peça
app.put('/api/pop/pecas', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { id, nome, descricao, dados_json, status } = req.body;
    if (!id) return res.status(400).json({ error: 'ID da peça é obrigatório' });
    const dados_json_str = dados_json ? (typeof dados_json === 'string' ? dados_json : JSON.stringify(dados_json)) : null;
    await connection.query(
      'UPDATE pop_peca SET nome = ?, descricao = ?, dados_json = ?, status = ? WHERE id = ?',
      [nome, descricao || null, dados_json_str, status || 'pendente', id]
    );
    res.json({ message: 'Peça atualizada com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao atualizar peça:', error.message);
    res.status(500).json({ error: 'Erro ao atualizar peça' });
  } finally {
    if (connection) await connection.end();
  }
});

// DELETE peça
app.delete('/api/pop/pecas', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'ID da peça é obrigatório' });

    // Buscar fotos para remover arquivos
    const [fotos] = await connection.query('SELECT url FROM pop_foto WHERE peca_id = ?', [id]);
    for (const foto of fotos) {
      if (foto.url) {
        const filePath = path.join(__dirname, 'CHAT_IMG', foto.url.replace('/CHAT_IMG/', ''));
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
            console.log(`🗑️ Arquivo foto removido: ${filePath}`);
          } catch (err) {
            console.error(`⚠️ Falha ao remover arquivo ${filePath}:`, err.message);
          }
        }
      }
    }

    // Remover dependências
    await connection.query('DELETE FROM pop_foto WHERE peca_id = ?', [id]);
    await connection.query('DELETE FROM pop_processo WHERE peca_id = ?', [id]);

    const [result] = await connection.query('DELETE FROM pop_peca WHERE id = ?', [id]);
    console.log(`✅ Peça ${id} deletada (mais fotos e processos associados)`);
    res.json({ message: 'Peça deletada com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao deletar peça:', error.message);
    res.status(500).json({ error: 'Erro ao deletar peça' });
  } finally {
    if (connection) await connection.end();
  }
});

// GET processos de uma peça
app.get('/api/pop/processos', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { pecaId } = req.query;
    if (!pecaId) return res.status(400).json({ error: 'pecaId é obrigatório' });
    
    const [rows] = await connection.query(
      'SELECT id, peca_id, nome, descricao, status, observacao, criado_em FROM pop_processo WHERE peca_id = ? ORDER BY id ASC',
      [pecaId]
    );
    console.log(`🔧 Processos da peça ${pecaId}: ${rows.length} encontrados`);
    res.json(rows);
  } catch (error) {
    console.error('❌ Erro ao buscar processos:', error.message);
    res.status(500).json({ error: 'Erro ao buscar processos' });
  } finally {
    if (connection) await connection.end();
  }
});

// POST novo processo
app.post('/api/pop/processos', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { pecaId, nome, descricao, status = 'nao_iniciado', observacao } = req.body;
    if (!pecaId || !nome) return res.status(400).json({ error: 'pecaId e nome são obrigatórios' });
    
    const [result] = await connection.query(
      'INSERT INTO pop_processo (peca_id, nome, descricao, status, observacao) VALUES (?, ?, ?, ?, ?)',
      [pecaId, nome, descricao || null, status, observacao || null]
    );
    console.log(`✅ Processo criado: ID ${result.insertId}`);
    res.json({ id: result.insertId, message: 'Processo criado com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao criar processo:', error.message);
    res.status(500).json({ error: 'Erro ao criar processo' });
  } finally {
    if (connection) await connection.end();
  }
});

// PUT atualizar processo
app.put('/api/pop/processos', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { id, nome, descricao, status, observacao } = req.body;
    if (!id) return res.status(400).json({ error: 'ID do processo é obrigatório' });
    
    const [result] = await connection.query(
      'UPDATE pop_processo SET nome = ?, descricao = ?, status = ?, observacao = ? WHERE id = ?',
      [nome, descricao || null, status || 'nao_iniciado', observacao || null, id]
    );
    console.log(`✅ Processo ${id} atualizado`);
    res.json({ message: 'Processo atualizado com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao atualizar processo:', error.message);
    res.status(500).json({ error: 'Erro ao atualizar processo' });
  } finally {
    if (connection) await connection.end();
  }
});

// DELETE processo
app.delete('/api/pop/processos', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'ID do processo é obrigatório' });
    
    const [result] = await connection.query('DELETE FROM pop_processo WHERE id = ?', [id]);
    console.log(`✅ Processo ${id} deletado`);
    res.json({ message: 'Processo deletado com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao deletar processo:', error.message);
    res.status(500).json({ error: 'Erro ao deletar processo' });
  } finally {
    if (connection) await connection.end();
  }
});

// GET fotos de uma peça
app.get('/api/pop/fotos', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { pecaId } = req.query;
    if (!pecaId) return res.status(400).json({ error: 'pecaId é obrigatório' });
    
    const [rows] = await connection.query(
      'SELECT id, peca_id, descricao, url, criado_em FROM pop_foto WHERE peca_id = ? ORDER BY id DESC',
      [pecaId]
    );
    console.log(`📸 Fotos da peça ${pecaId}: ${rows.length} encontradas`);
    res.json(rows);
  } catch (error) {
    console.error('❌ Erro ao buscar fotos:', error.message);
    res.status(500).json({ error: 'Erro ao buscar fotos' });
  } finally {
    if (connection) await connection.end();
  }
});

// POST upload de foto
app.post('/api/pop/fotos', upload.single('arquivo'), async (req, res) => {
  let connection;
  try {
    const { pecaId, descricao } = req.body;
    if (!pecaId || !descricao) return res.status(400).json({ error: 'pecaId e descricao são obrigatórios' });
    if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    
    // Criar diretório se não existir
    const popImagesDir = path.join(__dirname, 'CHAT_IMG', 'POP');
    if (!fs.existsSync(popImagesDir)) {
      fs.mkdirSync(popImagesDir, { recursive: true });
    }
    
    // Gerar nome único para o arquivo
    const timestamp = Date.now();
    const ext = path.extname(req.file.originalname);
    const fileName = `peca_${pecaId}_${timestamp}${ext}`;
    const filePath = path.join(popImagesDir, fileName);
    
    // Salvar arquivo no disco
    fs.writeFileSync(filePath, req.file.buffer);
    const urlRelativa = `/CHAT_IMG/POP/${fileName}`;
    
    // Salvar no banco de dados
    connection = await mysql.createConnection(dbConfig);
    const [result] = await connection.query(
      'INSERT INTO pop_foto (peca_id, descricao, url) VALUES (?, ?, ?)',
      [pecaId, descricao, urlRelativa]
    );
    
    console.log(`✅ Foto enviada: ${fileName}`);
    res.json({ 
      id: result.insertId, 
      url: urlRelativa, 
      message: 'Foto enviada com sucesso' 
    });
  } catch (error) {
    console.error('❌ Erro ao fazer upload de foto:', error.message);
    res.status(500).json({ error: 'Erro ao fazer upload de foto' });
  } finally {
    if (connection) await connection.end();
  }
});

// DELETE foto
app.delete('/api/pop/fotos', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'ID da foto é obrigatório' });
    
    // Buscar foto para deletar arquivo
    const [rows] = await connection.query('SELECT url FROM pop_foto WHERE id = ?', [id]);
    if (rows.length > 0 && rows[0].url) {
      const filePath = path.join(__dirname, 'CHAT_IMG', rows[0].url.replace('/CHAT_IMG/', ''));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`✅ Arquivo deletado: ${filePath}`);
      }
    }
    
    const [result] = await connection.query('DELETE FROM pop_foto WHERE id = ?', [id]);
    console.log(`✅ Foto ${id} deletada do banco`);
    res.json({ message: 'Foto deletada com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao deletar foto:', error.message);
    res.status(500).json({ error: 'Erro ao deletar foto' });
  } finally {
    if (connection) await connection.end();
  }
});

// ==================== FOTOS CAMPO (Associação foto → campo dinâmico) ====================

// GET /api/pop/fotos/campo - Recuperar fotos associadas a um campo dinâmico
app.get('/api/pop/fotos/campo', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { pecaId, campoNome } = req.query;

    if (!pecaId || !campoNome) {
      return res.status(400).json({ error: 'pecaId e campoNome são obrigatórios' });
    }

    const rows = await connection.execute(
      `SELECT pfc.id, pfc.status_campo, pf.url, pf.descricao
       FROM pop_foto_campo pfc
       JOIN pop_foto pf ON pfc.foto_id = pf.id
       WHERE pfc.peca_id = ? AND pfc.campo_nome = ?
       ORDER BY pfc.status_campo ASC, pfc.criado_em DESC`,
      [pecaId, campoNome]
    );

    res.json(rows[0] || []);
  } catch (err) {
    console.error('Erro ao recuperar fotos do campo:', err);
    res.status(500).json({ error: 'Erro ao recuperar fotos' });
  } finally {
    if (connection) await connection.end();
  }
});

// DELETE /api/pop/fotos/campo - Remover associação foto-campo
app.delete('/api/pop/fotos/campo', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { fotoCampoId } = req.query;

    if (!fotoCampoId) {
      return res.status(400).json({ error: 'fotoCampoId é obrigatório' });
    }

    await connection.execute(
      'DELETE FROM pop_foto_campo WHERE id = ?',
      [fotoCampoId]
    );

    res.json({ message: 'Associação deletada com sucesso' });
  } catch (err) {
    console.error('Erro ao deletar associação:', err);
    res.status(500).json({ error: 'Erro ao deletar associação' });
  } finally {
    if (connection) await connection.end();
  }
});

// ==================== FIM APIs POP ====================
// ==================== FOTOS CAMPO (Associação foto → campo dinâmico) ====================
// POST /api/pop/fotos/campo - Associar foto a um campo dinâmico com status
app.post('/api/pop/fotos/campo', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { fotoId, pecaId, campoNome, statusCampo } = req.body;

    console.log('📤 POST /api/pop/fotos/campo recebido');
    console.log('   fotoId:', fotoId);
    console.log('   pecaId:', pecaId);
    console.log('   campoNome:', campoNome);
    console.log('   statusCampo:', statusCampo);

    if (!fotoId || !pecaId || !campoNome || !statusCampo) {
      console.error('❌ Parâmetros obrigatórios faltando');
      return res.status(400).json({ 
        error: 'Parâmetros obrigatórios faltando',
        recebido: { fotoId, pecaId, campoNome, statusCampo }
      });
    }

    // Verificar se a foto existe
    const [fotoExists] = await connection.execute(
      'SELECT id FROM pop_foto WHERE id = ?',
      [fotoId]
    );

    if (!fotoExists || fotoExists.length === 0) {
      console.error('❌ Foto não encontrada:', fotoId);
      return res.status(400).json({ error: `Foto com ID ${fotoId} não existe` });
    }

    console.log('✅ Foto encontrada, inserindo associação...');

    const result = await connection.execute(
      'INSERT INTO pop_foto_campo (foto_id, peca_id, campo_nome, status_campo) VALUES (?, ?, ?, ?)',
      [fotoId, pecaId, campoNome, statusCampo]
    );

    const associacaoId = result[0].insertId;
    console.log(`✅ Associação criada com sucesso! ID: ${associacaoId}`);
    console.log(`   Foto ${fotoId} → Campo "${campoNome}" (Status: ${statusCampo})`);

    res.json({ 
      id: associacaoId, 
      message: 'Foto associada com sucesso',
      dados: { fotoId, pecaId, campoNome, statusCampo }
    });
  } catch (err) {
    console.error('❌ Erro ao associar foto:', err.message);
    console.error(err.stack);
    res.status(500).json({ error: `Erro ao associar foto: ${err.message}` });
  } finally {
    if (connection) await connection.end();
  }
});

// GET /api/pop/fotos/campo - Recuperar fotos associadas a um campo dinâmico
app.get('/api/pop/fotos/campo', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { pecaId, campoNome } = req.query;

    if (!pecaId || !campoNome) {
      return res.status(400).json({ error: 'pecaId e campoNome são obrigatórios' });
    }

    const rows = await connection.execute(
      `SELECT pfc.id, pfc.status_campo, pf.url, pf.descricao
       FROM pop_foto_campo pfc
       JOIN pop_foto pf ON pfc.foto_id = pf.id
       WHERE pfc.peca_id = ? AND pfc.campo_nome = ?
       ORDER BY pfc.status_campo ASC, pfc.criado_em DESC`,
      [pecaId, campoNome]
    );

    res.json(rows[0] || []);
  } catch (err) {
    console.error('Erro ao recuperar fotos do campo:', err);
    res.status(500).json({ error: 'Erro ao recuperar fotos' });
  } finally {
    if (connection) await connection.end();
  }
});

// DELETE /api/pop/fotos/campo - Remover associação foto-campo
app.delete('/api/pop/fotos/campo', async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    const { fotoCampoId } = req.query;

    if (!fotoCampoId) {
      return res.status(400).json({ error: 'fotoCampoId é obrigatório' });
    }

    await connection.execute(
      'DELETE FROM pop_foto_campo WHERE id = ?',
      [fotoCampoId]
    );

    res.json({ message: 'Associação deletada com sucesso' });
  } catch (err) {
    console.error('Erro ao deletar associação:', err);
    res.status(500).json({ error: 'Erro ao deletar associação' });
  } finally {
    if (connection) await connection.end();
  }
});

// ==================== EXPORTAÇÃO DE PDF POP ====================

// ==================== EXPORTAÇÃO DE RELATÓRIO TÉCNICO ====================
app.post('/api/relatorios/exportar', async (req, res) => {
  try {
    const { dados } = req.body || {};

    if (!dados) {
      return res.status(400).json({ error: 'Dados não fornecidos para exportação' });
    }

    // Garantir que vedações existe como array
    if (!Array.isArray(dados.vedacoes)) {
      dados.vedacoes = [];
    }

    console.log('📥 Recebido pedido de exportação de relatório técnico');
    console.log('   OS:', dados.osNumero || 'N/D');
    console.log('   Empresa:', dados.empresa || 'N/D');
    console.log('   Vedações recebidas:', dados.vedacoes.length);
    if (dados.vedacoes.length > 0) {
      console.log('   Exemplo vedação[0]:', {
        vedacaoId: dados.vedacoes[0]?.vedacaoId,
        vedacaoNome: dados.vedacoes[0]?.vedacaoNome || dados.vedacoes[0]?.nome,
        medidas: dados.vedacoes[0]?.medidas,
        quantidade: dados.vedacoes[0]?.quantidade,
      });
    }

    const pdfBuffer = await gerarPDFRelatorio(dados);

    if (!pdfBuffer || pdfBuffer.length === 0) {
      return res.status(500).json({ error: 'Falha ao gerar PDF (buffer vazio)' });
    }

    const dataStr = (dados.data || new Date().toISOString().slice(0, 10)).replace(/\//g, '-');
    const empresaSlug = (dados.empresa || 'CLIENTE').replace(/[^a-zA-Z0-9-_ ]/g, '_');
    const osSlug = (dados.osNumero || 'OS').replace(/[^a-zA-Z0-9-_ ]/g, '_');
    const fileName = `Relatorio_${osSlug}_${empresaSlug}_${dataStr}.pdf`;

    const { fullPath: sistemaPath, fileName: sistemaFileName } = getUniquePath(SISTEMA_DIR, fileName);
    fs.writeFileSync(sistemaPath, pdfBuffer);
    console.log('💾 PDF salvo em SISTEMA:', sistemaPath);

    // Salvar cópia na rede (best-effort)
    saveToRede(sistemaFileName, pdfBuffer);

    return res.json({
      success: true,
      sistemaPath,
      sistemaFileName,
    });
  } catch (error) {
    console.error('❌ Erro ao exportar relatório técnico:', error.message);
    return res.status(500).json({ error: 'Erro ao exportar PDF', details: error.message });
  }
});

// ==================== EXPORTAÇÃO DE RELATÓRIO DE FOTOS (ENTRADA) ====================
// Salva PDF em C:\Users\ENGENHARIA\Documents\SISTEMA\RelatórioDeFotos
app.post('/api/relatorios-entrada/exportar-fotos', async (req, res) => {
  try {
    const { empresa, data, tecnico, servicos } = req.body || {};
    const destinoDir = 'C:/Users/ENGENHARIA/Documents/SISTEMA/RelatórioDeFotos';
    if (!fs.existsSync(destinoDir)) fs.mkdirSync(destinoDir, { recursive: true });

    const agora = new Date();
    const dataStr = agora.toISOString().slice(0, 10);
    const horaStr = agora.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileName = `Relatorio_Fotos_${dataStr}_${horaStr}.pdf`;
    const fullPath = path.join(destinoDir, fileName);

    // Monta PDF simples com pdf-lib já importado no topo
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]);
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let y = 800;
    const addText = (text, size = 12, bold = false) => {
      page.drawText(text || '', {
        x: 50,
        y,
        size,
        font: bold ? helveticaBold : helvetica,
        color: rgb(0, 0, 0),
      });
      y -= size + 6;
    };

    addText('Relatório de Fotos', 18, true);
    addText(`Empresa: ${empresa || 'N/D'}`, 12);
    addText(`Técnico: ${tecnico || 'N/D'}`, 12);
    addText(`Data: ${data || dataStr}`, 12);
    addText('');
    addText('Serviços / Observações:', 14, true);

    const lista = Array.isArray(servicos) ? servicos : [];
    if (lista.length === 0) {
      addText('- Nenhum serviço informado');
    } else {
      lista.forEach((s, idx) => {
        addText(`${idx + 1}. ${s.nome || 'Serviço'} - ${s.observacoes || s.observacoesGeral || ''}`);
      });
    }

    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync(fullPath, pdfBytes);

    console.log('✅ PDF de fotos salvo em', fullPath);
    return res.json({ path: fullPath, fileName });
  } catch (error) {
    console.error('Erro ao exportar relatório de fotos:', error.message);
    return res.status(500).json({ error: error.message || 'Erro ao exportar PDF' });
  }
});

// ==================== EXPORTAÇÃO DE PDF POP ====================

// Rota: Exportar POP como PDF e enviar para download
app.post('/api/pop/exportar-pdf', async (req, res) => {
  try {
    console.log('📥 Requisição recebida em /api/pop/exportar-pdf');
    console.log('📦 Body da requisição:', JSON.stringify(req.body, null, 2));

    const { dados } = req.body;

    console.log('📋 Dados extraído:', dados);
    console.log('📋 Tipo de dados:', typeof dados);
    console.log('📋 Dados é null?', dados === null);
    console.log('📋 Dados é undefined?', dados === undefined);

    if (!dados) {
      console.error('❌ Dados do POP não fornecidos - dados é falsy');
      return res.status(400).json({ 
        error: 'Dados do POP são obrigatórios',
        recebido: req.body
      });
    }

    console.log('✅ Dados válido, prosseguindo...');
    console.log('📥 Gerando PDF do POP...');
    console.log('📋 Dados recebidos:', JSON.stringify(dados, null, 2));

    if (!dados.pecas || dados.pecas.length === 0) {
      console.error('❌ Nenhuma peça no POP');
      return res.status(400).json({ error: 'POP sem peças não pode ser exportado' });
    }

    // Buscar imagens associadas a cada campo dinâmico
    console.log('📸 Buscando imagens associadas...');
    for (const peca of dados.pecas) {
      const dadosJson = typeof peca.dados_json === 'string' ? JSON.parse(peca.dados_json) : peca.dados_json;
      const camposDinamicos = Object.keys(dadosJson).filter((k) => !k.endsWith('_status'));

      peca.imagens_campos = {};

      for (const campo of camposDinamicos) {
        try {
          const [rows] = await mysql.createConnection(dbConfig).then(conn => {
            const promise = conn.execute(
              `SELECT pfc.id, pfc.status_campo, pf.url, pf.descricao
               FROM pop_foto_campo pfc
               JOIN pop_foto pf ON pfc.foto_id = pf.id
               WHERE pfc.peca_id = ? AND pfc.campo_nome = ?
               ORDER BY pfc.criado_em DESC`,
              [peca.id, campo]
            );
            conn.end();
            return promise;
          });
          
          if (rows && rows.length > 0) {
            // Converter imagens para base64 com resolução robusta de caminho
            const imagensComBase64 = rows.map((img) => {
              try {
                const candidatos = [];

                // URL absoluta já vem pronta
                if (path.isAbsolute(img.url)) {
                  candidatos.push(img.url);
                }

                // URL relativa iniciando com /
                if (img.url?.startsWith('/')) {
                  candidatos.push(path.join(__dirname, img.url.replace(/^\//, '')));
                }

                // URL relativa sem barra inicial
                if (!path.isAbsolute(img.url)) {
                  candidatos.push(path.join(__dirname, img.url));
                }

                // Tentativa extra: usar apenas o basename na pasta padrão de upload
                candidatos.push(path.join(__dirname, 'CHAT_IMG', 'POP', path.basename(img.url)));

                let caminhoValido = candidatos.find((c) => fs.existsSync(c));

                if (!caminhoValido) {
                  console.warn(`   ⚠️ Arquivo não encontrado para URL '${img.url}'. Tentativas: ${candidatos.join(' | ')}`);
                  return img;
                }

                console.log(`   🔍 Lendo imagem: ${caminhoValido}`);
                const imageData = fs.readFileSync(caminhoValido);
                const base64 = imageData.toString('base64');
                const ext = path.extname(caminhoValido).toLowerCase();
                const mimeType = ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/webp';
                console.log(`   ✅ Imagem convertida (${ext || 'sem-ext'}): ${imageData.length} bytes`);
                return {
                  ...img,
                  base64: `data:${mimeType};base64,${base64}`,
                  original_url: img.url,
                  caminho_usado: caminhoValido
                };
              } catch (err) {
                console.warn(`   ⚠️ Erro ao converter imagem para base64:`, err.message);
                return img;
              }
            });

            peca.imagens_campos[campo] = imagensComBase64;
            console.log(`   ✅ Campo "${campo}": ${imagensComBase64.length} imagem(ns) convertidas`);
          }
        } catch (err) {
          console.warn(`   ⚠️ Erro ao buscar imagens para campo "${campo}":`, err.message);
        }
      }
    }

    const pdfBuffer = await gerarPDFPop(dados);
    
    if (!pdfBuffer) {
      console.error('❌ PDF buffer vazio');
      return res.status(500).json({ error: 'Erro ao gerar PDF: buffer vazio' });
    }

    const agora = new Date();
    const dataStr = agora.toISOString().slice(0, 10);
    const horaStr = agora.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileName = `POP_${dados.pop_codigo || 'DRAFT'}_${dataStr}_${horaStr}.pdf`;

    // Salvar no diretório específico: C:\Users\ENGENHARIA\Documents\SISTEMA\POP
    try {
      const popDir = 'C:\\Users\\ENGENHARIA\\Documents\\SISTEMA\\POP';
      if (!fs.existsSync(popDir)) {
        fs.mkdirSync(popDir, { recursive: true });
        console.log('📁 Diretório criado:', popDir);
      }
      const { fullPath: popPath, fileName: popName } = getUniquePath(popDir, fileName);
      fs.writeFileSync(popPath, pdfBuffer);
      console.log('✅ PDF salvo com sucesso em:', popPath);
      
      // Retornar confirmação de sucesso
      res.setHeader('Content-Type', 'application/json');
      return res.json({ 
        sucesso: true, 
        mensagem: 'PDF gerado e salvo com sucesso',
        arquivo: popName,
        caminho: popPath,
        pop_nome: dados.pop_nome,
        pop_codigo: dados.pop_codigo,
        data_criacao: dataStr,
        hora_criacao: horaStr
      });
    } catch (err) {
      console.error('❌ Erro ao salvar PDF:', err.message);
      return res.status(500).json({ error: `Erro ao salvar PDF: ${err.message}` });
    }
  } catch (error) {
    console.error('❌ Erro ao gerar PDF do POP:', error.message);
    console.error(error.stack);
    return res.status(500).json({ error: `Erro ao gerar PDF: ${error.message}` });
  }
});

// ==================== FIM APIs POP ====================

// ==================== INÍCIO APIs ORÇAMENTOS ====================

// GET - Listar todos os orçamentos
app.get('/api/orcamentos', async (req, res) => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    const [orcamentos] = await connection.query('SELECT * FROM orcamentos ORDER BY data_criacao DESC');
    await connection.end();
    console.log('📋 Retornando', orcamentos.length, 'orçamentos');
    console.log('📊 Detalhes dos orçamentos:', orcamentos.map((o) => ({ 
      id: o.id, 
      numero: o.numero, 
      status: o.status,
      cliente: o.cliente,
      valor: o.valor,
      data_enviar: o.data_enviar
    })));
    res.json(orcamentos);
  } catch (error) {
    console.error('❌ Erro ao listar orçamentos:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET - Listar empresas para autocomplete
app.get('/api/empresas-list', async (req, res) => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    const [empresas] = await connection.query('SELECT id, nome FROM empresas LIMIT 50');
    await connection.end();
    res.json(empresas);
  } catch (error) {
    console.error('❌ Erro ao buscar empresas:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET - Listar empresas para autocomplete
app.get('/api/empresas-autocomplete', async (req, res) => {
  try {
    const { busca } = req.query;
    console.log('📥 GET /api/empresas-autocomplete', { busca });
    const connection = await mysql.createConnection(dbConfig);
    
    let query = 'SELECT id, nome FROM empresas WHERE 1=1';
    const params = [];
    
    if (busca) {
      query += ' AND nome LIKE ?';
      params.push(`%${busca}%`);
    }
    
    query += ' ORDER BY nome ASC LIMIT 20';
    console.log('🔍 Query:', query, 'Params:', params);
    const [empresas] = await connection.query(query, params);
    console.log('✅ Empresas retornadas:', empresas.length, empresas);
    await connection.end();
    
    res.json(empresas);
  } catch (error) {
    console.error('❌ Erro ao buscar empresas:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET - Buscar OS por status (para autocomplete no RelatorioIMG)
app.get('/api/os-autocomplete', async (req, res) => {
  try {
    const { busca } = req.query;
    console.log('📥 GET /api/os-autocomplete', { busca });
    const connection = await mysql.createConnection(dbConfig);
    
    // Buscar todas as OS dos orçamentos (sem filtro rígido de status)
    // Apenas exclui status específicos se necessário
    let query = `
      SELECT id, numero, os_codigo, os_nome, cliente, status, data_criacao
      FROM orcamentos 
      WHERE 1=1
    `;
    const params = [];
    
    if (busca) {
      query += ' AND (numero LIKE ? OR os_codigo LIKE ? OR os_nome LIKE ? OR cliente LIKE ?)';
      const searchTerm = `%${busca}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }
    
    query += ' ORDER BY data_criacao DESC LIMIT 30';
    console.log('🔍 Query:', query, 'Params:', params);
    const [orcamentos] = await connection.query(query, params);
    console.log('✅ OS retornadas:', orcamentos.length, orcamentos);
    await connection.end();
    
    res.json(orcamentos);
  } catch (error) {
    console.error('❌ Erro ao buscar OS:', error);
    res.status(500).json({ error: error.message });
  }
});


// GET - Obter um orçamento específico
app.get('/api/orcamentos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await mysql.createConnection(dbConfig);
    const [orcamentos] = await connection.query(
      'SELECT * FROM orcamentos WHERE id = ?',
      [id]
    );
    await connection.end();

    if (orcamentos.length === 0) {
      return res.status(404).json({ error: 'Orçamento não encontrado' });
    }

    res.json(orcamentos[0]);
  } catch (error) {
    console.error('❌ Erro ao obter orçamento:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST - Criar novo orçamento
app.post('/api/orcamentos', async (req, res) => {
  try {
    const { numero, cliente, descricao, valor, status, percentual, os_codigo, os_nome } = req.body;

    console.log('📤 POST /api/orcamentos recebido:', { numero, cliente, descricao, valor, status, percentual, os_codigo, os_nome });

    // Validações
    if (!cliente || !descricao || !valor) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando: cliente, descricao, valor' });
    }
    
    if (!os_codigo || !os_nome) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando: os_codigo, os_nome' });
    }

    const connection = await mysql.createConnection(dbConfig);
    
    // Nome do orçamento é gerado automaticamente no frontend a partir de os_codigo + os_nome
    const numeroFinal = numero || `OS ${os_codigo} - ${os_nome}`;
    // Status padrão é 'rascunho' (Orçamento a Enviar)
    const finalStatus = status || 'rascunho';
    
    // Calcular data_enviar (1 semana após hoje)
    const dataEnviar = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    console.log('💾 Salvando orçamento com status:', finalStatus, 'e data_enviar:', dataEnviar);
    
    const [result] = await connection.query(
      `INSERT INTO orcamentos 
       (numero, cliente, descricao, valor, status, data_prevista_entrega, percentual, data_enviar, data_fechamento, os_codigo, os_nome) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [numeroFinal, cliente, descricao, valor, finalStatus, null, parseFloat(percentual) || 0.00, dataEnviar, null, os_codigo || null, os_nome || null]
    );

    await connection.end();
    
    console.log('✅ Orçamento criado com sucesso - ID:', result.insertId);
    
    res.status(201).json({
      id: result.insertId,
      numero: numeroFinal,
      cliente,
      descricao,
      valor,
      status: finalStatus,
      data_prevista_entrega: null,
      percentual: parseFloat(percentual) || 0.00,
      data_enviar: dataEnviar,
      data_fechamento: null,
      os_codigo: os_codigo || null,
      os_nome: os_nome || null,
    });
  } catch (error) {
    console.error('❌ Erro ao criar orçamento:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT - Atualizar orçamento
app.put('/api/orcamentos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { numero, cliente, descricao, valor, status, data_prevista_entrega, percentual, data_enviar, data_fechamento, usuario_nome, os_codigo, os_nome } = req.body;

    const connection = await mysql.createConnection(dbConfig);

    // Verificar se existe
    const [existing] = await connection.query(
      'SELECT numero, cliente, descricao, valor, percentual, status, data_prevista_entrega, data_enviar, data_fechamento, os_codigo, os_nome FROM orcamentos WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      await connection.end();
      return res.status(404).json({ error: 'Orçamento não encontrado' });
    }

    const oldRow = existing[0];
    const oldStatus = oldRow.status;
    const oldDataEnviar = oldRow.data_enviar;
    let updateDataEnviar = data_enviar || oldDataEnviar;
    let updateDataFechamento = data_fechamento;

    // Se mudou para 'enviado' e não tem data_enviar, calcular
    if (status === 'enviado' && !updateDataEnviar) {
      updateDataEnviar = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    }

    const newNumero = numero ?? oldRow.numero;
    const newCliente = cliente ?? oldRow.cliente;
    const newDescricao = descricao ?? oldRow.descricao;
    const newValor = valor ?? oldRow.valor;
    const newPercentual = percentual ?? oldRow.percentual;
    const newStatus = status ?? oldRow.status;
    const newDataPrevista = data_prevista_entrega ?? (oldRow.data_prevista_entrega ? oldRow.data_prevista_entrega.toISOString().split('T')[0] : null);
    const newOsCodigo = os_codigo !== undefined ? os_codigo : oldRow.os_codigo;
    const newOsNome = os_nome !== undefined ? os_nome : oldRow.os_nome;

    await connection.query(
      `UPDATE orcamentos 
       SET numero = ?, cliente = ?, descricao = ?, valor = ?, status = ?, data_prevista_entrega = ?, percentual = ?, data_enviar = ?, data_fechamento = ?, os_codigo = ?, os_nome = ?
       WHERE id = ?`,
      [newNumero, newCliente, newDescricao, newValor, newStatus, newDataPrevista || null, parseFloat(newPercentual) || 0.00, updateDataEnviar, updateDataFechamento, newOsCodigo, newOsNome, id]
    );

    // REGISTRAR LOG de alterações
    const nomeUsuario = usuario_nome || 'Sistema';
    const changes = [];
    if (oldRow.status !== newStatus) changes.push(`status: ${oldRow.status} → ${newStatus}`);
    if (oldRow.numero !== newNumero) changes.push(`numero: ${oldRow.numero} → ${newNumero}`);
    if (oldRow.cliente !== newCliente) changes.push(`cliente: ${oldRow.cliente} → ${newCliente}`);
    if (oldRow.descricao !== newDescricao) changes.push(`descricao: ${oldRow.descricao} → ${newDescricao}`);
    if (Number(oldRow.valor) !== Number(newValor)) changes.push(`valor: ${oldRow.valor} → ${newValor}`);
    if (Number(oldRow.percentual) !== Number(parseFloat(newPercentual) || 0)) changes.push(`percentual: ${oldRow.percentual} → ${parseFloat(newPercentual) || 0}`);
    const prevEntrega = oldRow.data_prevista_entrega ? oldRow.data_prevista_entrega.toISOString().split('T')[0] : null;
    const newPrevEntrega = newDataPrevista || null;
    if (prevEntrega !== newPrevEntrega) changes.push(`data_prevista_entrega: ${prevEntrega || 'null'} → ${newPrevEntrega || 'null'}`);
    const prevEnviar = oldRow.data_enviar ? oldRow.data_enviar.toISOString().split('T')[0] : null;
    const newEnviar = updateDataEnviar || null;
    if (prevEnviar !== newEnviar) changes.push(`data_enviar: ${prevEnviar || 'null'} → ${newEnviar || 'null'}`);
    const prevFech = oldRow.data_fechamento ? oldRow.data_fechamento.toISOString().split('T')[0] : null;
    const newFech = updateDataFechamento || null;
    if (prevFech !== newFech) changes.push(`data_fechamento: ${prevFech || 'null'} → ${newFech || 'null'}`);

    const hasIntent = status !== undefined || numero !== undefined || cliente !== undefined || descricao !== undefined || valor !== undefined || percentual !== undefined || data_prevista_entrega !== undefined || data_enviar !== undefined || data_fechamento !== undefined;

    if (changes.length > 0) {
      await connection.query(
        `INSERT INTO orcamento_logs (orcamento_id, status_anterior, status_novo, usuario_nome, observacao)
         VALUES (?, ?, ?, ?, ?)`,
        [id, oldStatus, newStatus, nomeUsuario, `Alterações: ${changes.join('; ')}`]
      );
      console.log(`📝 Log registrado: Orçamento ${id} (${nomeUsuario})`);
    } else if (hasIntent) {
      await connection.query(
        `INSERT INTO orcamento_logs (orcamento_id, status_anterior, status_novo, usuario_nome, observacao)
         VALUES (?, ?, ?, ?, ?)`,
        [id, oldStatus, newStatus, nomeUsuario, 'Alteração registrada (sem mudanças detectadas)']
      );
    }


    await connection.end();
    
    res.json({
      id: parseInt(id),
      numero: newNumero,
      cliente: newCliente,
      descricao: newDescricao,
      valor: newValor,
      status: newStatus,
      data_prevista_entrega: newDataPrevista,
      percentual: parseFloat(newPercentual) || 0.00,
      data_enviar: updateDataEnviar,
      data_fechamento: updateDataFechamento,
    });
  } catch (error) {
    console.error('❌ Erro ao atualizar orçamento:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Deletar orçamento
app.delete('/api/orcamentos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await mysql.createConnection(dbConfig);

    const [result] = await connection.query(
      'DELETE FROM orcamentos WHERE id = ?',
      [id]
    );

    await connection.end();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Orçamento não encontrado' });
    }

    res.json({ message: 'Orçamento deletado com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao deletar orçamento:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== FIM APIs ORÇAMENTOS ====================

// GET - Resumo de orçamentos por mês (% fechado)
app.get('/api/orcamentos-resumo', async (req, res) => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    const anoAtual = new Date().getFullYear();
    
    // Gerar array de 12 meses do ano atual
    const meses = [];
    for (let i = 1; i <= 12; i++) {
      meses.push(`${anoAtual}-${String(i).padStart(2, '0')}`);
    }

    console.log('📊 Calculando estatísticas para:', anoAtual);
    
    // Calcular as 3 métricas para cada mês
    const resumoMeses = await Promise.all(meses.map(async (mes) => {
      const [ano, mesNum] = mes.split('-');
      
      // 1. Orçamentos Recebidos (SUM percentual por data_criacao)
      const [recebidos] = await connection.query(`
        SELECT COALESCE(SUM(percentual), 0) as total
        FROM orcamentos
        WHERE YEAR(data_criacao) = ? AND MONTH(data_criacao) = ?
      `, [parseInt(ano), parseInt(mesNum)]);

      // 2. Orçamentos Enviados (SUM percentual por data_enviar, status = enviado)
      const [enviados] = await connection.query(`
        SELECT COALESCE(SUM(percentual), 0) as total
        FROM orcamentos
        WHERE YEAR(data_enviar) = ? AND MONTH(data_enviar) = ? AND status IN ('enviado', 'aceito', 'finalizado', 'recusado')
      `, [parseInt(ano), parseInt(mesNum)]);

      // 3. Orçamentos Fechado (SUM percentual por data_fechamento, status = finalizado)
      const [fechado] = await connection.query(`
        SELECT COALESCE(SUM(percentual), 0) as total
        FROM orcamentos
        WHERE YEAR(data_fechamento) = ? AND MONTH(data_fechamento) = ? AND status = 'finalizado'
      `, [parseInt(ano), parseInt(mesNum)]);

      return {
        mes: mes,
        orcamentos_recebidos: parseFloat(recebidos[0].total) || 0,
        orcamentos_enviados: parseFloat(enviados[0].total) || 0,
        orcamentos_fechado: parseFloat(fechado[0].total) || 0
      };
    }));

    await connection.end();
    
    console.log('✅ Estatísticas calculadas com sucesso');
    console.log(`📊 Total de meses retornados: ${resumoMeses.length}`);
    console.log('📊 Meses:', resumoMeses.map(m => m.mes).join(', '));
    res.json(resumoMeses);
  } catch (error) {
    console.error('❌ Erro ao calcular resumo:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== COMENTÁRIOS DE ORÇAMENTOS ====================

// GET - Buscar comentários de um orçamento
app.get('/api/orcamentos/:id/comentarios', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await mysql.createConnection(dbConfig);
    
    const [comentarios] = await connection.query(`
      SELECT id, orcamento_id, usuario_nome, comentario, data_criacao
      FROM orcamento_comentarios
      WHERE orcamento_id = ?
      ORDER BY data_criacao ASC
    `, [id]);
    
    await connection.end();
    res.json(comentarios);
  } catch (error) {
    console.error('❌ Erro ao buscar comentários:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST - Adicionar comentário a um orçamento
app.post('/api/orcamentos/:id/comentarios', async (req, res) => {
  try {
    const { id } = req.params;
    const { usuario_nome, comentario } = req.body;
    
    if (!usuario_nome || !comentario) {
      return res.status(400).json({ error: 'Usuario e comentário são obrigatórios' });
    }
    
    const connection = await mysql.createConnection(dbConfig);
    
    const [result] = await connection.query(`
      INSERT INTO orcamento_comentarios (orcamento_id, usuario_nome, comentario)
      VALUES (?, ?, ?)
    `, [id, usuario_nome, comentario]);

    // Registrar comentário no log (usando status atual)
    const [orcamentoAtual] = await connection.query(`
      SELECT status FROM orcamentos WHERE id = ?
    `, [id]);
    const statusAtual = orcamentoAtual.length > 0 ? orcamentoAtual[0].status : null;

    await connection.query(`
      INSERT INTO orcamento_logs (orcamento_id, status_anterior, status_novo, usuario_nome, observacao)
      VALUES (?, ?, ?, ?, ?)
    `, [id, statusAtual, statusAtual, usuario_nome, `Comentário: ${comentario}`]);
    
    // Buscar o comentário recém-criado
    const [novoComentario] = await connection.query(`
      SELECT id, orcamento_id, usuario_nome, comentario, data_criacao
      FROM orcamento_comentarios
      WHERE id = ?
    `, [result.insertId]);
    
    await connection.end();
    
    console.log(`💬 Comentário adicionado ao orçamento ${id} por ${usuario_nome}`);
    res.status(201).json(novoComentario[0]);
  } catch (error) {
    console.error('❌ Erro ao adicionar comentário:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Remover comentário
app.delete('/api/orcamentos/:orcamentoId/comentarios/:comentarioId', async (req, res) => {
  try {
    const { comentarioId } = req.params;
    const connection = await mysql.createConnection(dbConfig);
    
    await connection.query(`
      DELETE FROM orcamento_comentarios WHERE id = ?
    `, [comentarioId]);
    
    await connection.end();
    console.log(`🗑️ Comentário ${comentarioId} removido`);
    res.json({ message: 'Comentário removido com sucesso' });
  } catch (error) {
    console.error('❌ Erro ao remover comentário:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== LOGS DE ORÇAMENTOS ====================

// GET - Buscar logs de um orçamento
app.get('/api/orcamentos/:id/logs', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await mysql.createConnection(dbConfig);

    const [logs] = await connection.query(`
      SELECT id, orcamento_id, status_anterior, status_novo, usuario_nome, observacao, data_criacao
      FROM orcamento_logs
      WHERE orcamento_id = ?
      ORDER BY data_criacao DESC
    `, [id]);

    await connection.end();
    console.log(`📊 ${logs.length} logs encontrados para orçamento ${id}`);
    res.json(logs);
  } catch (error) {
    console.error('❌ Erro ao buscar logs:', error);
    res.status(500).json({ error: error.message });
  }
});

// 404 handler (DEVE SER A ÚLTIMA ROTA!)
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// ==================== FIM COMENTÁRIOS ====================


async function startServer() {
  const dbConnected = await testConnection();
  
  if (!dbConnected) {
    console.error('[ERROR] Não foi possível conectar ao banco de dados. Encerrando...');
    process.exit(1);
  }

  // Escutar em 0.0.0.0 para aceitar conexões de qualquer interface (localhost, IP local, etc)
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`
[SERVIDOR] Amparo Service Backend - ATIVO

[LOCAL] ACESSO LOCAL (Sua Máquina):
   http://localhost:${PORT}

[REDE] ACESSO VIA REDE (Outros Usuários):
   http://${LOCAL_IP}:${PORT}

[DB] Banco de Dados: ${dbConfig.database}
[USER] Usuário: ${dbConfig.user}
[HOST] Host: ${dbConfig.host}:${dbConfig.port}

[OK] Servidor pronto para receber requisições!
[INFO] Compartilhe este IP com outros usuários: ${LOCAL_IP}
    `);
  });
}

startServer().catch(error => {
  console.error('[FATAL] Erro ao iniciar servidor:', error.message);
  console.error(error.stack);
  process.exit(1);
});

// Handlers para erros não capturados
process.on('uncaughtException', (error) => {
  console.error('[UNCAUGHT] Exceção não capturada:', error.message);
  console.error(error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[REJECTION] Promessa rejeitada:', reason);
  process.exit(1);
});

export default app;
