#!/bin/bash
# Sistema POP - Comandos Úteis
# Execute estes comandos para gerenciar o Sistema POP

# ═══════════════════════════════════════════════════════════════════
# 🚀 INICIAR O SISTEMA
# ═══════════════════════════════════════════════════════════════════

# 1️⃣  Terminal 1 - BACKEND (servidor)
cd backend
node server.js

# 2️⃣  Terminal 2 - FRONTEND (se necessário)
cd frontend/amp_ser
npm run dev

# ═══════════════════════════════════════════════════════════════════
# 🛠️ SETUP (executar uma única vez)
# ═══════════════════════════════════════════════════════════════════

# Criar tabelas no banco de dados
cd backend
node setup_pop_tables.mjs

# Inserir dados de teste
node insert_pop_test_data.mjs

# ═══════════════════════════════════════════════════════════════════
# 🧪 TESTES
# ═══════════════════════════════════════════════════════════════════

# Testar todas as APIs
cd backend
node test_pop_apis.mjs

# ═══════════════════════════════════════════════════════════════════
# 📱 ACESSAR A PÁGINA
# ═══════════════════════════════════════════════════════════════════

# Local
http://localhost:3000/POP

# Remoto (substitua 192.168.0.143 pelo IP do seu servidor)
http://192.168.0.143:3000/POP

# ═══════════════════════════════════════════════════════════════════
# 🔍 VERIFICAÇÃO & DEBUGGING
# ═══════════════════════════════════════════════════════════════════

# Ver status do servidor
curl http://localhost:5000/health

# Listar todas as peças
curl http://localhost:5000/api/pop/pecas

# Listar processos de uma peça (substitua 1 pelo ID)
curl http://localhost:5000/api/pop/processos?pecaId=1

# Listar fotos de uma peça
curl http://localhost:5000/api/pop/fotos?pecaId=1

# ═══════════════════════════════════════════════════════════════════
# 🔐 BANCO DE DADOS
# ═══════════════════════════════════════════════════════════════════

# Conectar ao MySQL
mysql -h localhost -u root -p

# Ver tabelas do sistema POP
USE fabrica;
SHOW TABLES LIKE 'pop_%';

# Ver estrutura da tabela pop_peca
DESC pop_peca;

# Ver estrutura da tabela pop_processo
DESC pop_processo;

# Ver estrutura da tabela pop_foto
DESC pop_foto;

# Contar peças
SELECT COUNT(*) FROM pop_peca;

# Contar processos
SELECT COUNT(*) FROM pop_processo;

# Contar fotos
SELECT COUNT(*) FROM pop_foto;

# Deletar todas as peças (com cascata)
DELETE FROM pop_peca;
ALTER TABLE pop_peca AUTO_INCREMENT = 1;

# ═══════════════════════════════════════════════════════════════════
# 📊 GERENCIAMENTO DE PROCESSOS
# ═══════════════════════════════════════════════════════════════════

# Parar servidor (Windows)
Stop-Process -Name node -Force

# Parar servidor (Linux/Mac)
pkill -f "node server.js"

# Reiniciar servidor
pkill -f "node server.js"
node server.js

# ═══════════════════════════════════════════════════════════════════
# 📁 GERENCIAMENTO DE ARQUIVOS
# ═══════════════════════════════════════════════════════════════════

# Listar fotos enviadas
ls -la backend/CHAT_IMG/POP/

# Limpar pasta de fotos (CUIDADO!)
rm -rf backend/CHAT_IMG/POP/*

# Ver tamanho da pasta
du -sh backend/CHAT_IMG/POP/

# ═══════════════════════════════════════════════════════════════════
# 📝 BACKUP & RESTORE
# ═══════════════════════════════════════════════════════════════════

# Backup do banco de dados POP
mysqldump -h localhost -u root -p fabrica pop_peca pop_processo pop_foto > backup_pop.sql

# Restore do backup
mysql -h localhost -u root -p fabrica < backup_pop.sql

# Backup de fotos
tar -czf backup_pop_fotos.tar.gz backend/CHAT_IMG/POP/

# ═══════════════════════════════════════════════════════════════════
# 🔧 AMBIENTE
# ═══════════════════════════════════════════════════════════════════

# Ver versão do Node.js
node --version

# Ver versão do npm
npm --version

# Ver versão do MySQL
mysql --version

# Verificar variáveis de ambiente
cat .env

# ═══════════════════════════════════════════════════════════════════
# 📖 DOCUMENTAÇÃO
# ═══════════════════════════════════════════════════════════════════

# Abrir guia rápido
# POP_START.md

# Abrir guia completo
# POP_GUIDE.md

# Abrir features técnicas
# POP_FEATURES.md

# Abrir testes
# POP_TEST.md

# Abrir diagramas de arquitetura
# POP_ARQUITETURA.md

# ═══════════════════════════════════════════════════════════════════
# 🎯 FLUXO DE DESENVOLVIMENTO
# ═══════════════════════════════════════════════════════════════════

# 1. Iniciar desenvolvimento
cd backend && node server.js          # Terminal 1
cd frontend/amp_ser && npm run dev    # Terminal 2

# 2. Editar código
# frontend: src/app/POP/page.tsx
# backend: server.js (linhas 1007-1297)

# 3. Testar
node test_pop_apis.mjs

# 4. Verificar no navegador
# http://localhost:3000/POP

# 5. Verificar console
# DevTools > Console (F12)

# ═══════════════════════════════════════════════════════════════════
# 🚨 TROUBLESHOOTING
# ═══════════════════════════════════════════════════════════════════

# Erro: "Port 5000 already in use"
# Solução: Stop-Process -Name node -Force

# Erro: "Cannot find module"
# Solução: npm install (no diretório backend/frontend)

# Erro: "Connection refused"
# Solução: Verificar MySQL está rodando

# Erro: "Tabelas não existem"
# Solução: node setup_pop_tables.mjs

# Erro: "Nenhuma peça encontrada"
# Solução: node insert_pop_test_data.mjs

# Erro: "Fotos não carregam"
# Solução: Checar permissões backend/CHAT_IMG/POP/

# ═══════════════════════════════════════════════════════════════════
# 📊 ANÁLISE & MONITORAMENTO
# ═══════════════════════════════════════════════════════════════════

# Ver logs do servidor
tail -f server.log

# Ver processos Node rodando
ps aux | grep node

# Ver uso de memória
free -h

# Ver disco
df -h

# ═══════════════════════════════════════════════════════════════════
# 🎓 EXEMPLOS DE CURL (API Testing)
# ═══════════════════════════════════════════════════════════════════

# GET - Listar peças
curl http://localhost:5000/api/pop/pecas

# POST - Criar peça
curl -X POST http://localhost:5000/api/pop/pecas \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Nova Peça",
    "descricao": "Descrição",
    "status": "pendente"
  }'

# PUT - Atualizar peça
curl -X PUT http://localhost:5000/api/pop/pecas \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "nome": "Peça Atualizada",
    "descricao": "Nova descrição",
    "status": "em_processo"
  }'

# DELETE - Deletar peça
curl -X DELETE "http://localhost:5000/api/pop/pecas?id=1"

# POST - Criar processo
curl -X POST http://localhost:5000/api/pop/processos \
  -H "Content-Type: application/json" \
  -d '{
    "pecaId": 1,
    "nome": "Inspeção Visual",
    "descricao": "Verificar visualmente",
    "status": "nao_iniciado"
  }'

# ═══════════════════════════════════════════════════════════════════

# 💡 DICAS:
# - Sempre testar no backend antes de usar frontend
# - Verificar console do navegador (F12) para erros
# - Usar curl para testar APIs rapidamente
# - Fazer backup antes de grandes alterações
# - Ler logs do servidor para debug

# 📞 SUPORTE:
# - Erro no backend? Ver server.log
# - Erro no frontend? Ver DevTools Console
# - Erro no BD? Ver MySQL error log
# - Dúvida de uso? Ver POP_GUIDE.md

# ═══════════════════════════════════════════════════════════════════
