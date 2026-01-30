# 🚀 COMECE AQUI - KANBAN COM PERCENTUAL

## ⚡ TL;DR (Resumo muito rápido)

**O Sistema Mudou:**
- ❌ **Antes:** Lista de orçamentos
- ✅ **Depois:** Kanban visual (5 colunas por status)

**Novas Funcionalidades:**
- 📊 **Percentual (%):** Rastreie progresso de cada orçamento
- 🎨 **Cards Compactos:** Menos informação, mais visual
- 👁️ **Modal:** Detalhes ao clicar no card
- 🔍 **Busca Global:** Filtra em todas as colunas

## 🎬 Iniciar em 30 Segundos

### 1. Abra dois terminais

**Terminal 1:**
```bash
cd backend
npm start
```

**Terminal 2:**
```bash
cd frontend/amp_ser
npm run dev
```

### 2. Abra o navegador
```
http://localhost:3000/ORCAMENTOS
```

## 📊 Você Verá

```
📊 Orçamentos - Kanban

[🔍 Buscar...]

┌──────────┬──────────┬──────────┬──────────┬──────────┐
│ Rascunho │ Enviado  │ Aceito   │ Recusado │Finalizado│
│   (1)    │   (3)    │   (2)    │   (1)    │   (1)    │
├──────────┼──────────┼──────────┼──────────┼──────────┤
│ Cards    │ Cards    │ Cards    │ Cards    │ Cards    │
│ compactos│ compactos│ compactos│ compactos│ compactos│
└──────────┴──────────┴──────────┴──────────┴──────────┘
```

## 🎮 Operações Principais

### 1. Ver Detalhes
```
Clique em qualquer card
↓
Modal abre com:
- Descrição completa
- Valor R$
- Percentual %
- Datas
- Status
```

### 2. Criar Orçamento
```
Clique "➕ Novo Orçamento"
↓
Preencha:
- Número: ORC-2026-XXX
- Cliente: Nome da empresa
- Descrição: O quê fazer
- Valor: Preço em R$
- Percentual: Arraste slider ← →
- Status: Escolha
↓
Clique "Salvar"
↓
Novo card aparece na coluna correta
```

### 3. Editar Percentual
```
Clique no card
↓
Modal abre
↓
Clique "✏️ Editar"
↓
Mude o percentual (slider ou número)
↓
Clique "Salvar"
↓
Card atualizado no Kanban
```

### 4. Deletar
```
Clique no card
↓
Modal abre
↓
Clique "🗑️ Deletar"
↓
Confirme
↓
Card desaparece
```

## 📊 Entendendo o Percentual

**O que é:**
- Indicador de progresso (0% a 100%)
- Visualizado como barra colorida
- Específico de cada orçamento

**Exemplo:**
```
ORC-2026-001 → 75% (quase pronto)
████████████░░░░░░

ORC-2026-002 → 45% (meio caminho)
██████░░░░

ORC-2026-007 → 100% (completo!)
██████████
```

## 🎨 Colunas (Status)

| Ícone | Status | Cor | Significa |
|-------|--------|-----|-----------|
| 🗂️ | Rascunho | Cinza | Não iniciado |
| 📤 | Enviado | Azul | Aguardando resposta |
| ✅ | Aceito | Verde | Aprovado |
| ❌ | Recusado | Vermelho | Rejeitado |
| ✔️ | Finalizado | Rosa | Concluído |

## 🔍 Buscar

Digite qualquer coisa no campo "🔍 Buscar..."

**Busca por:**
- Número (ORC-2026-001)
- Cliente (Empresa ABC)
- Descrição (usinagem)

**Filtra em:** Todas as 5 colunas

**Exemplo:**
```
Buscar: "ABC"
↓
Mostra apenas ORC-2026-001 (Empresa ABC Ltda)
Esconde todos os outros cards
```

## 💾 Dados Existentes

8 orçamentos já cadastrados:

```
🗂️ Rascunho (1)
  • ORC-2026-003 (20%)

📤 Enviado (3)
  • ORC-2026-002 (45%)
  • ORC-2026-006 (30%)
  • ORC-2026-008 (55%)

✅ Aceito (2)
  • ORC-2026-001 (75%)
  • ORC-2026-004 (60%)

❌ Recusado (1)
  • ORC-2026-005 (0%)

✔️ Finalizado (1)
  • ORC-2026-007 (100%)
```

## ⚙️ Como o Slider Funciona

**Opção 1: Arraste**
```
████░░░░░░ ← Arraste aqui
```

**Opção 2: Clique**
```
Clique em qualquer ponto da barra
```

**Opção 3: Digite**
```
[_______] ← Input numérico
  Digita: 75
```

## 🆘 Problemas Comuns

### "Erro de conexão"
**Solução:** Certifique-se que o backend está rodando
```bash
cd backend
npm start
```

### "Nenhum orçamento encontrado"
**Solução:** Recarregue a página (F5)

### "Não vejo o percentual"
**Solução:** Criou novo orçamento?
- Novo sempre começa em 0%
- Configure depois de criar

### "Modal não abre"
**Solução:** Clique no card (não no botão)
- Clique no número, cliente ou descrição

## 🎯 Casos de Uso

### Para Gerente
✅ Ver todas as encomendas em 1 tela
✅ Saber progresso de cada uma
✅ Organização por status visual

### Para Operacional
✅ Criar novo orçamento rapidamente
✅ Atualizar progresso com slider
✅ Mover entre status conforme avança

### Para Vendas
✅ Ver orçamentos recusados
✅ Saber quais foram aceitos
✅ Acompanhar os enviados

## ✅ Checklist de Funcionalidades

- [x] Layout Kanban (5 colunas)
- [x] Cards compactos
- [x] Modal com detalhes
- [x] Percentual (0-100%)
- [x] Slider para ajustar %
- [x] Criar novo orçamento
- [x] Editar percentual
- [x] Deletar orçamento
- [x] Busca global
- [x] Cores por status

## 🎓 Próximas Dicas

1. **Explore as colunas:** Clique em cada uma
2. **Teste o slider:** Crie um e mexe no %
3. **Use a busca:** Filtre por cliente
4. **Edite um existente:** Aumente o percentual
5. **Crie novo:** Use ORC-2026-TEST-1

## 📞 Suporte Rápido

**Pergunta:** Posso mudar um orçamento de status?
**Resposta:** Sim! Edite e mude o "Status" no formulário

**Pergunta:** O percentual afeta o valor?
**Resposta:** Não, são campos independentes

**Pergunta:** Posso ter 0% de progresso?
**Resposta:** Sim! ORC-2026-005 está em 0%

**Pergunta:** Qual a diferença de Recusado vs Finalizado?
**Resposta:** Recusado = rejeitado | Finalizado = concluído

## 🎉 Pronto!

Sistema Kanban com Percentuais está **100% operacional**!

Divirta-se! 🚀

---

**Data:** 28/01/2026  
**Versão:** 2.0 - Kanban  
**Status:** ✅ Pronto Para Usar
