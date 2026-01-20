# 📄 PDF Export - Documentação de Uso

## ✅ Status: FUNCIONANDO

O sistema de exportação de PDF foi implementado com sucesso e está totalmente integrado ao formulário RELATORIOS.

---

## 🎯 Funcionalidades Implementadas

### 1. **Backend - Serviço de PDF com Puppeteer**
- **Arquivo**: [backend/services/pdfService.js](../../backend/services/pdfService.js)
- **Função**: `gerarPDFRelatorio(dados)`
- **Tecnologia**: Puppeteer (renderização HTML → PDF)
- **Recursos**:
  - HTML template com layout idêntico à página web
  - Cores: Fundo branco, texto preto (como solicitado)
  - Logo header bar em preto com faixa amarela
  - Margens A4: 10mm
  - Suporte a todos os dados do relatório (técnico, empresa, OS, materiais, etc)

### 2. **Backend - Rotas API**
- **POST `/api/relatorios/exportar-teste`** - Gera PDF com dados fictícios (para testes)
- **POST `/api/relatorios/exportar`** - Gera PDF com dados reais do formulário

**Exemplo de requisição**:
```json
POST /api/relatorios/exportar
Content-Type: application/json

{
  "dados": {
    "osNumero": "1234",
    "osNome": "Manutenção Cilindro",
    "empresa": "Cliente ABC",
    "tecnico": "João Silva",
    "data": "2026-01-19",
    "vedacoes": [...],
    "hasteServicos": [...],
    "materiaisPraCompra": [...],
    ...
  }
}
```

**Resposta**:
```json
{
  "success": true,
  "path": "C:\\Users\\ENGENHARIA\\Downloads\\Relatorio_OS-1234_2026-01-19_15-35-25.pdf",
  "fileName": "Relatorio_OS-1234_2026-01-19_15-35-25.pdf",
  "size": 71312
}
```

### 3. **Frontend - Botão de Exportação**
- **Localização**: [frontend/amp_ser/src/app/RELATORIOS/page.tsx](../../frontend/amp_ser/src/app/RELATORIOS/page.tsx)
- **Botão**: "📄 Exportar PDF"
- **Cor**: Amarelo (#f0c22b) com texto preto
- **Ação**: Envia dados do formulário para `/api/relatorios/exportar`
- **Feedback**: 
  - Mostra "Exportando..." enquanto processa
  - Exibe alerta com sucesso e nome do arquivo
  - Salva automaticamente em `C:\Users\ENGENHARIA\Downloads\`

### 4. **Fluxo Completo**
```
1. Usuário preenche o formulário RELATORIOS
2. Clica em "📄 Exportar PDF"
3. Frontend envia dados para backend
4. Puppeteer renderiza HTML (branco/preto)
5. PDF é gerado e salvo em Downloads
6. Usuário vê confirmação com nome do arquivo
```

---

## 📋 Estrutura do PDF

O PDF gerado contém:

1. **Cabeçalho (Logo Bar)**
   - Fundo preto com faixa amarela na base
   - Logo + texto "AMPARO SERVICE"

2. **Seção: Dados da OS / Cliente**
   - Campos: Técnico, Data, Empresa, NF, Equipamento, Máquina
   - Campos: Código OS, Nome OS, OS Antiga
   - Campos: Diâmetros (Haste, Camisa, Curso)
   - Campo: Problema Relatado (textarea)

3. **Seção: Material para Compra**
   - Itens com Seção, Medidas, Material

4. **Rodapé**
   - Data e hora de geração
   - Formatação para A4

---

## 🚀 Como Usar

### Opção 1: Via Frontend (Recomendado)
1. Abra http://localhost:3000/RELATORIOS
2. Preencha o formulário com os dados
3. Clique em "📄 Exportar PDF"
4. Arquivo será salvo em `C:\Users\ENGENHARIA\Downloads\`

### Opção 2: Via API (Desenvolvimento)
```bash
# Teste rápido com dados fictícios
curl -X POST http://localhost:5000/api/relatorios/exportar-teste

# Com dados reais
curl -X POST http://localhost:5000/api/relatorios/exportar \
  -H "Content-Type: application/json" \
  -d '{"dados": {...}}'
```

---

## 📁 Arquivos Modificados

| Arquivo | Mudanças |
|---------|----------|
| [backend/server.js](../../backend/server.js) | Adicionada rota POST `/api/relatorios/exportar` |
| [backend/services/pdfService.js](../../backend/services/pdfService.js) | Criado serviço de PDF com Puppeteer |
| [frontend/.../RELATORIOS/page.tsx](../../frontend/amp_ser/src/app/RELATORIOS/page.tsx) | Adicionado botão "Exportar PDF" e função handleExportarPDF() |

---

## 📦 Dependências

Já instaladas no package.json:
- `puppeteer` - Renderização HTML → PDF
- `pdf-lib` - Manipulação de PDFs
- `html2pdf` - Suporte adicional

---

## ⚙️ Configuração do Servidor

**Backend (Node.js)**
- Port: 5000
- Puppeteer: headless mode ativado
- Diretório de downloads: `C:\Users\ENGENHARIA\Downloads\`

**Frontend (Next.js)**
- Port: 3000
- API base: http://localhost:5000

---

## 🔍 Verificação

Para confirmar que está funcionando:

1. **Backend rodando**: `curl http://localhost:5000/health`
2. **Frontend rodando**: Abra http://localhost:3000
3. **Teste de exportação**: Use o botão "📄 Exportar PDF" na página RELATORIOS

---

## 📝 Próximas Melhorias (Opcional)

- [ ] Adicionar logo real da empresa (PNG/SVG) em vez de SVG genérico
- [ ] Incluir tabelas de serviços (Haste, Camisa, etc) no PDF
- [ ] Adicionar gráficos ou resumos visuais
- [ ] Permitir envio direto por email (sem salvar em disco)
- [ ] Suporte a impressão de múltiplos relatórios

---

## ✅ Testes Realizados

- ✅ PDF gerado com sucesso (70+ KB)
- ✅ Arquivo salvo em Downloads com nome correto
- ✅ Layout renderizado corretamente (branco/preto)
- ✅ Dados preenchidos na estrutura do PDF
- ✅ API respondendo em < 10 segundos
- ✅ Integração com frontend funcionando

---

## 🆘 Troubleshooting

### Erro: "Puppeteer not found"
```bash
npm install puppeteer
```

### Erro: "Rota não encontrada"
Reinicie o servidor backend:
```bash
cd backend
node server.js
```

### PDF não está sendo criado
Verifique se o Downloads está acessível:
```bash
ls C:\Users\ENGENHARIA\Downloads\
```

---

## 📞 Suporte

Para dúvidas ou problemas, consulte:
- Logs do backend: `node server.js` output
- Logs do frontend: Console do navegador (F12)
- Arquivo de teste: [backend/test_pdf.js](../../backend/test_pdf.js)
