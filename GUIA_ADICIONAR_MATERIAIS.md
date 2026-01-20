# 📝 GUIA: Adicionar Materiais ao Sistema

## ✅ Tabela Limpa!
Todos os 15 materiais antigos foram deletados. Tabela pronta para novos dados.

## 🚀 COMO ADICIONAR MATERIAIS

### Opção 1: Script Interativo (Recomendado)
```bash
cd backend
node adicionar_materiais.mjs
```

**Exemplo de uso:**
```
📝 Adicione os materiais (deixe nome em branco para finalizar)

1. Nome do material: Aço 1020
   Descrição (opcional): Aço carbono comum para usinagem

2. Nome do material: Cobre Puro
   Descrição (opcional): Cobre de alta condutividade térmica

3. Nome do material: 

📊 Total de 2 material(is) para adicionar:
  1. Aço 1020 - Aço carbono comum para usinagem
  2. Cobre Puro - Cobre de alta condutividade térmica

✅ Confirmar adição? (s/n): s
```

### Opção 2: API REST
```bash
curl -X POST http://localhost:3000/api/materiais \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Aço 1020",
    "descricao": "Aço carbono comum para usinagem"
  }'
```

### Opção 3: Banco de Dados Direto
```bash
# Se preferir acessar /database
1. Ir para http://localhost:3000/database
2. Selecionar tabela: materiais
3. Adicionar linha com nome e descrição
```

## ✨ SCRIPTS DISPONÍVEIS

- `adicionar_materiais.mjs` - Adicionar materiais interativamente
- `limpar_materiais.mjs` - Limpar todos os materiais (já foi executado)
- `verify_database.mjs` - Verificar integridade do banco

## 🔍 VERIFICAR MATERIAIS ADICIONADOS

```bash
node verify_database.mjs
```

Vai mostrar:
- Lista de materiais adicionados
- Total de registros
- Estrutura da tabela

## 📊 CAMPOS DA TABELA

| Campo | Tipo | Obrigatório |
|-------|------|-------------|
| nome | VARCHAR(255) | Sim (UNIQUE) |
| descricao | TEXT | Não |
| criado_em | TIMESTAMP | Auto |
| atualizado_em | TIMESTAMP | Auto |

## 🎯 PRÓXIMO PASSO

Após adicionar os materiais:
1. Abrir o navegador
2. Ir para RELATORIOS
3. No campo "Material para Compra", o dropdown mostrará todos os materiais adicionados
4. Abrir F12 (DevTools) e verificar console para logs de debug

---
**Dica:** Abra o console (F12) enquanto carrega a página RELATORIOS para ver os logs:
- ✅ Materiais carregados da API: [...]
- Isso confirma que está funcionando!
