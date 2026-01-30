# Implementação de Campos OS (Ordem de Serviço) em Orçamentos

## 📋 Resumo das Alterações

Foi implementado um sistema de gerenciamento de OS (Ordem de Serviço) na página de ORÇAMENTOS, permitindo separar e exibir o código e nome da OS associada a cada orçamento.

## ✅ Alterações Realizadas

### 1. Frontend - Página ORÇAMENTOS (`frontend/amp_ser/src/app/ORCAMENTOS/page.tsx`)

#### Tipo Orcamento
- Adicionados campos opcionais `os_codigo` e `os_nome` ao tipo TypeScript

#### Estado do Componente
- Atualizado `formData` para incluir:
  - `os_codigo: ""`
  - `os_nome: ""`

#### Interface do Formulário
- Adicionada seção com 2 campos no modal de criação/edição:
  - **Código da OS**: Campo de texto para o código numérico (ex: 12345)
  - **Nome da OS**: Campo de texto para descrição (ex: Manutenção Equipamento X)
- Layout em grid 1fr 2fr para melhor organização visual

#### Exibição nos Cards
- **Com OS preenchida**: 
  - Título principal: "OS {codigo} - {nome}"
  - Subtítulo: "Orç: {numero}"
- **Sem OS**: Mantém exibição padrão com número do orçamento

#### Handlers Atualizados
- `handleSubmitForm`: Inclui `os_codigo` e `os_nome` no payload
- `handleEditClick`: Carrega valores de OS ao editar
- Reset de formulário: Limpa campos de OS

### 2. Backend - Server (`backend/server.js`)

#### POST /api/orcamentos
- Aceita novos campos: `os_codigo` e `os_nome`
- Query INSERT atualizada com as novas colunas
- Response JSON inclui os campos de OS

#### PUT /api/orcamentos/:id
- Aceita novos campos: `os_codigo` e `os_nome`
- Query UPDATE atualizada com as novas colunas
- Mantém valores existentes se não fornecidos

### 3. Banco de Dados

#### Script de Migração
Criados arquivos:
- `backend/add_os_columns_to_orcamentos.sql` (SQL puro)
- `backend/add_os_columns.mjs` (Node.js script)

#### Colunas Adicionadas
```sql
ALTER TABLE orcamentos ADD COLUMN os_codigo VARCHAR(50) NULL;
ALTER TABLE orcamentos ADD COLUMN os_nome VARCHAR(255) NULL;
CREATE INDEX idx_os_codigo ON orcamentos(os_codigo);
```

✅ **Status**: Colunas criadas com sucesso!

## 🎨 Design Visual

### Cards no Kanban
```
┌─────────────────────────────────────┐
│ OS 12345 - Manutenção Eq. X    📅  │
│ Orç: ORC-2026-001                   │
│                                     │
│ Cliente XPTO                        │
│ Fábrica ABC                         │
└─────────────────────────────────────┘
```

### Formulário
```
┌─────────────────────────────────────┐
│ NÚMERO DO ORÇAMENTO *               │
│ [ORC-2026-001                    ]  │
│                                     │
│ CÓDIGO DA OS    │ NOME DA OS        │
│ [12345        ] │ [Manutenção Eq. X]│
│                                     │
│ ...                                 │
└─────────────────────────────────────┘
```

## 📊 Fluxo de Dados

1. **Criação**: Usuário preenche OS no formulário → Backend salva → Exibido no card
2. **Edição**: Clica no card → Modal carrega OS → Atualiza → Salva no banco
3. **Exibição**: Backend retorna OS → Frontend verifica se existe → Renderiza título apropriado

## 🔍 Validações

- Campos OS são **opcionais**
- Aceita `null` ou string vazia
- Não há validação de formato (flexível para diferentes padrões)
- Índice criado no `os_codigo` para buscas futuras

## 📝 Notas Importantes

1. **Compatibilidade**: Orçamentos existentes sem OS continuam funcionando normalmente
2. **Flexibilidade**: OS pode ser preenchida a qualquer momento (criação ou edição)
3. **Performance**: Índice criado no código da OS para facilitar buscas futuras
4. **UX**: Exibição condicional - mostra OS quando disponível, senão mostra número tradicional

## 🚀 Próximos Passos Sugeridos

- [ ] Adicionar validação de formato para código da OS (se necessário)
- [ ] Implementar busca por código da OS
- [ ] Criar relatórios agrupados por OS
- [ ] Vincular OS com a página RelatorioIMG (já tem campo os_numero)

## ✨ Benefícios

✅ Melhor organização dos orçamentos por OS  
✅ Identificação visual rápida no Kanban  
✅ Rastreabilidade entre orçamentos e ordens de serviço  
✅ Preparação para integração com RelatorioIMG  
✅ Melhora no fluxo de trabalho da equipe
