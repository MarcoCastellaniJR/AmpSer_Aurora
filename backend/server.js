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

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
// Caminho absoluto para a cópia fixa em SISTEMA (Windows)
const SISTEMA_DIR = 'C:\\Users\\ENGENHARIA\\Documents\\SISTEMA';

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

// Middleware
app.use(cors());
app.use(express.json());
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
    console.log('✅ Banco de dados conectado com sucesso!');
    await connection.end();
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar ao banco de dados:', error.message);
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

    if (!pedidoId || !osId || !caminhoOrigem || !nomeDestino) {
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
    const downloadsDir = path.join(os.homedir(), 'Downloads');
    // Caminhos únicos para evitar conflito de nome
    const { fullPath: filePath, fileName: downloadName } = getUniquePath(downloadsDir, fileName);
    const { fullPath: sistemaPath, fileName: sistemaName } = getUniquePath(SISTEMA_DIR, fileName);

    fs.writeFileSync(filePath, pdfBuffer);
    try {
      fs.writeFileSync(sistemaPath, pdfBuffer);
      console.log('📂 Cópia salva em SISTEMA:', sistemaPath);
    } catch (err) {
      console.error('⚠️ Erro ao salvar cópia em SISTEMA:', err.message);
    }

    console.log('✅ PDF exportado com sucesso!');
    console.log('📍 Local:', filePath);
    console.log('📦 Tamanho:', Math.round(pdfBuffer.length / 1024), 'KB');

    return res.json({ success: true, path: filePath, fileName: downloadName, sistemaPath, sistemaFileName: sistemaName, size: pdfBuffer.length });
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
    console.error('Erro ao gerar PDF para download:', error.message);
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

    // Retornar o PDF exatamente como está salvo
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
    const { dados } = req.body;

    if (!dados) {
      return res.status(400).json({ success: false, error: 'Dados do relatório são obrigatórios' });
    }

    console.log('📧 Gerando PDF e enviando por email...');
    const pdfBuffer = await gerarPDFRelatorio(dados);

    const agora = new Date();
    const dataStr = agora.toISOString().slice(0, 10);
    const horaStr = agora.toTimeString().slice(0, 8).replace(/:/g, '-');
    const fileName = `Relatorio_OS-${dados.osNumero || 'DRAFT'}_${dataStr}_${horaStr}.pdf`;
    
    // Salvar cópia em SISTEMA (mesmo que no exportar)
    try {
      const { fullPath: sistemaPath, fileName: sistemaName } = getUniquePath(SISTEMA_DIR, fileName);
      fs.writeFileSync(sistemaPath, pdfBuffer);
      console.log('📂 Cópia salva em SISTEMA (email route):', sistemaPath);
    } catch (err) {
      console.error('⚠️ Erro ao salvar cópia em SISTEMA (email route):', err.message);
    }
    
    // Salvar temporariamente para anexar ao email
    const tempDir = path.join(os.tmpdir(), 'amparo_relatorios');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const tempFilePath = path.join(tempDir, fileName);
    fs.writeFileSync(tempFilePath, pdfBuffer);

    // ✅ PRODUÇÃO: Enviar para engenharia (principal) + outros em cópia
    const destinatarioPrincipal = process.env.EMAIL_ENGENHARIA;
    const copias = [
      process.env.EMAIL_ESCRITORIO,
      process.env.EMAIL_ESCRITORIO2,
      process.env.EMAIL_GERENCIA,
    ].filter(Boolean);

    if (!destinatarioPrincipal) {
      return res.status(400).json({ 
        success: false, 
        error: 'EMAIL_ENGENHARIA não configurado no .env' 
      });
    }

    console.log('📧 Enviando email para:', destinatarioPrincipal);
    if (copias.length > 0) {
      console.log('📋 Cópias (CC):', copias.join(', '));
    }

    // Enviar email com PDF anexo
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

    // Limpar arquivo temporário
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

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// Start server
async function startServer() {
  const dbConnected = await testConnection();
  
  if (!dbConnected) {
    console.error('❌ Não foi possível conectar ao banco de dados. Encerrando...');
    process.exit(1);
  }

  // Escutar em 0.0.0.0 para aceitar conexões de qualquer interface (localhost, IP local, etc)
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║           🚀 Amparo Service Backend - Servidor Ativo          ║
╚════════════════════════════════════════════════════════════════╝

📡 ACESSO LOCAL (Sua Máquina):
   http://localhost:${PORT}

🌐 ACESSO VIA REDE (Outros Usuários):
   http://${LOCAL_IP}:${PORT}

📊 Banco de Dados: ${dbConfig.database}
👤 Usuário: ${dbConfig.user}
🖥️  Host: ${dbConfig.host}:${dbConfig.port}

✅ Servidor pronto para receber requisições!
✅ Compartilhe este IP com outros usuários: ${LOCAL_IP}
    `);
  });
}

startServer().catch(error => {
  console.error('Erro fatal ao iniciar servidor:', error);
  process.exit(1);
});

export default app;
