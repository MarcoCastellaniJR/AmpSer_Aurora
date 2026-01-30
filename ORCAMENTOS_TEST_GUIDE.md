# 🧪 GUIA DE TESTES - KANBAN COM PERCENTUAL

## ✅ Pré-requisitos

- Backend rodando (porta 5000)
- Frontend rodando (porta 3000)  
- Banco de dados atualizado com novos percentuais
- Navegador aberto em http://localhost:3000/ORCAMENTOS

## 🎯 Testes Básicos

### Teste 1: Visualizar Kanban
**Passos:**
1. Abrir http://localhost:3000/ORCAMENTOS
2. Esperar carregar (deve aparecer "Orçamentos - Kanban")

**Esperado:**
- ✅ 5 colunas visíveis: Rascunho, Enviado, Aceito, Recusado, Finalizado
- ✅ Cada coluna mostra número de items
- ✅ Cards compactos em cada coluna
- ✅ Cores diferentes por status

**Validar:**
```
Rascunho (1)     Enviado (3)     Aceito (2)     Recusado (1)     Finalizado (1)
 ORC-2026-003     ORC-2026-002    ORC-2026-001   ORC-2026-005     ORC-2026-007
 ORC-2026-006    ORC-2026-008
                 ORC-2026-004
```

### Teste 2: Verificar Cards Compactos
**Passos:**
1. Observar um card na coluna "Enviado"
2. Card deve mostrar:
   - Número (ex: ORC-2026-002)
   - Cliente (ex: Indústria XYZ)
   - Descrição resumida (primeiras 50 chars)
   - Barra de progresso
   - Status badge

**Esperado:**
```
┌──────────────────────────────┐
│ ORC-2026-002                 │
│ Indústria XYZ                │
│ Fabricação de suporte...    │
│                              │
│ Progresso: 45%               │
│ ██████░░░░                   │
│                              │
│ 📤 Enviado                   │
└──────────────────────────────┘
```

### Teste 3: Abrir Modal de Detalhes
**Passos:**
1. Clique em qualquer card (ex: ORC-2026-002)

**Esperado:**
- ✅ Modal abre cobrindo a tela
- ✅ Mostra todos os detalhes:
  - Número e Cliente no topo
  - Descrição completa
  - Valor em R$
  - Progresso com barra visual
  - Data de entrada
  - Data prevista de entrega
  - Status
- ✅ Botões: ✏️ Editar e 🗑️ Deletar
- ✅ Botão ✕ no canto superior direito

**Validar Percentual:**
- ORC-2026-001: 75%
- ORC-2026-002: 45%
- ORC-2026-007: 100%

### Teste 4: Fechar Modal
**Passos:**
1. Clique no ✕ (canto superior direito)
   OU
   Clique fora do modal (overlay)

**Esperado:**
- ✅ Modal fecha
- ✅ Volta para visualização Kanban

### Teste 5: Busca Global
**Passos:**
1. Digite no campo "🔍 Buscar..."
2. Digite parte de um número: "ORC-002"
   ou nome de cliente: "XYZ"
   ou descrição: "suporte"

**Esperado:**
- ✅ Filtra em TODAS as colunas
- ✅ Mostra apenas cards que match
- ✅ Limpar busca volta ao normal
- ✅ Cards em outras colunas desaparecem

**Exemplo:**
```
Buscar: "ABC"
↓
Mostra apenas ORC-2026-001 na coluna Aceito
Esconde os outros
```

### Teste 6: Criar Novo Orçamento
**Passos:**
1. Clique "➕ Novo Orçamento"
2. Preencha formulário:
   - Número: ORC-TEST-001
   - Cliente: Cliente Teste
   - Descrição: Este é um teste
   - Valor: 1500.00
3. **Configure o percentual com o SLIDER:**
   - Arraste até 50%
4. Data Prevista: [escolha data futura]
5. Status: rascunho
6. Clique "Salvar"

**Esperado:**
- ✅ Página redireciona para ORCAMENTOS
- ✅ Novo card aparece na coluna "Rascunho"
- ✅ Card mostra ORC-TEST-001
- ✅ Barra mostra 50%

### Teste 7: Ajustar Percentual com Slider
**Passos:**
1. Clique "➕ Novo Orçamento"
2. Preencha os campos básicos
3. **Use o SLIDER:**
   - Clique em diferentes posições
   - Arraste para esquerda (0%)
   - Arraste para direita (100%)
4. Observe o campo numérico mudar

**Esperado:**
- ✅ Slider responde ao clique
- ✅ Input numérico atualiza junto
- ✅ Barra visual fica colorida
- ✅ Range 0-100%

### Teste 8: Ajustar Percentual com Input Numérico
**Passos:**
1. Clique "➕ Novo Orçamento"
2. Preencha os campos básicos
3. **Use o INPUT NUMÉRICO:**
   - Limpe o campo
   - Digite: 75
4. Observe o slider mudar

**Esperado:**
- ✅ Slider se move para 75%
- ✅ Barra visual atualiza

### Teste 9: Validação de Percentual
**Passos:**
1. Clique "➕ Novo Orçamento"
2. Preencha os campos básicos
3. No input numérico, tente:
   - Digitar: 150 (maior que 100)
   - Digitar: -50 (negativo)
4. Clique "Salvar"

**Esperado:**
- ✅ Alert: "O percentual deve estar entre 0 e 100"
- ✅ Form não envia

### Teste 10: Editar Orçamento Existente
**Passos:**
1. Na coluna "Enviado", clique em ORC-2026-002
2. Modal abre
3. Clique "✏️ Editar"
4. Formulário abre com dados preenchidos
5. Mude o percentual para 75% (use slider)
6. Clique "Salvar"

**Esperado:**
- ✅ Volta para Kanban
- ✅ ORC-2026-002 ainda está em "Enviado"
- ✅ Barra agora mostra 75% em vez de 45%

### Teste 11: Deletar Orçamento
**Passos:**
1. Clique em ORC-TEST-001 (criado no Teste 6)
2. Modal abre
3. Clique "🗑️ Deletar"
4. Confirme no alert

**Esperado:**
- ✅ Orçamento desaparece da coluna Rascunho
- ✅ Count da coluna diminui
- ✅ Mensagem de sucesso

### Teste 12: Validações do Formulário
**Passos:**
1. Clique "➕ Novo Orçamento"
2. Tente deixar campos em branco:
   - Número vazio
   - Cliente vazio
   - Descrição vazio
   - Valor 0 ou vazio
3. Clique "Salvar"

**Esperado:**
- ✅ Alert para cada campo obrigatório
- ✅ Form não envia sem os dados

## 🎨 Testes Visuais

### Teste 13: Cores por Status
**Validar cada coluna tem cor diferente:**

| Coluna | Esperado | Validar |
|--------|----------|---------|
| Rascunho | Cinza | ✅ |
| Enviado | Azul | ✅ |
| Aceito | Verde | ✅ |
| Recusado | Vermelho | ✅ |
| Finalizado | Rosa | ✅ |

### Teste 14: Barra de Progresso Colorida
**Passos:**
1. Ver cards em diferentes colunas
2. Observar a barra de % em cada um

**Esperado:**
- ✅ Cor da barra muda conforme o status
- ✅ Preenchimento proporcional ao %

### Teste 15: Hover Effect nos Cards
**Passos:**
1. Mova o mouse sobre um card
2. Observe o efeito

**Esperado:**
- ✅ Card levanta (efeito de sombra)
- ✅ Card desce ao remover mouse
- ✅ Cursor muda para pointer

### Teste 16: Responsividade
**Passos:**
1. Redimensione a janela do navegador
2. Teste em:
   - Desktop (5 colunas)
   - Tablet (~900px)
   - Mobile (~480px)

**Esperado:**
- ✅ Grid se adapta
- ✅ Colunas reajustam
- ✅ Cards ficam legíveis

## 🐛 Testes de Erro

### Teste 17: Backend Desligado
**Passos:**
1. Desligue o backend
2. Recarregue a página

**Esperado:**
- ✅ Caixa de erro vermelha aparece
- ✅ Mensagem: "Erro de conexão: ..."

### Teste 18: Modal Overflow (Descrição Longa)
**Passos:**
1. Criar orçamento com descrição MUITO longa
2. Abrir modal

**Esperado:**
- ✅ Texto fica legível
- ✅ Modal tem scroll se necessário
- ✅ Layout não quebra

## 📊 Testes de Dados

### Teste 19: Sincronização de Dados
**Passos:**
1. Criar novo orçamento
2. Refrescar a página (F5)
3. Buscar pelo novo orçamento

**Esperado:**
- ✅ Novo orçamento ainda existe
- ✅ Dados estão corretos
- ✅ Percentual foi salvo

### Teste 20: Atualização em Tempo Real
**Passos:**
1. Editar percentual de um orçamento
2. Voltar para Kanban
3. Verificar card

**Esperado:**
- ✅ Percentual atualizado
- ✅ Barra reflete novo valor
- ✅ Sem delay

## 🎯 Checklist Final

- [ ] Kanban com 5 colunas visível
- [ ] Cards compactos e legíveis
- [ ] Modal abre e fecha
- [ ] Busca funciona em todas as colunas
- [ ] Slider de % responde
- [ ] Input numérico funciona
- [ ] Validação de % (0-100)
- [ ] Criar novo orçamento
- [ ] Editar percentual existente
- [ ] Deletar orçamento
- [ ] Validação de campos obrigatórios
- [ ] Cores corretas por status
- [ ] Barra de progresso visual
- [ ] Hover effects funcionam
- [ ] Responsivo em diferentes telas
- [ ] Erro quando backend desligado
- [ ] Dados persistem após refresh
- [ ] Percentual salva corretamente

## 🚀 Se Tudo Passar

**Parabéns!** Sistema Kanban com Percentuais está 100% funcional!

---

**Data:** 28/01/2026  
**Versão:** 2.0  
**Status:** Ready for Testing ✅
