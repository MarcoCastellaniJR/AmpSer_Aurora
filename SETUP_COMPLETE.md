# 🚀 Amparo Service - Setup Concluído

## ✅ O que foi feito

### 1. **Banco de Dados MySQL**
- ✓ MySQL 8.0 instalado
- ✓ Banco de dados `fabrica` criado e configurado
- ✓ Tabelas criadas:
  - `chat_message` - Mensagens de chat das OS
  - `pedido_compra` - Pedidos de compra
  - `pedido_item` - Itens dos pedidos
  - `os` - Ordens de serviço
  - `processo` - Processos
  - `peca` - Peças
  - `funcionarios` - Funcionários

**Credenciais:**
- Host: `localhost`
- User: `root`
- Password: `Castellani8824!!`
- Port: `3306`

### 2. **Backend Node.js**
- ✓ Dependências instaladas (`mysql2`, `pdf-lib`)
- ✓ Arquivo `.env` criado com configurações
- ✓ Pronto para rodar

### 3. **Frontend Next.js**
- ✓ Dependências instaladas (382 pacotes)
- ✓ Arquivo `.env.local` criado
- ✓ Pronto para desenvolvimento

### 4. **Dados de Teste**
O banco foi populado com dados de exemplo:
- 5 Ordens de Serviço (OS-2026-001 a OS-2026-005)
- 3 Pedidos de Compra
- 4 Itens de Pedido com detalhes completos
- 5 Funcionários

## 🚀 Como rodar o projeto

### Opção 1: Usando o script batch (Recomendado para Windows)
```bash
start-project.bat
```

Isso abrirá 2 janelas:
1. Backend em `http://localhost:5000` (ou conforme configurado)
2. Frontend em `http://localhost:3000`

### Opção 2: Manualmente

#### Terminal 1 - Backend
```bash
cd backend
node teste.js
```

#### Terminal 2 - Frontend
```bash
cd frontend\amp_ser
npm run dev
```

## 📝 Configurações

### Variáveis de Ambiente

**Backend (.env):**
```
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASSWORD=Castellani8824!!
DATABASE_NAME=fabrica
DATABASE_PORT=3306
NODE_ENV=development
```

**Frontend (.env.local):**
```
NEXT_PUBLIC_API_URL=http://localhost:3000
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASSWORD=Castellani8824!!
DATABASE_NAME=fabrica
DATABASE_PORT=3306
```

## 🔍 Verificação do Setup

### Testar conexão com MySQL
```bash
mysql -u root -pCastellani8824!! -e "USE fabrica; SHOW TABLES;"
```

### Consultar dados
```bash
mysql -u root -pCastellani8824!! -e "USE fabrica; SELECT * FROM os;"
```

## 📊 Estrutura do Banco

### Tabela: pedido_item
```sql
- id (INT, PK)
- pedido_id (INT, FK → pedido_compra)
- nome (VARCHAR)
- descricao (VARCHAR)
- medida_final (VARCHAR)
- medida_sobremetal (VARCHAR)
- material (VARCHAR)
- observacao (TEXT)
- processo_link (VARCHAR)
- imagem (VARCHAR)
- quantidade (DECIMAL)
- preco (DECIMAL)
- status (ENUM: aguardando, cotado, pedido, entregue, nao tem)
- ativo (TINYINT)
- data_prevista_compra (DATE)
- data_compra_efetivada (DATE)
- data_prevista_entrega (DATE)
- criado_em (TIMESTAMP)
```

## ⚠️ Observações Importantes

1. **Senha MySQL**: `Castellani8824!!` - Guarde em local seguro
2. **Porta MySQL**: `3306` (padrão)
3. **Vulnerabilidades NPM Frontend**: 2 vulnerabilidades (1 high, 1 critical)
   - Para corrigir: `npm audit fix --force` (dentro de `frontend\amp_ser`)
4. **Dados de Teste**: Os dados de exemplo estão no banco e podem ser deletados

## 🛠️ Próximos Passos

1. Verificar a configuração das APIs no frontend
2. Revisar os arquivos de rota em `frontend/amp_ser/src/app/api/`
3. Configurar variáveis de ambiente adicionais conforme necessário
4. Realizar testes de conexão com o banco
5. Revisar as vulnerabilidades do npm e atualizar dependências conforme necessário

## 📞 Suporte

Em caso de problemas:
- Verifique se MySQL está rodando: `Services > MySQL80`
- Verifique a porta 3306: `netstat -ano | findstr 3306`
- Verifique as credenciais do .env
- Consulte os logs do console para mais detalhes

---

**Status**: ✅ Pronto para desenvolvimento e testes
**Data Setup**: 2026-01-14
