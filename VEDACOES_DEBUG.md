# 🔧 Guia de Debug - Sistema de Vedações

## ✅ Mudanças Realizadas

### Frontend (RELATORIOS/page.tsx)
1. **VedicTable agora com logs detalhados**:
   - Mostra quando dados são inicializados
   - Mostra cada mudança feita nas linhas
   - Mostra quando valores são atualizados

2. **Sincronização melhorada**:
   - onDataChange agora envia dados corretamente para o pai
   - initialData now correctly loads from database
   - Cada campo (vedacaoId, medidas, quantidade, troca, inclusao, usoId) é monitorado

3. **salvarRelatorio com logs**:
   - Mostra vedacionesData completo antes de filtrar
   - Mostra cada vedação com seus campos
   - Mostra o payload sendo enviado

### Backend (server.js)
1. **POST /api/relatorio-cilindro com logs**:
   - Mostra osId recebido
   - Mostra dados recebidos
   - Mostra vedações recebidas (completas)
   - Mostra cada vedação sendo inserida com seus valores

2. **Armazenamento correto**:
   - vedacao_id
   - medidas
   - quantidade
   - troca (0/1)
   - inclusao (0/1)
   - uso_id

## 🧪 Como Testar

### Teste 1: Adicionar Nova Vedação
1. Abra relatório de uma OS
2. Clique em "Adicionar vedação"
3. Preencha os campos:
   - **Vedação**: Selecione tipo
   - **Medidas**: Digite medidas
   - **Qtd**: Digite quantidade
   - **Troca**: Marque/desmarque checkbox
   - **Inclusão**: Marque/desmarque checkbox
   - **Uso**: Selecione tipo de uso
4. Clique em "💾 Salvar Relatório"
5. **Verifique o console do navegador** (F12):
   - Deve ver: "📋 Vedações antes de filtrar: [...]"
   - Deve ver: "✅ Vedações válidas para salvar: [...]"
   - Deve ver: "📝 Cada vedação: [...]"
6. **Verifique o terminal do backend**:
   - Deve ver: "🔄 ===== POST /api/relatorio-cilindro ====="
   - Deve ver: "Vedações recebidas: [...]"
   - Deve ver: "Quantidade de vedações: X"
   - Deve ver: "  [0] vedacaoId=X, medidas='...', qtd=X, troca=X, inclusao=X, usoId=X"
   - Deve ver: "✅ X vedações inseridas com sucesso"

### Teste 2: Carregar Vedação Salva
1. Salve uma vedação (Teste 1)
2. Recarregue a página (F5)
3. Abra o mesmo relatório
4. **Verifique no navegador (F12)**:
   - Deve ver: "🆕 VedicTable inicializado com dados: [...]"
   - Deve ver: "📥 VedicTable carregou initialData: [...]"
   - Os campos devem estar preenchidos
5. **Verifique no terminal do backend**:
   - Deve ver: "📋 Relatório X recuperado: X vedações"

### Teste 3: Editar Vedação
1. Carregue um relatório com vedações
2. Mude um campo (exemplo: marque "Troca")
3. **Verifique no navegador (F12)**:
   - Deve ver: "✏️ Atualizando linha 0: {troca: true} -> resultado: {...}"
   - Deve ver: "🔄 VedicTable mudou linhas: [...]"
4. Clique em "Salvar Relatório"
5. **Verifique que as mudanças foram salvas**
6. Recarregue a página - deve manter as mudanças

## 🐛 Se Algo Não Funcionar

### Problema: Vedações não são salvas
**Solução**: Abra F12, console, e veja:
- Se `vedacionesData` está vazio antes de salvar?
- Se o `onDataChange` do VedicTable está sendo chamado?
- Se o payload está sendo enviado?

### Problema: Vedações não aparecem ao carregar
**Solução**: Verifique:
- Se `initialData` está chegando no VedicTable?
- Se o GET `/api/relatorios` está retornando vedações?
- Se a transformação de dados está correta (vedacao_id → vedacaoId)?

### Problema: Valores sendo zerados
**Solução**: Verifique:
- Se os checkboxes estão convertendo corretamente (true/false vs 1/0)?
- Se os selects estão mantendo o número (não string)?
- Se a quantidade está sendo tratada como número?

## 📊 Estrutura de Dados

### VedicTable (Frontend)
```javascript
{
  vedacaoId: number | "",     // ID do tipo de vedação
  medidas: string,             // "25x40x7"
  quantidade: number,          // 1, 2, 3...
  troca: boolean,              // true/false
  inclusao: boolean,           // true/false
  usoId: number | ""          // ID do tipo de uso
}
```

### Banco de Dados (Backend)
```sql
INSERT INTO relatorio_vedacoes (
  relatorio_id,  -- FK para relatório
  vedacao_id,    -- FK para tipo de vedação
  medidas,       -- VARCHAR
  quantidade,    -- INT
  troca,         -- TINYINT (0/1)
  inclusao,      -- TINYINT (0/1)
  uso_id         -- FK para tipo de uso
)
```

## 🎯 Próximos Passos

Após testar, se algo ainda não funcionar:
1. Abra F12 (Developer Tools)
2. Vá para "Console"
3. Execute um teste
4. Copie os logs da console
5. Mostre ao assistente para debug
