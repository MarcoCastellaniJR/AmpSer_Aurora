// Script de teste de envio de e-mail
import { enviarEmail } from './services/emailService.js';
import dotenv from 'dotenv';

dotenv.config();

async function testarEmail() {
  console.log('📧 Testando envio de e-mail...');
  console.log('📮 Destinatário:', process.env.EMAIL_ENGENHARIA);
  
  if (!process.env.EMAIL_ENGENHARIA) {
    console.error('❌ EMAIL_ENGENHARIA não configurado no .env');
    process.exit(1);
  }

  try {
    const resultado = await enviarEmail({
      destinatarios: [process.env.EMAIL_ENGENHARIA],
      assunto: 'Teste',
      texto: 'Teste',
      html: '<p>Teste</p>',
    });

    if (resultado.success) {
      console.log('✅ E-mail enviado com sucesso!');
      console.log('📬 Message ID:', resultado.messageId);
    } else {
      console.error('❌ Erro ao enviar:', resultado.error);
    }
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

testarEmail();
