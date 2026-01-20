# Configuração de Exportação de Relatórios

## 📁 CAMINHOS DE EXPORTAÇÃO

### Estrutura de Pastas
```
C:\AmparoService\Relatorios\
├── PDF\
│   ├── [ANO]\
│   │   ├── [MES]\
│   │   │   ├── [EMPRESA]\
│   │   │   │   └── OS-[NUMERO]_Relatorio_[DATA].pdf
├── Backup\
│   └── [ANO]\
│       └── [MES]\
│           └── relatorios_backup_[DATA].json
```

### Nomenclatura de Arquivos
- **Formato**: `OS-[NUMERO]_Relatorio_[DATA].pdf`
- **Exemplo**: `OS-8742_Relatorio_2026-01-19.pdf`
- **Data**: Formato ISO (YYYY-MM-DD)

---

## 📧 SERVIÇO DE ENVIO DE E-MAIL

### 1. Instalar Dependências
```bash
cd backend
npm install nodemailer
```

### 2. Configurar Variáveis de Ambiente (.env)
```env
# Configurações de E-mail
EMAIL_SERVICE=amparoservice
EMAIL_USER=sistema@amparoservice.com.br
EMAIL_PASSWORD=Sistema8824!!
EMAIL_FROM=Amparo Service <seu-email@gmail.com>

# Destinatários Padrão
EMAIL_ESCRITORIO=tainara@amparoservice.com.br
EMAIL_ESCRITORIO2=rafaela@amparoservice.com.br
EMAIL_ENGENHARIA=engenharia@amparoservice.com.br
EMAIL_GERENCIA=murilo@amparoservice.com.br
```

### 3. Criar Serviço de E-mail (backend/services/emailService.js)
```javascript
const nodemailer = require('nodemailer');

// Configurar transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Função para enviar relatório
async function enviarRelatorio(dados) {
  const { 
    destinatarios, 
    osNumero, 
    empresa, 
    pdfPath, // caminho do PDF gerado
    tecnico 
  } = dados;

  const assunto = `Relatório Técnico - OS-${osNumero} - ${empresa}`;
  
  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #f0c22b; background: #000; padding: 20px; text-align: center;">
        Amparo Service - Relatório Técnico
      </h2>
      
      <div style="padding: 20px; border: 2px solid #f0c22b;">
        <h3>Relatório de Cilindro - OS-${osNumero}</h3>
        
        <p><strong>Empresa:</strong> ${empresa}</p>
        <p><strong>Técnico Responsável:</strong> ${tecnico}</p>
        <p><strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
        
        <hr style="border: 1px solid #f0c22b; margin: 20px 0;">
        
        <p>Segue em anexo o relatório técnico completo para sua análise.</p>
        
        <p style="margin-top: 30px; color: #666; font-size: 12px;">
          Este é um e-mail automático. Por favor, não responda.
        </p>
      </div>
    </div>
  `;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: destinatarios.join(', '),
    subject: assunto,
    html: htmlBody,
    attachments: [
      {
        filename: `OS-${osNumero}_Relatorio.pdf`,
        path: pdfPath
      }
    ]
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ E-mail enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Erro ao enviar e-mail:', error);
    return { success: false, error: error.message };
  }
}

module.exports = { enviarRelatorio };
```

### 4. Criar API Endpoint (backend/routes/emailRoutes.js)
```javascript
const express = require('express');
const router = express.Router();
const { enviarRelatorio } = require('../services/emailService');

// POST /api/email/enviar-relatorio
router.post('/enviar-relatorio', async (req, res) => {
  try {
    const { relatorioId, destinatarios } = req.body;
    
    // Buscar dados do relatório
    // Gerar PDF
    // Enviar e-mail
    
    const resultado = await enviarRelatorio({
      destinatarios,
      osNumero: '8742',
      empresa: 'Empresa X',
      tecnico: 'João',
      pdfPath: './temp/relatorio.pdf'
    });
    
    if (resultado.success) {
      res.json({ success: true, message: 'E-mail enviado com sucesso!' });
    } else {
      res.status(500).json({ success: false, error: resultado.error });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

---

## 🔐 SEGURANÇA - SENHA DE APP GMAIL

### Como Gerar Senha de App:
1. Acesse: https://myaccount.google.com/security
2. Ative "Verificação em duas etapas"
3. Vá em "Senhas de app"
4. Selecione "Outro (nome personalizado)" → "Amparo Service"
5. Use a senha gerada de 16 caracteres no `.env`

⚠️ **NUNCA** commite o arquivo `.env` com credenciais!

---

## 📤 REGRAS DE EXPORTAÇÃO

### Quando Exportar Automaticamente:
1. ✅ Ao clicar em "Enviar ao Escritório"
2. ✅ Ao finalizar relatório (status = concluído)
3. ✅ Backup diário às 23:00

### Destinatários por Tipo:
- **Relatório Técnico**: Escritório + Gerência
- **Relatório Cliente**: Cliente + Comercial
- **Urgente**: Todos + Diretoria

### Validações Antes de Enviar:
- ✅ Todos os campos obrigatórios preenchidos
- ✅ Material para compra especificado
- ✅ PDF gerado com sucesso
- ✅ Destinatários válidos

---

## 🔄 PROCESSO COMPLETO

### Fluxo de Envio:
```
1. Frontend → Clique "Enviar ao Escritório"
2. Validar dados do formulário
3. Backend → Salvar relatório no banco
4. Backend → Gerar PDF (usando puppeteer ou similar)
5. Backend → Salvar PDF em C:\AmparoService\Relatorios\PDF\...
6. Backend → Enviar e-mail com anexo
7. Backend → Registrar envio no banco (log)
8. Frontend → Mostrar confirmação ao usuário
```

---

## 📊 LOGS DE ENVIO

### Tabela: email_logs
```sql
CREATE TABLE email_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  relatorio_id INT,
  destinatarios TEXT,
  assunto VARCHAR(255),
  enviado_em DATETIME,
  status ENUM('enviado', 'erro'),
  erro_mensagem TEXT,
  message_id VARCHAR(255),
  FOREIGN KEY (relatorio_id) REFERENCES relatorios(id)
);
```

---

## 🚀 PRÓXIMOS PASSOS

1. Instalar nodemailer no backend
2. Criar arquivo `.env` com credenciais
3. Implementar serviço de geração de PDF
4. Conectar botão "Enviar ao Escritório" à API
5. Testar envio de e-mail
6. Configurar backup automático

---

**Última Atualização**: 19/01/2026
