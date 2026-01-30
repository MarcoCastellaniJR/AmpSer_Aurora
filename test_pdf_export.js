// Script para testar a exportação de PDF
const testData = {
  dados: {
    pop_id: 1,
    pop_nome: "POP Teste",
    pop_codigo: 1,
    pop_descricao: "Descrição de teste",
    pop_status: "pendente",
    pecas: [
      {
        id: 1,
        nome: "Peça 1",
        descricao: "Descrição da peça",
        status: "pendente",
        dados_json: {
          "campo1": "valor1",
          "campo1_descricao": "Descrição do campo 1",
          "campo1_status": "ok",
          "campo2": "valor2",
          "campo2_descricao": "Descrição do campo 2",
          "campo2_status": "analisar",
          "campo3": "valor3",
          "campo3_descricao": "Descrição do campo 3",
          "campo3_status": "recusado"
        },
        imagens_campos: {}
      }
    ],
    data_geracao: new Date().toLocaleDateString("pt-BR"),
    hora_geracao: new Date().toLocaleTimeString("pt-BR")
  }
};

console.log("Enviando requisição de teste...");
fetch("http://localhost:5000/api/pop/exportar-pdf", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify(testData)
})
  .then(res => {
    console.log("Status:", res.status);
    if (res.ok) {
      console.log("✅ PDF gerado com sucesso!");
      return res.json();
    } else {
      return res.text().then(text => {
        console.error("❌ Erro:", text);
      });
    }
  })
  .catch(err => console.error("Erro na requisição:", err));
