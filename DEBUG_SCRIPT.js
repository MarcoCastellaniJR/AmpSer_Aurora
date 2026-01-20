// Test script para debugar problemas - colar no Console do Navegador (F12)

console.log("=== DEBUG AMPARO SERVICE ===\n");

// Teste 1: Listar todas as OS
console.log("Teste 1: GET /api/ordens-servico");
fetch('/api/ordens-servico')
  .then(r => r.json())
  .then(data => {
    console.log("✅ Ordens de Serviço:", data);
    if (data.length > 0) {
      console.log("Primeira OS ID:", data[0].id);
      
      // Teste 2: GET da primeira OS
      console.log("\nTeste 2: GET /api/ordens-servico/" + data[0].id);
      return fetch('/api/ordens-servico/' + data[0].id);
    }
  })
  .then(r => r.json())
  .then(data => console.log("✅ OS Detalhes:", data))
  .catch(e => console.error("❌ Erro:", e));

// Teste 3: POST Peça (depois de 2 segundos)
setTimeout(() => {
  console.log("\nTeste 3: POST /api/pecas");
  
  // Você precisa preencher osId e nomePeca com valores reais!
  const testPeca = {
    osId: 1,                    // MUDE PARA UM ID REAL
    nomePeca: "Peça Teste",     // MUDE PARA UM NOME
    pedidoItemId: null
  };
  
  console.log("Enviando:", testPeca);
  
  fetch('/api/pecas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testPeca)
  })
    .then(r => r.json())
    .then(data => {
      console.log("✅ Resposta POST:", data);
      console.log("Status:", r.status);
    })
    .catch(e => console.error("❌ Erro POST:", e));
}, 2000);

console.log("\n=== Execute isto no Console do Navegador (F12) ===");
console.log("Aguarde 2 segundos para ver os resultados dos testes...");
