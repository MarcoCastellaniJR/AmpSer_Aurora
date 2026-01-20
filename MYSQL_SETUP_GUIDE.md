# 🎉 Amparo Service - Configuração MySQL Completa

## ✅ Status Final

O setup do MySQL e da aplicação foi **completado com sucesso**!

### Banco de Dados Verificado
- ✅ Banco `fabrica` criado
- ✅ 7 tabelas criadas
- ✅ Dados de teste inseridos
  - **5 Funcionários**
  - **5 Ordens de Serviço**
  - **3 Pedidos de Compra**
  - **4 Itens de Pedido**

## 🚀 Como Iniciar o Sistema

### Opção 1: Script Automático (Recomendado)
Clique duas vezes em:
```
C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\start-project.bat
```

Isso abrirá automaticamente:
- **Backend** 
- **Frontend**

### Opção 2: Terminal Manual

**Terminal 1 - Backend:**
```powershell
cd C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend
node teste.js
```

**Terminal 2 - Frontend:**
```powershell
cd C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\frontend\amp_ser
npm run dev
```

## 📋 Acessar o Sistema

- **Frontend**: http://localhost:3000
- **Banco de Dados**: localhost:3306

## 🔐 Credenciais MySQL

```
Usuário: root
Senha: castellani
Host: localhost
Porta: 3306
Banco: fabrica
```

## 📊 Dados de Teste Disponíveis

### Funcionários
```
1. João Silva
2. Maria Oliveira
3. Carlos Santos
4. Ana Costa
5. Pedro Lima
```

### Ordens de Serviço
```
OS-2026-001 - Manutenção preventiva
OS-2026-002 - Reparo hidráulico
OS-2026-003 - Instalação elétrica
OS-2026-004 - Revisão mecânica
OS-2026-005 - Calibração equipamentos
```

### Pedidos de Compra
```
PC-001 - Fornecedor A - Peças para manutenção
PC-002 - Fornecedor B - Materiais hidráulicos
PC-003 - Fornecedor C - Componentes mecânicos
```

## 🔍 Verificar Conexão com Banco

```powershell
$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
& $mysqlPath -u root -pcastellani -e "USE fabrica; SELECT * FROM funcionarios;"
```

## 📁 Estrutura Importante

```
AmparoServicePRograma/
├── backend/               # APIs Node.js
│   ├── .env              # Configuração do banco
│   ├── teste.js          # Arquivo de teste
│   └── db_estrutura/     # Scripts SQL
│
├── frontend/amp_ser/     # Aplicação Next.js
│   ├── .env.local        # Variáveis de ambiente
│   ├── package.json      # Dependências
│   └── src/app/api/      # Rotas das APIs
│
└── start-project.bat     # Script para iniciar tudo
```

## ✨ APIs Disponíveis

O projeto possui as seguintes rotas de API:

- `/api/funcionarios` - Gerenciar funcionários
- `/api/ordens-servico` - Gerenciar ordens de serviço
- `/api/pedidos-compra` - Gerenciar pedidos de compra
- `/api/pedidos-compra/items` - Itens dos pedidos
- `/api/pecas` - Gerenciar peças
- `/api/processos` - Gerenciar processos
- `/api/chat/messages` - Mensagens de chat
- `/api/chat/upload` - Upload de imagens
- `/api/relatorios/entrada` - Relatórios de entrada
- `/api/ger/admin-fields` - Campos administrativos
- `/api/erp/*` - Endpoints ERP

## ⚙️ Configuração de Variáveis de Ambiente

### Backend (.env)
```
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASSWORD=castellani
DATABASE_NAME=fabrica
DATABASE_PORT=3306
NODE_ENV=development
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3000
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASSWORD=castellani
DATABASE_NAME=fabrica
DATABASE_PORT=3306
```

## 🛠️ Troubleshooting

### Problema: "Cannot find mysql command"
**Solução**: MySQL precisa estar no PATH ou use o caminho completo:
```powershell
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -pcastellani
```

### Problema: "Connection refused"
**Solução**: Verifique se o serviço MySQL está rodando:
```powershell
Get-Service MySQL80
# Se não estiver rodando:
Start-Service MySQL80
```

### Problema: "Access denied for user 'root'"
**Solução**: Verifique a senha. Deve ser `castellani` (minúsculas simples)

### Problema: "Database 'fabrica' doesn't exist"
**Solução**: Execute a importação novamente:
```powershell
$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
Get-Content "C:\Users\ENGENHARIA\Desktop\AmparoServicePRograma\backend\fabrica_full_dump_fixed.sql" | & $mysqlPath -u root -pcastellani
```

## 📈 Próximos Passos

1. ✅ Banco de dados configurado
2. ✅ Dependências instaladas
3. ⏳ Iniciar frontend e backend
4. ⏳ Testar as APIs
5. ⏳ Criar novos dados ou modificar dados de teste

## 📝 Arquivos de Configuração Atualizados

- ✅ `backend/.env` - Configuração do backend
- ✅ `frontend/amp_ser/.env.local` - Configuração do frontend
- ✅ `start-project.bat` - Script de inicialização
- ✅ `SETUP_COMPLETE.md` - Este arquivo

---

**🎯 Sistema pronto para uso!**
**Data**: 14 de Janeiro de 2026
**Versão**: 1.0.0

Para iniciar: Execute `start-project.bat` ou use os comandos manuais acima.
