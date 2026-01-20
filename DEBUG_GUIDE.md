# 🔧 GUIA DE DEBUG - Sistema Amparo Service

## 📍 Localizador de Problemas

### Problema 1: Erro "settle" ao Clicar em OS Existente

**Status:** ✅ **CORRIGIDO** - Aguardando teste do usuário

**O que fazer:**
1. Vá para http://localhost:3000/ADD_OS
2. Selecione "Existente"
3. Escolha uma OS na lista
4. **Esperado:** Deve mostrar a descrição da OS
5. **Se ainda der erro:** Reporte que o erro persiste

---

### Problema 2: Botão "Criar Peça" Não Funciona

**Status:** 🔍 **DEPURANDO**

#### Passo 1: Verificar Console do Navegador

1. Abra http://localhost:3000/ADD_OS
2. Pressione **F12** para abrir Developer Tools
3. Vá para a aba **"Console"**
4. Siga estes passos:
   - Selecione "Existente"
   - Escolha uma OS
   - Digite um nome para a peça (ex: "Parafuso")
   - Clique no botão "Adicionar Peça"
   - **Observe o Console** - há alguma mensagem de erro em vermelho?

#### Passo 2: Executar Testes Automáticos

1. No Console (F12), abra a aba **"Sources"** ou fique em **"Console"**
2. Cole este código e pressione Enter:

```javascript
// ===== TESTE DE API =====
console.log("🧪 Iniciando testes...\n");

// Teste 1: Listar OS
console.log("📝 Teste 1: Listar todas as OS");
fetch('/api/ordens-servico')
  .then(r => {
    console.log("Status:", r.status);
    return r.json();
  })
  .then(data => {
    console.log("✅ Ordens encontradas:", data.length);
    if (data.length > 0) {
      console.log("Primeira OS ID:", data[0].id);
      console.log("Primeira OS:", data[0]);
    }
  })
  .catch(e => console.error("❌ Erro em GET /api/ordens-servico:", e.message));

// Teste 2: GET de uma OS específica
setTimeout(() => {
  console.log("\n📝 Teste 2: Buscar OS específica");
  fetch('/api/ordens-servico/1')
    .then(r => {
      console.log("Status:", r.status);
      return r.json();
    })
    .then(data => console.log("✅ Resultado:", data))
    .catch(e => console.error("❌ Erro em GET /api/ordens-servico/1:", e.message));
}, 1000);

// Teste 3: POST Peça
setTimeout(() => {
  console.log("\n📝 Teste 3: Criar nova peça");
  fetch('/api/pecas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      osId: 1,
      nomePeca: "Peça Teste " + new Date().getTime(),
      pedidoItemId: null
    })
  })
    .then(r => {
      console.log("Status:", r.status);
      return r.json();
    })
    .then(data => console.log("✅ Resposta POST:", data))
    .catch(e => console.error("❌ Erro em POST /api/pecas:", e.message));
}, 2000);
```

3. **Observe os resultados** e reporte:
   - Quais testes passaram (✅)
   - Quais falharam (❌)
   - Qual é a mensagem de erro exata

#### Passo 3: Verificar Aba "Network"

1. No F12, vá para aba **"Network"**
2. Deixe a aba aberta
3. Selecione uma OS
4. Digite um nome para a peça
5. Clique em "Adicionar Peça"
6. Na aba Network, procure por uma requisição POST para `/api/pecas`
7. Clique nela e veja:
   - **Request**: O que foi enviado
   - **Response**: O que o servidor retornou
   - **Status**: Qual é o código de resposta (200, 400, 500, etc)

#### Passo 4: Verificar Logs do Servidor

1. Procure onde o backend está rodando (terminal com `npm run dev`)
2. Veja se há alguma mensagem de erro
3. **Copie a mensagem de erro exata** e reporte

---

## 📋 Checklist de Verificação

### Verificações Básicas
- [ ] Os dois servidores estão rodando?
  - Backend: http://localhost:5000 (ou com IP na rede)
  - Frontend: http://localhost:3000
- [ ] Consegue acessar http://localhost:3000 no navegador?
- [ ] A página ADD_OS carrega sem erros?

### Verificações do Problema 1 (Erro settle)
- [ ] Selecionou "Existente"?
- [ ] Escolheu uma OS da lista?
- [ ] Aparece a descrição ou continua dando erro?
- [ ] Se ainda der erro, qual é exatamente a mensagem?

### Verificações do Problema 2 (Criar peça)
- [ ] Selecionou "Existente"?
- [ ] Escolheu uma OS?
- [ ] Digitou um nome para a peça?
- [ ] Clicou no botão "Adicionar Peça"?
- [ ] Abriu o Console (F12) para ver erro?
- [ ] Executou o script de teste acima?

---

## 🔍 Informações para Reporte

Se ainda há problemas, quando reportar, envie:

### 1. Screenshot ou texto do erro
Copie a mensagem exata do Console (F12):
```
❌ Exemplo: "TypeError: selectedOsId is undefined"
```

### 2. Resultado do teste de API
Cola aqui o que foi retornado pelos testes no Console

### 3. Logs do servidor
Copie as mensagens que aparecem no terminal onde o backend está rodando

### 4. Passos para reproduzir
Descreva exatamente o que fez antes do erro ocorrer

---

## 💾 Comando para Reiniciar Tudo

Se nada funcionar, tente reiniciar os servidores:

### Windows PowerShell:
```powershell
# Fechar todos os node.exe
taskkill /IM node.exe /F

# Aguardar 2 segundos
Start-Sleep -Seconds 2

# Iniciar backend
Start-Process cmd -ArgumentList "/c cd C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend && npm run dev"

# Iniciar frontend  
Start-Process cmd -ArgumentList "/c cd C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser && npm run dev"
```

### Windows CMD:
```batch
@echo off
REM Fechar node.exe
taskkill /IM node.exe /F

REM Aguardar
timeout /t 2

REM Iniciar servidores
start cmd /k "cd C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend && npm run dev"
timeout /t 2
start cmd /k "cd C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser && npm run dev"
```

---

## 📞 Contato para Suporte

Se encontrar um bug específico, reporte com:
1. **Descrição do problema**
2. **Passos para reproduzir**
3. **Screenshots ou logs**
4. **Versão do navegador**
5. **Resultado dos testes acima**

---

**Data:** 14 de Janeiro de 2026  
**Versão:** v1.0 Beta  
**Tipo:** Debugging Guide
