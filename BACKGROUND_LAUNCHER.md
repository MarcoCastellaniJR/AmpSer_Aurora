# 🚀 Como Rodar Amparo Service em Background

## 3 Formas Diferentes (Do Mais Fácil para o Mais Técnico)

---

## ✨ **FORMA 1: Mais Fácil (VBS - Recomendado)**

### Uso:
Duplo clique em: `start-background.vbs`

### O que acontece:
1. ✓ Verifica se MySQL está rodando
2. ✓ Inicia Backend (invisível, porta 5000)
3. ✓ Inicia Frontend (invisível, porta 3000)
4. ✓ Exibe janela confirmando que tudo está rodando
5. ✓ Fecha automaticamente

### Vantagens:
- ✓ Nenhuma janela de terminal visível
- ✓ Mais rápido
- ✓ Funciona em qualquer Windows
- ✓ Um clique para iniciar

### Desvantagens:
- Sem logs visíveis (rodam em background)

---

## 🔧 **FORMA 2: Controle Total (PowerShell)**

### Uso:
```powershell
# Abra PowerShell e execute:
cd "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma"
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
.\start-background.ps1
```

### O que acontece:
1. ✓ Exibe mensagens coloridas de progresso
2. ✓ Verifica MySQL
3. ✓ Inicia Backend em background
4. ✓ Inicia Frontend em background
5. ✓ Exibe instruções finais

### Vantagens:
- ✓ Feedback visual colorido
- ✓ Mensagens de status claras
- ✓ Fácil de parar (Ctrl+C)

### Desvantagens:
- Requer abrir PowerShell

---

## ⚙️ **FORMA 3: Manual (Tradicional - 2 Terminais)**

### Uso:
```powershell
# Terminal 1 - Backend:
cd "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend"
npm run dev

# Terminal 2 - Frontend:
cd "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser"
npm run dev
```

### Vantagens:
- ✓ Logs visíveis de cada serviço
- ✓ Controle total
- ✓ Fácil debug

### Desvantagens:
- Dois terminais abertos
- Mais espaço na tela

---

## 📋 Resumo Comparativo

| Forma | Facilidade | Terminal Visível | Logs | Recomendado Para |
|-------|-----------|-----------------|------|------------------|
| VBS | ⭐⭐⭐⭐⭐ | Não | Não | Uso diário |
| PowerShell | ⭐⭐⭐⭐ | Não | Sim | Desenvolvimento |
| Manual | ⭐⭐⭐ | Sim | Sim | Debug/Troubleshooting |

---

## 🎯 Minha Recomendação

**Use `start-background.vbs` (Forma 1)**

É o método mais simples e eficiente para uso diário. Tudo roda em background sem deixar janelas de terminal abertas.

---

## 🛑 Como Parar os Serviços

### Opção 1: Gerenciador de Tarefas
1. Ctrl + Shift + Esc
2. Procure por `node.exe`
3. Clique direito → Finalizar tarefa

### Opção 2: Linha de Comando
```powershell
taskkill /IM node.exe /F
```

### Opção 3: PowerShell
```powershell
Get-Process | Where-Object Name -eq "node" | Stop-Process -Force
```

---

## ✅ Verificar se Está Rodando

Abra o navegador e verifique:

```
http://localhost:3000  → Frontend
http://localhost:5000  → Backend
http://localhost:5000/health → Status
```

Se ver resposta, está tudo funcionando!

---

## 🔐 Credenciais para Consultar

```
MySQL Host:     localhost:3306
MySQL User:     root
MySQL Password: castellani
MySQL Database: fabrica
```

---

## 💡 Dicas Importantes

1. **MySQL deve estar rodando antes!**
   ```powershell
   Start-Service MySQL80  # PowerShell como Admin
   ```

2. **Se a porta estiver em uso:**
   ```powershell
   netstat -ano | findstr :3000
   netstat -ano | findstr :5000
   ```

3. **Para logs detalhados:** Use a Forma 2 (PowerShell)

4. **Para desenvolvimento:** Use a Forma 3 (Manual)

5. **Para usar diariamente:** Use a Forma 1 (VBS)

---

## 🚀 Começar Agora

**Clique duas vezes em:** `start-background.vbs`

Pronto! Tudo rodando em background.

---

**Data:** 14 de Janeiro de 2026
**Status:** ✅ Pronto para usar
