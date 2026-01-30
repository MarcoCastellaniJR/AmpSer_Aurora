# 🧪 Teste Rápido do Sistema de Orçamentos

## ✅ Status Atual
- ✅ Backend API rodando e retornando todos os 8 orçamentos
- ✅ Banco de dados com tabela `orcamentos` criada e populada
- ✅ Frontend páginas ORCAMENTOS e GER_ORC criadas
- ✅ Variável de ambiente `NEXT_PUBLIC_API_BASE` configurada em `.env.local`

## 🚀 Passos para Testar

### 1. Iniciar o Backend
```bash
cd backend
npm start
# ou
node server.js
```
Deve aparecer: "Servidor rodando na porta 5000"

### 2. Iniciar o Frontend (em outro terminal)
```bash
cd frontend/amp_ser
npm run dev
```
Deve aparecer: "Aplicação rodando em http://localhost:3000"

### 3. Testar a API Diretamente
Abra seu navegador e acesse:
```
http://localhost:5000/api/orcamentos
```
Deve retornar um JSON com os 8 orçamentos

### 4. Acessar a Página de Orçamentos
Abra seu navegador e acesse:
```
http://localhost:3000/ORCAMENTOS
```

**Esperado:**
- Deve carregar a página com título "📋 Orçamentos"
- Deve mostrar 7 orçamentos na seção principal (exceto finalizados):
  - 2x Aceito (verde)
  - 2x Enviado (azul)
  - 1x Rascunho (cinza)
  - 1x Recusado (vermelho)
- Deve ter um painel no rodapé "Orçamentos Finalizados" com 1 item
- Deve ter botão "➕ Novo Orçamento"

## 🔍 Verificações de Debugging

### Se os Orçamentos Não Aparecerem:

**1. Verificar Console do Navegador (F12)**
Deve ver logs como:
```
🔄 Carregando orçamentos de: http://localhost:5000/api/orcamentos
📡 Status da resposta: 200
✅ Orçamentos carregados: [Array(8)]
```

**2. Verificar Console do Backend**
Deve ver a requisição: `GET /api/orcamentos 200`

**3. Testar a API com cURL**
```bash
curl http://localhost:5000/api/orcamentos
```

### Se Aparecer Erro Vermelho:

Leia a mensagem de erro no navegador. Possíveis:
- "Erro de conexão: net::ERR_CONNECTION_REFUSED" → Backend não está rodando
- "Erro 404" → Rota não existe no backend
- "Erro 500" → Problema no banco de dados

## 📝 Testes de Funcionalidade

### Criar Novo Orçamento
1. Clique em "➕ Novo Orçamento"
2. Preencha os campos:
   - Número: ORC-2026-TEST
   - Cliente: Test Client
   - Descrição: Test Budget
   - Valor: 1000.00
   - Data Prevista: [data futura]
   - Status: rascunho
3. Clique em "Salvar"
4. Deve voltar para lista e o novo orçamento deve aparecer

### Editar Orçamento
1. Na lista, clique em "✏️ Editar" em qualquer orçamento
2. Altere algum campo (ex: aumentar valor)
3. Clique em "Salvar"
4. Deve voltar para lista com dados atualizados

### Deletar Orçamento
1. Na lista, clique em "🗑️ Excluir"
2. Confirme a exclusão
3. Deve remover o orçamento da lista

### Pesquisar/Filtrar
1. Digite no campo de busca
2. Deve filtrar por número, cliente ou descrição
3. Teste com filtro de status

### Orçamentos Finalizados
1. Clique na aba "Orçamentos Finalizados" no rodapé
2. Deve expandir e mostrar 1 orçamento finalizado
3. Clique em "Ver" para abrir os detalhes

## 📊 Dados Esperados

Os 8 orçamentos cadastrados são:
1. ORC-2026-001 | Empresa ABC Ltda | R$ 2.500,50 | **ACEITO** ✅
2. ORC-2026-002 | Indústria XYZ | R$ 1.850,00 | ENVIADO
3. ORC-2026-003 | Manufatura Brasil S.A. | R$ 3.200,75 | Rascunho
4. ORC-2026-004 | Distribuidora Comercial | R$ 4.500,00 | **ACEITO** ✅
5. ORC-2026-005 | Empresa 360 Soluções | R$ 1.200,00 | ❌ RECUSADO
6. ORC-2026-006 | Fábrica Premium Ltda | R$ 2.800,30 | ENVIADO
7. ORC-2026-007 | Tech Solutions Inc | R$ 5.600,00 | **FINALIZADO** 🔒
8. ORC-2026-008 | Construtora Modelo | R$ 980,50 | ENVIADO

## ✨ Conclusão

Se todos os testes passarem, o sistema de orçamentos está 100% funcional!
