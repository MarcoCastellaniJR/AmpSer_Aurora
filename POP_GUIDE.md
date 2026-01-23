# 📋 Guia - Sistema POP (Ponto de Operação)

## 🎯 O que é o Sistema POP?

O Sistema POP é um **checklist para componentes mecânicos** utilizado em **verificação manual para orçamentos e qualidade**. Funciona de forma similar ao sistema de "PEDIDOS", permitindo:

- ✅ **Gerenciar peças** com seus dados e status
- 🔧 **Adicionar processos necessários** para cada peça
- 📸 **Documentar com fotos** da verificação
- 📄 **Gerar relatórios** para impressão e análise

## 🚀 Como Funciona

### 1️⃣ Acessar a Página POP
- Navegue até a página **"POP"** no menu principal do sistema
- Você verá uma lista de peças disponíveis

### 2️⃣ Gerenciar Peças
Cada peça possui:
- **Nome**: Identificação da peça (ex: "Eixo Principal", "Rotor")
- **Descrição**: Detalhes sobre a peça
- **Status**: 
  - 🟡 `pendente` - Aguardando início
  - 🟠 `em_processo` - Está sendo verificada
  - 🟢 `concluida` - Verificação completa
  - 🔴 `rejeitada` - Não passou na verificação

### 3️⃣ Adicionar Processos
Para cada peça, você pode listar os processos que ela necessita:

**Exemplo de Processos:**
- Limpeza e inspeção visual
- Medição dimensional
- Teste de resistência
- Tratamento de superfície
- Montagem final

**Status dos Processos:**
- 🟣 `nao_iniciado` - Ainda não começou
- 🟠 `em_andamento` - Sendo executado
- 🟢 `concluido` - Concluído com sucesso
- 🔴 `falha` - Falhou ou rejeição

### 4️⃣ Documentar com Fotos
Adicione fotos da verificação para:
- 📸 Documentação visual do estado
- 🔍 Referência para auditorias
- 📋 Comprovação de verificação manual

## 📊 Fluxo de Uso Típico

```
1. Selecionar Peça
   ↓
2. Atualizar dados da peça
   ↓
3. Adicionar processos necessários
   ↓
4. Fotografar durante a verificação
   ↓
5. Marcar processos como concluídos
   ↓
6. Salvar status final da peça
   ↓
7. Gerar relatório para impressão
```

## 🔧 APIs Disponíveis

### Peças
- **GET** `/api/pop/pecas` - Listar todas as peças
- **POST** `/api/pop/pecas` - Criar nova peça
- **PUT** `/api/pop/pecas` - Atualizar peça
- **DELETE** `/api/pop/pecas` - Deletar peça

### Processos
- **GET** `/api/pop/processos?pecaId=X` - Listar processos de uma peça
- **POST** `/api/pop/processos` - Criar novo processo
- **PUT** `/api/pop/processos` - Atualizar processo
- **DELETE** `/api/pop/processos` - Deletar processo

### Fotos
- **GET** `/api/pop/fotos?pecaId=X` - Listar fotos de uma peça
- **POST** `/api/pop/fotos` - Upload de foto (multipart/form-data)
- **DELETE** `/api/pop/fotos` - Deletar foto

## 📁 Estrutura do Banco de Dados

### Tabela: `pop_peca`
```sql
id (PRIMARY KEY)
os_id (INT, NULLABLE)
nome (VARCHAR 255)
descricao (TEXT, NULLABLE)
status (ENUM: pendente, em_processo, concluida, rejeitada)
criado_em (TIMESTAMP)
atualizado_em (TIMESTAMP)
```

### Tabela: `pop_processo`
```sql
id (PRIMARY KEY)
peca_id (FOREIGN KEY → pop_peca)
nome (VARCHAR 255)
descricao (TEXT, NULLABLE)
status (ENUM: nao_iniciado, em_andamento, concluido, falha)
observacao (TEXT, NULLABLE)
criado_em (TIMESTAMP)
atualizado_em (TIMESTAMP)
```

### Tabela: `pop_foto`
```sql
id (PRIMARY KEY)
peca_id (FOREIGN KEY → pop_peca)
descricao (VARCHAR 255)
url (VARCHAR 500)
criado_em (TIMESTAMP)
```

## 🛠️ Instalação e Setup

### 1️⃣ Criar Tabelas no Banco de Dados
```bash
cd backend
node setup_pop_tables.mjs
```

### 2️⃣ Inserir Dados de Teste (Opcional)
```bash
node insert_pop_test_data.mjs
```

### 3️⃣ Frontend já está pronto em:
```
src/app/POP/page.tsx
```

## 📸 Exemplo de Uso Prático

### Cenário: Verificação de Eixo para Orçamento

1. **Criar Peça**
   - Nome: "Eixo XY-2000"
   - Descrição: "Eixo para máquina de usinagem, material aço inox"

2. **Adicionar Processos**
   - "Inspeção visual" → Nao Iniciado
   - "Medição (L, Ø)" → Nao Iniciado
   - "Teste de tolerância" → Nao Iniciado

3. **Documentar**
   - Foto 1: "Vista geral do eixo"
   - Foto 2: "Detalhe do acabamento"
   - Foto 3: "Resultado das medições"

4. **Registrar Processamento**
   - Marcar "Inspeção visual" como Concluído ✅
   - Marcar "Medição" como Concluído ✅
   - Marcar "Teste de tolerância" como Concluído ✅
   - Marcar peça como "Concluída" ✅

5. **Gerar Relatório**
   - Imprimir checklist com fotos
   - Anexar ao orçamento

## 🎨 Interface - Componentes

A página POP possui 3 seções principais:

### 1️⃣ Dados da Peça
- Input para nome
- Textarea para descrição
- Dropdown para status
- Botão "Salvar Dados da Peça"

### 2️⃣ Processos Necessários
- Formulário para adicionar processos
- Card para cada processo com:
  - Nome e descrição
  - Dropdown de status
  - Botões: Editar, Excluir
- Cores indicam status:
  - 🟢 Verde: Concluído
  - 🟠 Laranja: Em andamento
  - 🔴 Vermelho: Falha/Rejeitado
  - ⚪ Cinza: Não iniciado

### 3️⃣ Fotos da Verificação
- Upload de imagem (aceita JPG, PNG, etc)
- Input para descrição da foto
- Grid de miniaturas
- Botão para deletar cada foto

## 🖨️ Impressão e Relatórios

O sistema foi projetado para ser **amigável à impressão**:

- ✅ Cores de status visíveis na impressão
- ✅ Layout responsivo
- ✅ Fotos em miniatura
- ✅ Informações estruturadas

**Para imprimir:**
1. Abra a página POP no navegador
2. Pressione `Ctrl + P` (ou Cmd + P no Mac)
3. Selecione "Salvar como PDF" ou "Imprimir"

## 🔗 Integração com Outras Funcionalidades

O Sistema POP pode ser integrado com:
- **PEDIDOS_COMPRA**: Referenciar peças verificadas em pedidos
- **RELATORIOS**: Anexar checklist POP aos relatórios técnicos
- **ERP**: Sincronizar dados de peças verificadas

## ❓ Dúvidas Frequentes

**P: Posso adicionar múltiplas fotos de um mesmo processo?**
R: Atualmente, as fotos são adicionadas à peça como um todo. Futuramente, pode-se adicionar fotos por processo.

**P: Posso deletar uma peça se ela tiver processos?**
R: Sim, ao deletar a peça, todos os processos e fotos associadas serão deletados automaticamente (CASCADE).

**P: As fotos são armazenadas no servidor?**
R: Sim, no diretório `/backend/CHAT_IMG/POP/`. Um backup é recomendado.

**P: Posso exportar o checklist como Excel?**
R: No momento, você pode imprimir como PDF. Exportação Excel será adicionada em breve.

---

## 📞 Suporte

Para dúvidas ou problemas, verifique:
- O servidor está rodando? `node server.js`
- O banco de dados está acessível?
- As tabelas foram criadas? `node setup_pop_tables.mjs`
