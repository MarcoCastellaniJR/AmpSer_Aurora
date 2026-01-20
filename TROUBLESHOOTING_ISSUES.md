# 🔧 Troubleshooting - Problemas Reportados

## ❌ Problema 1: Erro "settle" ao Clicar em OS Existente

### Status: ✅ CORRIGIDO

**O que era:**
- Ao clicar em uma OS existente para visualizar detalhes, recebia erro `settle` do axios
- Erro: `node_modules/axios/lib/core/settle.js`

**Causa Identificada:**
- A rota GET `/api/ordens-servico/[id]` **não existia**
- Frontend chamava `GET /api/ordens-servico/123` (para buscar OS com ID 123)
- Servidor retornava 404, causando erro do axios

**Solução Implementada:**
1. **Adicionada rota GET** em `frontend/amp_ser/src/app/api/ordens-servico/[id]/route.ts`
2. **Corrigida query MySQL** com aspas corretas para DATE_FORMAT
3. **Implementado tratamento de erro** com status codes apropriados

**Código Adicionado:**
```typescript
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const osIdNum = parseInt(id, 10);

  if (isNaN(osIdNum)) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    const [rows] = await connection.query(
      'SELECT id, codigo, descricao, status, DATE_FORMAT(data_inicio, \'%Y-%m-%d\') as data_inicio, DATE_FORMAT(data_fim, \'%Y-%m-%d\') as data_fim FROM os WHERE id = ?',
      [osIdNum]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'OS não encontrada' }, { status: 404 });
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar OS', details: error instanceof Error ? error.message : 'Erro desconhecido' }, { status: 500 });
  } finally {
    try {
      if (connection) await connection.end();
    } catch (e) {}
  }
}
```

**Verificação:**
- ✅ Servidores reiniciados (backend e frontend)
- ✅ GET route adiciona ao arquivo route.ts
- ✅ Query MySQL com aspas corretas para `%Y-%m-%d`
- ✅ Tratamento de erro implementado

**Próximo Teste:**
- Clique em uma OS existente → deve mostrar os detalhes

---

## ❌ Problema 2: Botão "Criar Peça" Não Funciona

### Status: 🔍 EM INVESTIGAÇÃO

**O que ocorre:**
- Ao clicar no botão "Criar Peça", **nada acontece**
- Sem mensagem de erro, sem alerta

**Código do Frontend:**
```typescript
const handleAddPeca = async () => {
  if (!selectedOsId) {
    alert("Por favor, selecione uma OS existente primeiro.");
    return;
  }
  if (!nomeNovaPeca.trim()) {
    alert("O nome da peça não pode ser vazio.");
    return;
  }

  try {
    await axios.post('/api/pecas', {
      osId: selectedOsId,
      nomePeca: nomeNovaPeca,
      pedidoItemId: selectedPedidoItemId || null
    });
    alert(`Peça "${nomeNovaPeca}" adicionada com sucesso!`);
    setNomeNovaPeca('');
    setSelectedPedidoItemId('');
    fetchPecasDaOs(selectedOsId);
    fetchPedidoItensDaOs(selectedOsId);
  } catch (error) {
    console.error("Erro ao adicionar peça:", error);
    alert("Houve um erro ao adicionar a peça.");
  }
};
```

**Possíveis Causas:**
1. **Validação silenciosa** - As validações iniciais podem estar falhando sem mostrar alerta
   - `selectedOsId` pode estar vazio
   - `nomeNovaPeca` pode estar vazio

2. **Erro na requisição** - O POST pode estar falhando
   - Erro de conexão com API
   - Resposta inesperada do servidor

3. **Bug do botão** - Possível problema de evento onClick

**Como Debugar:**
1. Abra o **Console do Navegador** (F12)
2. Verifique se há erros vermelhos
3. Tente inserir um nome e clicar novamente
4. Veja se há logs no console

**Arquivo Afetado:**
- `frontend/amp_ser/src/app/ADD_OS/page_new.tsx` (linhas 158-185)

**Rota API:**
- POST `/api/pecas` em `frontend/amp_ser/src/app/api/pecas/route.ts`

---

## 📋 Checklist de Verificação

### Para Problema 1 (Erro settle):
- [x] Rota GET adicionada
- [x] Query MySQL corrigida
- [x] Servidores reiniciados
- [ ] Testar no navegador - PRÓXIMO PASSO

### Para Problema 2 (Criar peça):
- [ ] Verificar console do navegador (F12)
- [ ] Confirmar que selectedOsId tem valor
- [ ] Confirmar que nomePeca tem valor
- [ ] Verificar resposta da API em Network (F12 → Network)
- [ ] Checar logs do servidor backend

---

## 🔍 Próximas Ações

### Ação 1: Teste o Erro "settle"
```
1. Abra http://localhost:3000
2. Vá para ADD_OS
3. Selecione "Existente"
4. Escolha uma OS na lista
5. Verifique se mostra os detalhes (sem erro settle)
```

### Ação 2: Debugar Problema "Criar Peça"
```
1. Abra http://localhost:3000
2. Vá para ADD_OS
3. Selecione "Existente"
4. Escolha uma OS
5. Digite um nome para a peça
6. Clique em "Criar"
7. F12 → Console → veja se há erro
8. F12 → Network → verifique requisição POST
```

### Ação 3: Verificar Banco de Dados
Se o POST falha, pode ser problema no banco:
```bash
mysql -u root -pcastellani -e "
USE fabrica;
DESC peca;
SELECT COUNT(*) FROM peca;
"
```

---

## 📝 Resumo Técnico

| Problema | Status | Causa | Solução |
|----------|--------|-------|---------|
| Erro settle | ✅ Corrigido | Rota GET não existia | Adicionada rota GET |
| Criar peça | 🔍 Investigando | Desconhecida | Depuração necessária |

---

## 🛠️ Como Reportar Novos Problemas

Se encontrar mais erros:
1. Abra o Console do Navegador (F12)
2. Copie a mensagem de erro exata
3. Verifique o servidor backend (console dele também)
4. Reporte o erro com:
   - Mensagem exata
   - Passos para reproduzir
   - Console logs (F12)
   - Logs do servidor

---

**Última Atualização:** 14 de Janeiro de 2026
**Versão do Sistema:** Beta v1.0
**Status Geral:** Parcialmente Funcional (1/2 problemas corrigidos)
