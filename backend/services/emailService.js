import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';

const REQUIRED_ENV = ['EMAIL_USER', 'EMAIL_PASSWORD'];

function validateEnv() {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Variáveis ausentes para envio de e-mail: ${missing.join(', ')}`);
  }
}

function createTransporter() {
  validateEnv();

  // Se preferir host/port, defina EMAIL_HOST/EMAIL_PORT/EMAIL_SECURE
  if (process.env.EMAIL_HOST) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  // Fallback: serviço (ex.: gmail)
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false
    }
  });
}

// Verifica se um anexo existe antes de enviar
function normalizeAttachments(anexos = []) {
  return anexos
    .filter(Boolean)
    .map((anexo) => {
      if (anexo.path && !fs.existsSync(anexo.path)) {
        throw new Error(`Anexo não encontrado: ${anexo.path}`);
      }
      return anexo;
    });
}

export async function enviarEmail({
  destinatarios = [],
  cc = [],
  assunto,
  texto,
  html,
  anexos = [],
}) {
  if (!assunto) throw new Error('Assunto é obrigatório');

  const toList = Array.isArray(destinatarios)
    ? destinatarios.filter(Boolean)
    : [destinatarios].filter(Boolean);

  if (!toList.length) {
    const fallback = [
      process.env.EMAIL_ESCRITORIO,
      process.env.EMAIL_GERENCIA,
    ].filter(Boolean);
    if (!fallback.length) {
      throw new Error('Nenhum destinatário informado e sem fallback configurado');
    }
    toList.push(...fallback);
  }

  // Processar lista de cópias (CC)
  const ccList = Array.isArray(cc)
    ? cc.filter(Boolean)
    : [cc].filter(Boolean);

  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: toList.join(', '),
    subject: assunto,
    text: texto,
    html,
    attachments: normalizeAttachments(anexos),
  };

  // Adicionar CC se houver
  if (ccList.length > 0) {
    mailOptions.cc = ccList.join(', ');
    console.log('📋 Cópias (CC):', ccList.join(', '));
  }

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ E-mail enviado:', info.messageId);
    return { success: true, messageId: info.messageId, response: info.response };
  } catch (error) {
    console.error('❌ Erro ao enviar e-mail:', error.message);
    return { success: false, error: error.message };
  }
}

// Exemplo de helper específico para relatório técnico
export async function enviarRelatorioTecnico({
  destinatarios = [],
  osNumero,
  empresa,
  tecnico,
  pdfPath,
}) {
  const assunto = `Relatório Técnico - OS-${osNumero} - ${empresa}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #f0c22b; background: #000; padding: 20px; text-align: center;">
        Amparo Service - Relatório Técnico
      </h2>
      <div style="padding: 20px; border: 2px solid #f0c22b;">
        <h3>Relatório de Cilindro - OS-${osNumero}</h3>
        <p><strong>Empresa:</strong> ${empresa}</p>
        <p><strong>Técnico Responsável:</strong> ${tecnico}</p>
        <p><strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
        <hr style="border: 1px solid #f0c22b; margin: 20px 0;" />
        <p>Segue em anexo o relatório técnico completo.</p>
        <p style="margin-top: 30px; color: #666; font-size: 12px;">Este é um e-mail automático. Por favor, não responda.</p>
      </div>
    </div>
  `;

  const anexos = pdfPath
    ? [{ filename: `OS-${osNumero}_Relatorio.pdf`, path: pdfPath }]
    : [];

  return enviarEmail({ destinatarios, assunto, html, anexos });
}
