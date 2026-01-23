# 🧪 Teste Rápido do Sistema POP

## ✅ Pré-requisitos
- [ ] Servidor rodando (`node server.js`)
- [ ] Frontend pronto (`npm run dev`)
- [ ] Banco de dados MySQL conectado
- [ ] Tabelas criadas (`node setup_pop_tables.mjs`)
- [ ] Dados de teste inseridos (`node insert_pop_test_data.mjs`)

## 🚀 Passo a Passo de Teste

### 1. Testar API de Peças

#### GET - Listar peças
```bash
curl http://localhost:5000/api/pop/pecas
```
✅ Esperado: Array JSON com peças

#### POST - Criar peça
```bash
curl -X POST http://localhost:5000/api/pop/pecas \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Peça de Teste 2",
    "descricao": "Segunda peça para teste",
    "status": "pendente"
  }'
```
✅ Esperado: `{ id: <novo_id>, message: "Peça criada com sucesso" }`

#### PUT - Atualizar peça
```bash
curl -X PUT http://localhost:5000/api/pop/pecas \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "nome": "Eixo Principal - Atualizado",
    "descricao": "Descrição atualizada",
    "status": "em_processo"
  }'
```
✅ Esperado: `{ message: "Peça atualizada com sucesso" }`

### 2. Testar API de Processos

#### GET - Listar processos
```bash
curl "http://localhost:5000/api/pop/processos?pecaId=1"
```
✅ Esperado: Array JSON com processos da peça 1

#### POST - Criar processo
```bash
curl -X POST http://localhost:5000/api/pop/processos \
  -H "Content-Type: application/json" \
  -d '{
    "pecaId": 1,
    "nome": "Teste Visual",
    "descricao": "Inspeção visual rápida",
    "status": "nao_iniciado",
    "observacao": "Usar lupa 10x"
  }'
```
✅ Esperado: `{ id: <novo_id>, message: "Processo criado com sucesso" }`

#### PUT - Atualizar status do processo
```bash
curl -X PUT http://localhost:5000/api/pop/processos \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "nome": "Acabamento",
    "descricao": "Acabamento superficial",
    "status": "concluido",
    "observacao": "Usar lixadeira"
  }'
```
✅ Esperado: `{ message: "Processo atualizado com sucesso" }`

### 3. Testar Frontend

1. Abra o navegador em `http://localhost:3000/POP`
2. Você deve ver:
   - ✅ Botão "Voltar"
   - ✅ Título "Verificação POP - Checklist de Peças"
   - ✅ Selector dropdown com peças
   - ✅ Card da peça com seções:
     - 📦 Dados da Peça
     - 🔧 Processos Necessários
     - 📸 Fotos da Verificação

### 4. Testar Interações no Frontend

#### Editar Dados da Peça
1. Clique no input de nome
2. Modifique o nome para "Eixo Teste - Modificado"
3. Clique "Salvar Dados da Peça"
4. ✅ Esperado: Alert de sucesso

#### Adicionar Processo
1. Digite "Teste de Dureza" no input de nome
2. Digite "Teste Brinell" na descrição
3. Selecione status "nao_iniciado"
4. Clique "➕ Adicionar"
5. ✅ Esperado: Novo processo aparece na lista

#### Atualizar Status do Processo
1. Selecione o dropdown de status de um processo
2. Mude para "em_andamento"
3. ✅ Esperado: Cor muda para laranja

#### Editar Processo
1. Clique "Editar" em um processo
2. Modifique o nome
3. Clique "✏️ Atualizar"
4. ✅ Esperado: Processo atualizado na lista

#### Upload de Foto
1. Clique no input de seleção de arquivo
2. Selecione uma imagem (JPG, PNG)
3. Digite descrição da foto
4. Clique "Upload"
5. ✅ Esperado: Foto aparece na grid

### 5. Testar Exclusão

#### Deletar Processo
1. Clique "Excluir" em um processo
2. Confirme a exclusão
3. ✅ Esperado: Processo desaparece da lista

#### Deletar Foto
1. Clique "Excluir" em uma foto
2. Confirme a exclusão
3. ✅ Esperado: Foto desaparece da grid

## 🔍 Verificação de Erros

### Logs do Servidor
```bash
# Verifique se aparecem mensagens como:
# ✅ Peça criada: ID 1
# 🔧 Processos da peça 1: 3 encontrados
# 📸 Fotos da peça 1: 1 encontrada
```

### Console do Frontend
Abra DevTools (F12) e verifique console por:
- ❌ Erros de conexão
- ✅ Mensagens de sucesso
- Dados sendo carregados

## 📊 Resultado Final Esperado

Após completar todos os testes:

- [ ] API GET retorna peças
- [ ] API POST cria peças
- [ ] API PUT atualiza peças
- [ ] API DELETE remove peças
- [ ] Frontend carrega com dados
- [ ] Processos podem ser gerenciados
- [ ] Fotos podem ser enviadas
- [ ] Status são atualizados
- [ ] Interface responde bem
- [ ] Nenhum erro no console

## 🎯 Teste de Impressão

1. Abra página POP no navegador
2. Pressione `Ctrl + P`
3. Selecione "Salvar como PDF"
4. Verifique:
   - ✅ Cores preservadas
   - ✅ Layout correto
   - ✅ Texto legível
   - ✅ Fotos aparecem

---

**Status:** ✅ Sistema POP Pronto para Uso!
