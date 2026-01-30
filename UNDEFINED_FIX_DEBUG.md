# 🔧 DEBUG: "Bind parameters must not contain undefined" - Investigação Completa

## 📊 Raiz do Problema Identificada

O erro ocorre porque:

1. **Frontend**: Quando `JSON.stringify()` é usado com um objeto contendo `undefined`, JavaScript **remove esses campos do JSON**
   ```javascript
   JSON.stringify({ a: undefined, b: null })
   // Result: {"b":null}  ← campo 'a' desapareceu!
   ```

2. **Backend**: Quando recebe o JSON sem esses campos, tenta acessar `payload.osNumero` que não existe, resultando em `undefined`
   ```javascript
   const payload = JSON.parse('{"b":null}');
   payload.osNumero  // undefined (campo não existe no JSON!)
   ```

3. **SQL**: Tenta-se passar `undefined` como parâmetro SQL, que não aceita
   ```javascript
   const valores = [undefined, null, ...]; // ❌ ERRO!
   ```

## ✅ Soluções Implementadas

### 1. Frontend (RelatorioIMG/page.tsx) - Tripla Camada de Proteção

**Camada 1**: Garantir `null` no payload
```typescript
const payload = {
  osNumero: osNumero || null,  // Se vazio, será null
  dataEntrada: data || null,
  // ... (20 campos)
};
```

**Camada 2**: Log detalhado PRÉ-envio
```typescript
console.log('💾 Payload final antes de enviar:');
console.log(JSON.stringify(payload, (key, value) => {
  if (value === undefined) return '❌ UNDEFINED';
  if (value === null) return 'NULL';
  return value;
}, 2));
```

**Camada 3**: Sanitização via JSON round-trip
```typescript
// Converte undefined para null na serialização
const payloadFinal = JSON.parse(JSON.stringify(payload, (key, value) => {
  return value === undefined ? null : value;
}));

console.log('✅ Payload final após JSON.parse/stringify:');
console.log(JSON.stringify(payloadFinal, null, 2));
```

### 2. Backend (server.js) - Logging Detalhado

**Log RAW**: Mostra exatamente o que chegou (com `undefined` ou `null`)
```javascript
console.log('Payload RAW recebido:');
// Mostra cada campo como: ⚠️ UNDEFINED, 🟢 NULL, ou ✅ OK
```

**Verificação Campo por Campo**: Lista todos os 20 campos esperados
```javascript
const expectedFields = [
  'osNumero', 'dataEntrada', 'empresaId', 'empresaNome',
  // ... (20 campos)
];

expectedFields.forEach(field => {
  const value = payload[field];
  const status = value === undefined ? '❌ UNDEFINED' : (value === null ? '🟢 NULL' : '✅ OK');
  console.log(`  ${field}: ${status}`);
});
```

**Sanitização com Fallback**: `?? null` (nullish coalescing)
```javascript
payload = {
  osNumero: payload.osNumero ?? null,  // Se undefined ou null, usa null
  // ... (20 campos)
};
```

## 📋 Fluxo de Debug Completo

```
Frontend (RelatorioIMG/page.tsx):
  ↓
  1️⃣ Criar payload com || null
  2️⃣ Log: Payload PRÉ-envio
  3️⃣ JSON.parse/stringify com replacer
  4️⃣ Log: Payload APÓS sanitização
  5️⃣ Enviar payload final
  
  ↓
Backend (server.js):
  ↓
  6️⃣ Log: Payload RAW recebido (com status de cada campo)
  7️⃣ Verificação: 20 campos esperados
  8️⃣ Sanitização com ?? null
  9️⃣ Log: Todos os campos após sanitização
  🔟 INSERT no SQL com valores limpos
```

## 🎯 Resultado Esperado

**Console do Frontend**:
```
💾 Payload final antes de enviar:
{
  "osNumero": "74-75-76",
  "dataEntrada": "2026-01-29",
  "empresaId": 5,
  "empresaNome": "EMPRESA XYZ",
  "solicitante": "João",
  "cnpj": "12.345.678/0001-90",
  "emailEmpresa": "email@empresa.com",
  "endereco": "Rua ABC, 123",
  "telefoneEmpresa": "(11) 98765-4321",
  "cep": "01234-567",
  "tecnico": "Castellani",
  "telefoneTecnico": "(11) 98765-4321",
  "emailTecnico": "tech@email.com",
  "clienteTelefone": "(11) 98765-4321",
  "equipamento": "Cilindro Hidráulico",
  "fabricante": null,
  "modelo": null,
  "numeroSerie": null,
  "observacoes": "Equipamento com defeito",
  "imagens": "[]"
}

✅ Payload final após JSON.parse/stringify:
{...} (idêntico ao anterior, sem undefined)
```

**Console do Backend**:
```
🔄 POST /api/relatorios/entrada

📋 Verificação de campos:
  osNumero: ✅ OK
  dataEntrada: ✅ OK
  empresaId: ✅ OK
  ...
  imagens: ✅ OK

✅ Payload após sanitização - todos os campos:
  osNumero: 74-75-76
  dataEntrada: 2026-01-29
  empresaId: 5
  ...

📝 Query preparada: INSERT INTO relatorio_entrada (os_numero, data_entrada, ...) VALUES (?, ?, ...)
📊 Valores a inserir (total: 20):
   os_numero: 74-75-76
   data_entrada: 2026-01-29
   ...
✅ Relatório salvo com ID: 42
```

## 🧪 Como Testar Agora

1. Abrir **DevTools do navegador** (F12)
2. Ir para aba **Console**
3. Abrir página **RelatorioIMG**
4. Preencher formulário
5. Clicar **"Salvar"**
6. Verificar console:
   - ✅ "Payload final antes de enviar"
   - ✅ "Payload final após JSON.parse/stringify"
   - ✅ Nenhum campo com "❌ UNDEFINED"

## 📝 Checklist Final

- ✅ Frontend: Tripla camada de proteção contra `undefined`
- ✅ Frontend: Logs detalhados PRÉ e PÓS sanitização
- ✅ Backend: Logs RAW de campo por campo
- ✅ Backend: Verificação de 20 campos esperados
- ✅ Backend: Sanitização com ?? null
- ✅ Backend: Logs detalhados antes do INSERT
- ✅ Servidor reiniciado com versão corrigida
- ✅ Pasta `relatoriosIMG` pronta para receber imagens

---
**Status**: ✅ Pronto para novo teste
**Versão**: RelatorioIMG v2.2
**Data**: 29 de janeiro de 2026
