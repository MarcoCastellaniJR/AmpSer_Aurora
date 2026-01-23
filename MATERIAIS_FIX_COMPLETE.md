# MATERIAIS PARA COMPRA - FIX COMPLETO ✅

## Problema Relatado
1. ❌ Quantidade não estava sendo salva
2. ❌ Nome (de itens adicionados manualmente) não estava sendo salvo
3. ❌ Dados não estavam sendo recuperados ao recarregar a página

## Causa Raiz
A tabela `relatorio_materiais_compra` no banco de dados não possuía as colunas necessárias:
- `nome` - para armazenar o nome de materiais adicionados manualmente
- `quantidade` - para armazenar a quantidade de cada material
- `is_manual` - para diferenciar materiais adicionados manualmente vs. gerados automaticamente

## Solução Implementada

### 1. Migração do Banco de Dados ✅
**Arquivo**: `backend/scripts/migrate_materiais_columns.cjs`

Adicionadas as seguintes colunas à tabela `relatorio_materiais_compra`:
```sql
ALTER TABLE relatorio_materiais_compra 
ADD COLUMN nome VARCHAR(255) NULL AFTER secao;

ALTER TABLE relatorio_materiais_compra 
ADD COLUMN quantidade INT DEFAULT 1 AFTER material;

ALTER TABLE relatorio_materiais_compra 
ADD COLUMN is_manual TINYINT(1) DEFAULT 0 AFTER quantidade;

-- Também tornamos a coluna secao nullable
ALTER TABLE relatorio_materiais_compra 
MODIFY COLUMN secao VARCHAR(255) NULL;
```

**Status**: ✅ Migração executada com sucesso

### 2. Backend - Route Handler (POST) ✅
**Arquivo**: `frontend/amp_ser/src/app/api/relatorios/route.ts` (linhas 388-397)

**Atualização**: INSERT agora inclui todas as colunas necessárias:
```typescript
INSERT INTO relatorio_materiais_compra 
  (relatorio_id, secao, nome, medidas, material, quantidade, is_manual)
VALUES (?, ?, ?, ?, ?, ?, ?)

// Valores:
[
  relatorioId, 
  secao || null,      // Secao (automático) ou null
  nome || null,       // Nome (manual) ou null
  medidas || '',      // Medidas
  material || '',     // Material
  quantidade || 1,    // Quantidade (padrão: 1)
  isManual ? 1 : 0    // Flag manual/automático
]
```

### 3. Backend - Route Handler (PUT) ✅
**Arquivo**: `frontend/amp_ser/src/app/api/relatorios/route.ts` (linhas 587-596)

**Atualização**: DELETE e re-INSERT com todas as colunas:
```typescript
// Deletar materiais antigos
DELETE FROM relatorio_materiais_compra WHERE relatorio_id = ?

// Re-inserir com todos os campos
INSERT INTO relatorio_materiais_compra 
  (relatorio_id, secao, nome, medidas, material, quantidade, is_manual)
VALUES (?, ?, ?, ?, ?, ?, ?)
```

### 4. Backend - Route Handler (GET) ✅
**Arquivo**: `frontend/amp_ser/src/app/api/relatorios/route.ts` (linhas 167-169)

**Atualização**: SELECT agora busca todas as colunas explicitamente:
```typescript
SELECT id, relatorio_id, secao, nome, medidas, material, quantidade, is_manual, created_at 
FROM relatorio_materiais_compra 
WHERE relatorio_id = ?
```

### 5. Frontend - Mapeamento de Dados ✅
**Arquivo**: `frontend/amp_ser/src/app/RELATORIOS/page.tsx` (linhas 265-277)

**Atualização**: Mapeamento explícito com conversão snake_case → camelCase:
```typescript
setMateriaisPraCompra(data.materiaisPraCompra.map((m: any) => ({ 
  id: m.isManual || m.is_manual ? m.id : buildMaterialId(m.secao || ''),
  secao: m.secao || '',
  medidas: m.medidas || '',
  material: m.material || '',
  nome: m.nome || '',                              // ✅ Nome mapeado
  quantidade: m.quantidade || 1,                   // ✅ Quantidade mapeada
  isManual: m.isManual || m.is_manual === 1 || false, // ✅ is_manual convertido para isManual
  persisted: true,
})));
```

## Estrutura Final da Tabela

```sql
mysql> DESC relatorio_materiais_compra;
+--------------+--------------+------+-----+-------------------+
| Field        | Type         | Null | Key | Default           |
+--------------+--------------+------+-----+-------------------+
| id           | int          | NO   | PRI | NULL              |
| relatorio_id | int          | NO   | MUL | NULL              |
| secao        | varchar(255) | YES  |     | NULL              |
| nome         | varchar(255) | YES  |     | NULL              |
| medidas      | text         | YES  |     | NULL              |
| material     | text         | YES  |     | NULL              |
| quantidade   | int          | YES  |     | 1                 |
| is_manual    | tinyint(1)   | YES  |     | 0                 |
| created_at   | timestamp    | YES  |     | CURRENT_TIMESTAMP |
+--------------+--------------+------+-----+-------------------+
```

## Como Testar

### Teste 1: Material Automático (gerado por TROCAs)
1. Vá para uma OS e abra o relatório
2. Marque "TROCA" em algum item (ex: HASTE)
3. Preencha as medidas e material
4. Salve o relatório
5. ✅ **Esperado**: Material aparece na seção "MATERIAL PARA COMPRA" com a seção preenchida
6. Recarregue a página (F5)
7. ✅ **Esperado**: Material ainda está lá com todos os dados

### Teste 2: Material Manual (adicionado pelo botão)
1. Na seção "MATERIAL PARA COMPRA", clique em "Adicionar Material"
2. Preencha:
   - **Nome**: Ex: "Parafuso M10"
   - **Medidas**: Ex: "10mm x 50mm"
   - **Material**: Ex: "Aço Inox"
   - **Quantidade**: Ex: 5
3. Salve o relatório
4. ✅ **Esperado**: Material manual aparece com o nome visível
5. Recarregue a página (F5)
6. ✅ **Esperado**: Material manual ainda está lá com nome e quantidade corretos

### Teste 3: Deletar Material Manual
1. Material manual tem um botão (✕) vermelho
2. Clique no botão (✕)
3. ✅ **Esperado**: Material é removido instantaneamente
4. Salve o relatório
5. Recarregue a página (F5)
6. ✅ **Esperado**: Material deletado não reaparece

### Teste 4: Editar Quantidade
1. Altere a quantidade de qualquer material (manual ou automático)
2. Salve o relatório
3. Recarregue a página (F5)
4. ✅ **Esperado**: Quantidade alterada é mantida

## Checklist de Verificação

- [x] Tabela do banco de dados tem colunas `nome`, `quantidade`, `is_manual`
- [x] POST salva `nome`, `quantidade`, `isManual`
- [x] PUT atualiza `nome`, `quantidade`, `isManual`
- [x] GET recupera `nome`, `quantidade`, `is_manual`
- [x] Frontend mapeia corretamente `is_manual` → `isManual`
- [x] Frontend exibe `nome` para materiais manuais
- [x] Frontend exibe `secao` para materiais automáticos
- [x] Frontend permite editar `quantidade` em todos os materiais
- [x] Frontend permite deletar apenas materiais manuais

## Arquivos Modificados

1. ✅ `backend/scripts/migrate_materiais_columns.cjs` (NOVO - migração)
2. ✅ `backend/scripts/add_materiais_table.cjs` (atualizado esquema)
3. ✅ `frontend/amp_ser/src/app/api/relatorios/route.ts` (POST, PUT, GET)
4. ✅ `frontend/amp_ser/src/app/RELATORIOS/page.tsx` (mapeamento de dados)

## Próximos Passos (Opcional)

1. Adicionar índice na coluna `is_manual` se houver muitas queries filtrando por este campo
2. Adicionar validação no backend para garantir que materiais manuais tenham `nome` preenchido
3. Adicionar botão de "Editar" para materiais automáticos (atualmente só podem ser deletados via desmarcação de TROCA)

## Status Final

✅ **COMPLETO** - Sistema totalmente funcional para salvar, recuperar e editar materiais para compra, incluindo:
- Nome de materiais manuais
- Quantidade de todos os materiais
- Diferenciação entre materiais manuais e automáticos
