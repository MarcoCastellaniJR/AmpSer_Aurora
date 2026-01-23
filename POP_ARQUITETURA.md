# 🎯 Sistema POP - Diagrama de Fluxo e Arquitetura

## 📊 Arquitetura Geral

```
┌─────────────────────────────────────────────────────────────────┐
│                        USUÁRIO FINAL                             │
│                   (Navegador / Desktop)                          │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTP/REST
                         ▼
        ┌────────────────────────────────────┐
        │   Frontend (React/Next.js)          │
        │  src/app/POP/page.tsx              │
        │  ────────────────────────         │
        │  • Seletor de Peças                │
        │  • Dados da Peça                   │
        │  • Gerenciamento Processos         │
        │  • Upload de Fotos                 │
        └────────────────┬────────────────────┘
                         │
                         │ API Calls
                         ▼
        ┌────────────────────────────────────┐
        │  Backend (Node.js/Express)         │
        │  server.js (linhas 1007-1297)     │
        │  ────────────────────────────      │
        │  • GET/POST/PUT/DELETE /pecas     │
        │  • GET/POST/PUT/DELETE /processos│
        │  • GET/POST/DELETE /fotos        │
        │  • Upload com Multer              │
        └────────────────┬────────────────────┘
                         │
                         │ SQL
                         ▼
        ┌────────────────────────────────────┐
        │  MySQL Database (fabrica)          │
        │  ────────────────────────────      │
        │  • pop_peca                        │
        │  • pop_processo                    │
        │  • pop_foto                        │
        └────────────────┬────────────────────┘
                         │
                         │ Arquivo
                         ▼
        ┌────────────────────────────────────┐
        │  Sistema de Arquivos               │
        │  backend/CHAT_IMG/POP/             │
        │  ────────────────────────────      │
        │  • Fotos de verificação            │
        │  • Nomes únicos com timestamp      │
        └────────────────────────────────────┘
```

---

## 🔄 Fluxo de Dados - Criação de Peça

```
                                USUÁRIO
                                  │
                                  │ Preenche formulário
                                  ▼
                    ┌─────────────────────────┐
                    │  Nome: "Eixo Principal" │
                    │  Descrição: "..."       │
                    │  Status: "pendente"     │
                    └─────────────┬───────────┘
                                  │
                                  │ Clica "Salvar"
                                  ▼
                    ┌─────────────────────────┐
                    │  Validação Frontend     │
                    │  ✓ Nome obrigatório?   │
                    │  ✓ Descricao ok?       │
                    └─────────────┬───────────┘
                                  │
                                  │ POST /api/pop/pecas
                                  ▼
                    ┌─────────────────────────┐
                    │  Backend Express        │
                    │  ✓ Validação entrada    │
                    │  ✓ Checar permissões   │
                    └─────────────┬───────────┘
                                  │
                                  │ INSERT
                                  ▼
                    ┌─────────────────────────┐
                    │  MySQL pop_peca         │
                    │  id: 5                  │
                    │  nome: "Eixo Principal" │
                    │  status: "pendente"     │
                    └─────────────┬───────────┘
                                  │
                                  │ { id: 5 }
                                  ▼
                    ┌─────────────────────────┐
                    │  Frontend               │
                    │  Reload pecas           │
                    │  Mostra nova peça       │
                    └─────────────┬───────────┘
                                  │
                                  │ Alert: "Sucesso!"
                                  ▼
                                USUÁRIO
```

---

## 🔄 Fluxo de Dados - Upload de Foto

```
                              USUÁRIO
                                │
                    ┌───────────┴───────────┐
                    │                       │
            Seleciona Arquivo        Escreve Descrição
                    │                       │
                    └───────────┬───────────┘
                                │
                        Clica "Upload"
                                │
                                ▼
                    ┌──────────────────────┐
                    │ Validação Frontend   │
                    │ ✓ Arquivo existe?    │
                    │ ✓ Descricao ok?      │
                    └──────────┬───────────┘
                                │
                    POST /api/pop/fotos
                    (multipart/form-data)
                                │
                                ▼
                    ┌──────────────────────┐
                    │ Backend - Multer     │
                    │ • Parse arquivo      │
                    │ • Valida entrada     │
                    └──────────┬───────────┘
                                │
                    ┌───────────┴──────────┐
                    │                      │
            Salva em Disco      Insere em BD
                    │                      │
        /CHAT_IMG/POP/        mysql INSERT
        peca_1_123456789       pop_foto
                    │                      │
                    └───────────┬──────────┘
                                │
                                ▼
                    ┌──────────────────────┐
                    │ Response: { id, url }│
                    └──────────┬───────────┘
                                │
                                ▼
                    ┌──────────────────────┐
                    │ Frontend             │
                    │ • Add foto à galeria │
                    │ • Mostra miniatura   │
                    └──────────┬───────────┘
                                │
                                ▼
                            USUÁRIO
```

---

## 📊 Estado da Peça vs Processo

```
┌─────────────────────────────────────────────────────────────┐
│  PEÇA: "Eixo Principal"                                     │
│  Status: em_processo 🟠                                      │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  PROCESSOS NECESSÁRIOS:                                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ✅ 1. Inspeção Visual                    [concluido] │  │
│  │    Status: 🟢 Concluído                             │  │
│  │    Obs: Sem defeitos aparentes                      │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ⏳ 2. Medição Dimensional              [em_andamento] │  │
│  │    Status: 🟠 Em Andamento                          │  │
│  │    Obs: Medindo diâmetros                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ⭕ 3. Teste de Resistência             [nao_iniciado]│  │
│  │    Status: ⚪ Não Iniciado                          │  │
│  │    Obs: Aguardando conclusão da medição             │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  FOTOS:                                                     │
│  📸 Vista geral         | 📸 Detalhe acabamento             │
│  📸 Resultado medição                                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Estrutura de Banco de Dados

```
pop_peca (Peças para verificação)
├── id (PK)
├── os_id (FK → os)
├── nome VARCHAR(255)
├── descricao TEXT
├── status ENUM
├── criado_em
└── atualizado_em
    │
    ├──► pop_processo (1:N)
    │    ├── id (PK)
    │    ├── peca_id (FK)
    │    ├── nome VARCHAR(255)
    │    ├── descricao TEXT
    │    ├── status ENUM
    │    ├── observacao TEXT
    │    ├── criado_em
    │    └── atualizado_em
    │
    └──► pop_foto (1:N)
         ├── id (PK)
         ├── peca_id (FK)
         ├── descricao VARCHAR(255)
         ├── url VARCHAR(500)
         └── criado_em
```

---

## 🔄 Ciclo de Vida de Uma Peça

```
                         CRIAÇÃO
                            │
                            ▼
                    ┌───────────────┐
                    │   PENDENTE    │ Status: pendente 🟡
                    │   (Novo)      │ Processos: Não iniciado
                    └───────┬───────┘
                            │
                    Inicia verificação
                            │
                            ▼
                    ┌───────────────┐
                    │ EM PROCESSO   │ Status: em_processo 🟠
                    │ (Verificando) │ Processos: Em andamento
                    └───────┬───────┘
                            │
                   ┌────────┴────────┐
                   │                 │
            Tudo OK?            Encontrou problema?
                   │                 │
                   │                 ▼
                   │         ┌───────────────┐
                   │         │   REJEITADA   │
                   │         │  (Falha)      │
                   │         └───────────────┘
                   │
                   ▼
            ┌───────────────┐
            │   CONCLUÍDA   │ Status: concluida 🟢
            │   (OK)        │ Processos: Concluído
            └───────┬───────┘
                    │
            Guardar/Arquivar
                    │
                    ▼
                  ARQUIVO
```

---

## 🧪 Fluxo de Testes

```
START
  │
  ├─ 1. Setup de Tabelas
  │  └─ node setup_pop_tables.mjs ✅
  │
  ├─ 2. Inserir Dados de Teste
  │  └─ node insert_pop_test_data.mjs ✅
  │
  ├─ 3. Iniciar Servidor
  │  └─ node server.js ✅
  │
  ├─ 4. Testar APIs
  │  ├─ GET /api/pop/pecas ✅
  │  ├─ GET /api/pop/processos ✅
  │  └─ GET /api/pop/fotos ✅
  │
  ├─ 5. Acessar Frontend
  │  └─ http://localhost:3000/POP ✅
  │
  ├─ 6. Testar Funcionalidades
  │  ├─ Criar peça ✅
  │  ├─ Adicionar processo ✅
  │  ├─ Upload foto ✅
  │  ├─ Editar ✅
  │  └─ Deletar ✅
  │
  └─ 7. Imprimir/PDF ✅

SUCCESS ✅
```

---

## 🔐 Fluxo de Segurança

```
INPUT (Usuário)
    │
    ▼
┌─────────────────────────────┐
│ Frontend Validation         │
│ • Campo obrigatório?        │
│ • Formato correto?          │
│ • Tamanho válido?           │
└──────────┬──────────────────┘
           │ ❌ Inválido? Mostrar erro
           │ ✅ Válido? Continuar
           ▼
┌─────────────────────────────┐
│ Send to Backend             │
│ (HTTPS em produção)         │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│ Backend Validation          │
│ • Verificar auth            │
│ • Validar novamente         │
│ • SQL injection check       │
│ • Rate limiting             │
└──────────┬──────────────────┘
           │ ❌ Inválido? Erro 400
           │ ✅ Válido? Continuar
           ▼
┌─────────────────────────────┐
│ Database Query              │
│ • Prepared statements       │
│ • Foreign keys              │
│ • Constraints               │
└──────────┬──────────────────┘
           │
           ▼
       DATABASE
```

---

## 📱 Responsividade - Layout

```
DESKTOP (1200px+)              TABLET (768-1199px)        MOBILE (<768px)
┌──────────────────────┐      ┌─────────────────┐       ┌──────────┐
│ [Voltar] Título      │      │ [V] Título      │       │ [V] POP  │
├──────────────────────┤      ├─────────────────┤       ├──────────┤
│ Selector: [Peça ▼]   │      │ [Peça ▼]        │       │ [Peça ▼] │
├──────────────────────┤      ├─────────────────┤       ├──────────┤
│ 📦 Dados Peça        │      │ 📦 Dados        │       │ 📦 Dados │
│  Nome: [____]        │      │  [____]         │       │  [_____] │
│  Desc: [_________]   │      │  [______]       │       │  [_____] │
├──────────────────────┤      ├─────────────────┤       ├──────────┤
│ 🔧 Processos    🔧   │      │ 🔧 Processos    │       │ 🔧 Proc. │
│ [Processo 1] [E][X]  │      │ [Proc 1] [E][X] │       │ [P1][E]  │
│ [Processo 2] [E][X]  │      │ [Proc 2] [E][X] │       │ [P2][E]  │
├──────────────────────┤      ├─────────────────┤       ├──────────┤
│ 📸 Fotos (3 colunas) │      │ 📸 Fotos (2)    │       │ 📸 Fotos │
│ [T1] [T2] [T3]       │      │ [T1] [T2]       │       │ [T1]     │
│ [T4] [T5]            │      │ [T3]            │       │ [T2]     │
└──────────────────────┘      └─────────────────┘       └──────────┘
```

---

## ✅ Validação de Dados

```
Frontend                          Backend
─────────────────────────────────────────────
Nome:
  ✓ Não vazio                      ✓ Não vazio
  ✓ Max 255 chars                  ✓ Max 255 chars
  ✓ Sem SQL injection              ✓ Prepared statement

Descrição:
  ✓ Pode ser vazio                 ✓ Pode ser null
  ✓ Sem tags HTML                  ✓ Prepared statement

Status:
  ✓ Enum válido                    ✓ Enum válido
  ✓ Dropdown fixo                  ✓ Double check

Foto:
  ✓ Tipo válido (JPG, PNG)         ✓ MIME check
  ✓ Max 5MB                        ✓ File size check
  ✓ Não vazio                      ✓ Validação completa
```

---

## 🎯 Casos de Uso - Fluxos

### Caso 1: Verificação de Qualidade
```
START
  │
  ├─ Recebe peça para verificação
  │
  ├─ Abre página POP
  │
  ├─ Cria/Seleciona peça
  │  └─ "Eixo para Motor AB-100"
  │
  ├─ Adiciona processos
  │  ├─ Inspeção Visual
  │  ├─ Medição Dimensional
  │  └─ Teste de Resistência
  │
  ├─ Fotografa cada etapa
  │  ├─ Foto do estado geral
  │  ├─ Foto das medições
  │  └─ Foto do teste
  │
  ├─ Marca processos como concluído
  │  └─ Status: 🟢 Concluído
  │
  ├─ Atualiza status final da peça
  │  └─ Peça: 🟢 Concluída
  │
  ├─ Imprime PDF do checklist
  │
  └─ Arquiva para auditoria
```

### Caso 2: Auditoria Posterior
```
START
  │
  ├─ Gerente precisa revisar verificação
  │
  ├─ Abre página POP
  │
  ├─ Seleciona peça específica
  │
  ├─ Revisa:
  │  ├─ Dados da peça ✅
  │  ├─ Processos realizados ✅
  │  ├─ Status de cada processo ✅
  │  └─ Fotos de documentação ✅
  │
  ├─ Tira conclusões
  │
  ├─ Exporta/Imprime relatório
  │
  └─ Arquiva resultado
```

---

## 📈 Estatísticas de Implementação

```
┌──────────────────────────────────────┐
│  Frontend                            │
├──────────────────────────────────────┤
│ • Arquivo: page.tsx                 │
│ • Linhas: 418                        │
│ • Componentes: 2 (POP + PecaCard)   │
│ • Estados: 15+ hooks                │
│ • Funcionalidades: 8+                │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│  Backend                             │
├──────────────────────────────────────┤
│ • Arquivo: server.js                │
│ • Linhas: 290+ (adicionadas)        │
│ • Endpoints: 9 (3 x 3)              │
│ • Tabelas: 3                         │
│ • Relações: 6 (FKs)                 │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│  Banco de Dados                      │
├──────────────────────────────────────┤
│ • Tabelas: 3 (pop_*)                │
│ • Colunas: 23                        │
│ • Índices: 3                         │
│ • Constraints: 6                     │
│ • Relacionamentos: 2 (1:N)          │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│  Documentação                        │
├──────────────────────────────────────┤
│ • Arquivos: 5+ documentos           │
│ • Guias: 4 (Start, Guide, Test, Features) │
│ • Scripts: 3 (Setup, Test, Insert) │
│ • Linhas: 1000+                      │
└──────────────────────────────────────┘
```

---

## 🎯 Fluxo de Erro - Exemplo

```
Usuário tenta criar peça com nome vazio

                    Frontend
                       │
                       ▼
        ┌─────────────────────────┐
        │ Validação Frontend      │
        │ Nome obrigatório? NÃO   │
        └─────────────┬───────────┘
                      │
        "❌ Nome da peça é obrigatório"
                      │
                      ▼
            Não envia para backend
            Espera usuário preencher


Usuário tenta enviar foto muito grande (>5MB)

                    Frontend
                       │
                       ▼
        ┌─────────────────────────┐
        │ Validação Frontend      │
        │ Tamanho < 5MB? NÃO      │
        └─────────────┬───────────┘
                      │
        "❌ Arquivo muito grande"
                      │
                      ▼
            Não envia arquivo
            Solicita arquivo menor


Banco de dados recusa INSERT (integridade)

                    Backend
                       │
                       ▼
        ┌─────────────────────────┐
        │ MySQL Query             │
        │ Erro: FK inválida       │
        └─────────────┬───────────┘
                      │
        response.status(500)
        { error: "Erro ao criar..." }
                      │
                      ▼
                    Frontend
                       │
                       ▼
        "❌ Erro ao criar peça"
```

---

**Diagrama criado para documentar e facilitar compreensão do Sistema POP**

Data: 22/01/2026 | Versão: 1.0
