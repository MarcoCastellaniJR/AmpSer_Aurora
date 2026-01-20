# 🌐 Acesso via Rede - IP Fixo

## ✨ O que mudou?

Agora o **Amparo Service** pode ser acessado por **outros computadores na rede**!

---

## 📍 Dois Tipos de Acesso

### 1. **LOCALHOST** (Sua Máquina)
```
http://localhost:3000     ← Apenas você pode acessar
```

### 2. **IP DA REDE** (Outros Usuários)
```
http://192.168.X.X:3000   ← Qualquer um na rede pode acessar
```

---

## 🚀 Como Obter o IP Fixo

### Opção 1: VBS (Mais Fácil)
Duplo clique em: `show-network-ip.vbs`
- ✓ Mostra o IP em uma janela
- ✓ Copia automaticamente para clipboard
- ✓ Pronto para compartilhar

### Opção 2: PowerShell
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
.\show-network-ip.ps1
```
- ✓ Mostra IP colorido
- ✓ Verifica se o servidor está rodando
- ✓ Copia para clipboard

### Opção 3: Manualmente
```powershell
ipconfig
```
Procure por: `IPv4 Address` (não é 127.0.0.1 ou 169.x.x.x)

---

## 📋 Exemplo Prático

Digamos que seu IP é: **192.168.1.100**

**Para você usar:**
```
http://localhost:3000          ← Funciona ✓
http://192.168.1.100:3000      ← Também funciona ✓
```

**Para outro usuário (na mesma rede):**
```
http://localhost:3000          ← NÃO funciona ✗
http://192.168.1.100:3000      ← Funciona ✓
```

---

## ✅ O IP é Sempre o Mesmo?

**SIM!** Enquanto o servidor estiver rodando.

- Cada máquina tem um IP único na rede
- O IP não muda enquanto o servidor roda
- Se reiniciar o computador, pode mudar (depende da configuração da rede)

**Para que nunca mude:**
1. Configure IP fixo no seu roteador (recomendado para servidores)
2. Ou use o script `show-network-ip.vbs` para verificar sempre

---

## 📱 Para Compartilhar com Outros Usuários

### Passo 1: Obter o IP
```
Duplo clique em: show-network-ip.vbs
```

### Passo 2: Enviar para os usuários
```
"Acesse: http://192.168.1.100:3000"
```

### Passo 3: Eles acessam no navegador
```
Abrem o navegador e digitam exatamente o URL que você passou
```

---

## 🔧 Configuração Técnica (O que foi alterado)

**Backend (server.js):**
```javascript
// Antes:
app.listen(PORT, () => { ... })

// Depois:
app.listen(PORT, '0.0.0.0', () => { ... })
```

`0.0.0.0` significa: "Escuta em TODAS as interfaces de rede"

**Resultado:**
- ✓ localhost:5000 funciona
- ✓ 192.168.1.100:5000 funciona
- ✓ Qualquer IP local funciona

---

## 📊 Exemplo Visual

```
Sua Rede:

┌─────────────────────────────────────┐
│  Roteador WiFi / Rede Local         │
│  (192.168.1.0/24)                   │
│                                     │
│  ┌──────────────────────────────┐  │
│  │ Seu Computador               │  │
│  │ IP: 192.168.1.100            │  │
│  │ ✓ Servidor Amparo rodando    │  │
│  │   http://localhost:3000      │  │
│  │   http://192.168.1.100:3000  │  │
│  └──────────────────────────────┘  │
│                                     │
│  ┌──────────────────────────────┐  │
│  │ Outro Computador             │  │
│  │ IP: 192.168.1.50             │  │
│  │ ✓ Pode acessar:              │  │
│  │   http://192.168.1.100:3000  │  │
│  └──────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

---

## 🛠️ Comandos Úteis

### Encontrar seu IP (Windows)
```powershell
ipconfig | findstr IPv4
```

### Encontrar seu IP (PowerShell melhorado)
```powershell
Get-NetIPAddress -AddressFamily IPv4 -PrefixLength 24
```

### Testar acesso de outro computador
```powershell
ping 192.168.1.100

# Ou no navegador:
http://192.168.1.100:3000
```

### Mostrar qual porta está usando
```powershell
netstat -ano | findstr :3000
netstat -ano | findstr :5000
```

---

## ⚠️ Problemas Comuns

### Problema: "Não consigo acessar de outro computador"

**Verificar:**
1. O servidor está rodando no seu PC?
   ```
   http://localhost:3000 → funciona?
   ```

2. Os dois PCs estão na mesma rede WiFi/Ethernet?

3. Firewall está bloqueando?
   - Windows Defender Firewall → Abrir porta 3000 e 5000
   - Ou desativar temporariamente para testar

4. Digitou o IP correto?
   - Execute `show-network-ip.vbs` para confirmar

### Problema: "IP mudou após reiniciar"

**Solução:**
- Execute `show-network-ip.vbs` novamente para obter o novo IP
- Ou configure IP fixo no roteador (recomendado para servidor permanente)

### Problema: "Porta 3000 já está em uso"

**Solução:**
```powershell
taskkill /IM node.exe /F
```

---

## 📝 Resumo

| O que | Local | Rede |
|------|-------|------|
| Frontend | http://localhost:3000 | http://192.168.1.100:3000 |
| Backend | http://localhost:5000 | http://192.168.1.100:5000 |
| Quem acessa | Apenas você | Qualquer um na rede |
| IP muda? | Não | Pode mudar ao reiniciar |

---

## 🚀 Começar Agora

1. **Inicie o servidor:**
   ```
   Duplo clique em: start-background.vbs
   ```

2. **Obtenha o IP:**
   ```
   Duplo clique em: show-network-ip.vbs
   ```

3. **Compartilhe com outros:**
   ```
   "Acesse: http://[seu-ip]:3000"
   ```

4. **Eles acessam no navegador**

---

## 💡 Dicas

- O IP é **fixo** enquanto o servidor roda
- **Não precisa** de configurações complexas
- **Funciona** em WiFi e Ethernet
- **Seguro** apenas dentro da sua rede local
- **Para internet:** Use VPN ou exposição segura (não recomendado para testes)

---

**Versão:** 1.0.0
**Data:** 14 de Janeiro de 2026
**Status:** ✅ Pronto para usar
