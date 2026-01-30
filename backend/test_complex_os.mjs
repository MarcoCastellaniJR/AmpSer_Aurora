// Teste com a OS real que estava falhando

const payload = {
  osId: "OS 74/75/76 - Cilindro Elevador da Enchedora",
  dataEntrada: "2026-01-29",
  empresaId: 1,
  empresaNome: "Empresa Teste",
  solicitante: "Solicitante",
  cnpj: "12345678901234",
  emailEmpresa: "test@email.com",
  telefoneEmpresa: "1133334444",
  cep: "01234567",
  endereco: "Rua Teste",
  tecnico: "Tecnico",
  telefoneTecnico: "1144445555",
  emailTecnico: "tec@email.com",
  clienteTelefone: "1155556666",
  equipamento: "Cilindro",
  fabricante: null,
  modelo: null,
  numeroSerie: null,
  observacoes: "Teste com OS complexa",
  imagens: "[]"
};

console.log('[INFO] Testando POST com OS:', payload.osId);

try {
  const response = await fetch('http://localhost:5000/api/relatorios/entrada', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const text = await response.text();
  console.log('[RESPONSE] Status:', response.status);

  if (response.ok) {
    const data = JSON.parse(text);
    console.log('[OK] Salvo com sucesso!');
    console.log('[DATA]', data);
  } else {
    console.log('[ERROR]', text);
  }
} catch (err) {
  console.error('[FATAL]', err.message);
}
