# ✅ Sistema POP - Rápido Start

## 🎯 O Que É?
Um **checklist para componentes mecânicos** para verificação manual e orçamentos. Similar ao PEDIDOS_COMPRA, mas focado em QA/verificação.

## 🚀 3 Passos para Começar

### 1️⃣ Setup (uma única vez)
```bash
cd backend
node setup_pop_tables.mjs        # Cria tabelas no BD
node insert_pop_test_data.mjs    # Insere dados de teste
```

### 2️⃣ Iniciar Servidor
```bash
# No diretório backend:
node server.js
```
Espere aparecer: `✅ Servidor pronto para receber requisições!`

### 3️⃣ Acessar a Página
```
http://localhost:3000/POP
```

---

## 📋 Como Usar

### Adicionar uma Peça
1. Preencha "Nome da Peça" → "Descrição" → "Status"
2. Clique "Salvar Dados da Peça"

### Adicionar Processos
1. Preencha o nome do processo (ex: "Limpeza", "Inspeção")
2. (Opcional) Adicione descrição e observações
3. Selecione status inicial
4. Clique "➕ Adicionar"

### Documentar com Fotos
1. Selecione uma imagem (JPG, PNG)
2. Escreva uma descrição (ex: "Vista geral da peça")
3. Clique "Upload"

### Atualizar Status
1. Use os dropdowns de status para mudar de:
   - Peça: pendente → em_processo → concluida → rejeitada
   - Processo: nao_iniciado → em_andamento → concluido → falha

### Imprimir
1. Pressione `Ctrl + P`
2. Selecione "Salvar como PDF"
3. Pronto! Documento com cores e fotos preservadas

---

## 🎨 Interface Visual

### Peça
- Nome: Campo de texto
- Status: `pendente` | `em_processo` | `concluida` | `rejeitada`
- Cores: ⚪ Cinza | 🟠 Laranja | 🟢 Verde | 🔴 Vermelho

### Processo
- Nome: Campo de texto (obrigatório)
- Status: `nao_iniciado` | `em_andamento` | `concluido` | `falha`
- Cores correspondem ao status da peça

### Fotos
- Grid automático de miniaturas
- Clique para ver em tamanho original
- Descrição exibida abaixo

---

## 🛠️ Troubleshooting

### ❌ "Nenhuma peça encontrada"
```bash
# Execute:
node insert_pop_test_data.mjs
```

### ❌ "Erro ao conectar ao banco"
```bash
# Verifique:
1. MySQL está rodando?
2. Credenciais em .env corretas?
3. Tabelas existem?
   node setup_pop_tables.mjs
```

### ❌ "Fotos não carregam"
1. Cheque permissões da pasta `backend/CHAT_IMG/POP/`
2. Reinicie o servidor

---

## 📱 Acesso Remoto

Se outro computador precisa acessar:

```
http://192.168.0.143:3000/POP
```

(Substitua o IP pelo que aparece ao iniciar o servidor)

---

## 📊 Dados de Teste

Uma peça de teste "Eixo Principal" vem pré-carregada com:
- ✅ 3 processos de exemplo
- ✅ Status variados
- ✅ Observações

Use como referência ou delete e crie suas próprias peças.

---

## 🔗 Documentação Completa

- **POP_GUIDE.md** - Guia detalhado de uso
- **POP_FEATURES.md** - Lista técnica de features
- **POP_TEST.md** - Teste passo a passo
- **backend/test_pop_apis.mjs** - Teste das APIs

---

## ✨ Próximos Passos (Opcional)

### Adicionar ao Menu
Edite o menu principal para incluir link para POP.

### Exportar para Excel
Pode-se adicionar endpoint `/api/pop/export-excel` se necessário.

### Integrar com Orçamentos
Vincule peças POP aos orçamentos da OS.

### Histórico de Versões
Mantenha versões anteriores para auditoria.

---

## ✅ Validação Rápida

Execute para testar tudo:
```bash
node test_pop_apis.mjs
```

Saída esperada:
```
✅ TODOS OS TESTES PASSARAM!
📊 Resumo:
   • API de Peças: Funcionando (X peça(s))
   • API de Processos: Funcionando (Y processo(s))
   • API de Fotos: Funcionando (Z foto(s))
```

---

## 🎯 Casos de Uso

### 1. Verificação de Eixo para Orçamento
- [x] Criar peça "Eixo XY-2000"
- [x] Adicionar processos: Inspeção, Medição, Teste
- [x] Fotografar durante verificação
- [x] Marcar processos concluídos
- [x] Imprimir checklist com fotos

### 2. Auditoria de Qualidade
- [x] Listar todas as peças verificadas
- [x] Filtrar por status
- [x] Revisar fotos da documentação
- [x] Gerar relatório PDF

### 3. Planejamento de Produção
- [x] Listar processos pendentes
- [x] Priorizar por urgência
- [x] Acompanhar progresso visual
- [x] Notificar quando concluído

---

## 📞 Comandos Úteis

```bash
# Iniciar servidor
node server.js

# Testar APIs
node test_pop_apis.mjs

# Setup BD
node setup_pop_tables.mjs

# Dados de teste
node insert_pop_test_data.mjs

# Parar servidor (Windows)
Stop-Process -Name node -Force

# Frontend (em outro terminal)
cd ../frontend/amp_ser
npm run dev
```

---

**Status:** ✅ **PRONTO PARA USO**  
**Data:** 22/01/2026  
**Versão:** 1.0
