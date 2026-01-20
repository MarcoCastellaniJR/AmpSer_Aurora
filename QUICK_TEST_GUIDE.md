# ⚡ GUIA RÁPIDO: TESTANDO CRIAR PROCESSOS

## 🎬 INÍCIO RÁPIDO (5 minutos)

### Passo 1: Abra o Frontend
```
http://192.168.0.29:3000/ADD_OS
```

### Passo 2: Selecione OS-8700
- Vá para "Minhas Ordens"
- Procure por **OS-8700** ("Haste Bianchi")
- Clique para selecionar

### Passo 3: Selecione a Peça "Haste"
- No painel à direita "Peças da OS"
- Clique em **"Haste"**

### Passo 4: Adicione um Processo
**Opção A - Processo Predefinido:**
- Clique em um dos botões (ex: "Fresagem", "Tornaria", etc)

**Opção B - Processo Customizado:**
- Digite o nome no campo "Nome do processo customizado"
- Clique em "Adicionar Processo"

### Passo 5: Verifique se Funcionou
**Esperado:**
- ✅ Alerta: "Processo adicionado com sucesso!"
- ✅ Processo aparece na tabela abaixo
- ✅ Console (F12) mostra: `✅ Resposta do servidor: {"message":"Processo adicionado com sucesso!"}`

**Se Der Erro:**
- 📋 Abra F12 (DevTools)
- 🔍 Vá para a aba "Console"
- 📝 Copie a mensagem de erro
- 🔴 Avise: qual é exatamente a mensagem?

---

## 📊 O QUE VOCÊ DEVE VER

### Antes de Selecionar uma Peça
```
[Nenhuma peça selecionada]
```

### Depois de Selecionar a Peça "Haste"
```
Processos da Peça: Haste

Ordem  Processo            Status      ...
────────────────────────────────────
  ▲      Teste Processo   planejado   (processo que criamos)
  ▼
```

### Depois de Clicar em "Fresagem"
```
Processos da Peça: Haste

Ordem  Processo            Status      ...
────────────────────────────────────
  ▲      Teste Processo   planejado
  ▼
  ▲      Fresagem         planejado   (novo! acabamos de criar)
  ▼
```

---

## 🔍 COMO VERIFICAR NO CONSOLE (F12)

### 1. Abra DevTools
   - Pressione **F12**
   - Ou: Clique com botão direito → Inspecionar

### 2. Vá para a aba "Console"

### 3. Procure por estas mensagens:

✅ **SUCESSO:**
```
📤 Enviando POST /api/processos com: {pecaId: 1, nomeProcesso: "Fresagem"}
✅ Resposta do servidor: {message: "Processo adicionado com sucesso!"}
```

❌ **ERRO:**
```
❌ Erro ao adicionar processo: Error: [detalhes do erro]
```

---

## ❓ RESOLVENDO PROBLEMAS

### Problema: Nenhum alerta aparece
**Causa:** JavaScript parado
**Solução:**
1. Recarregue a página (F5)
2. Tente novamente

### Problema: Alerta "Por favor, selecione uma peça primeiro"
**Causa:** Nenhuma peça selecionada
**Solução:**
1. Na seção "Peças da OS"
2. Clique em uma peça (ex: "Haste")

### Problema: Alerta de erro com mensagem específica
**Causa:** Problema na API
**Solução:**
1. Copie exatamente a mensagem de erro
2. Verifique no log do backend (terminal)
3. Avise qual é o erro exato

### Problema: Alerta "Erro ao adicionar processo" (genérico)
**Causa:** Desconexão com servidor
**Solução:**
1. Verifique se ambos os servidores estão rodando
2. Verifique a conexão com internet
3. Tente recarregar a página

---

## ✨ FLUXO COMPLETO (COM DATAS)

Depois que o processo for criado com sucesso, você pode:

1. **Atribuir Funcionário**
   - Clique no campo "Funcionário"
   - Selecione um funcionário

2. **Definir Data de Início**
   - Clique em "Início Real"
   - Escolha data e hora

3. **Definir Data de Fim**
   - Clique em "Fim Real"
   - Escolha data e hora

4. **Definir Horas Úteis**
   - Digite no campo "Horas Úteis"
   - Ex: 4:30 ou 4.5

5. **Clique em "Salvar"**
   - Dados salvos no banco

---

## 📞 PRECISAR DE AJUDA?

Se tiver problemas:
1. Abra o console (F12)
2. Tente novamente
3. Copie qualquer mensagem de erro
4. Avise exatamente qual é o problema

**Importante:** Os processos agora DEVEM ser criados com sucesso! ✅

---

*Guia atualizado: 2026-01-14*
