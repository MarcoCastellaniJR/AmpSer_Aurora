// Usar built-in fetch do Node 24
const payload = {
  osId: "OS-TEST-001",
  dataEntrada: "2026-01-29",
  empresaId: 1,
  empresaNome: "TestEmpresa",
  solicitante: "TestSolicitante",
  cnpj: "12345678901234",
  emailEmpresa: "test@email.com",
  telefoneEmpresa: "1133334444",
  cep: "01234567",
  endereco: "Rua Teste 123",
  tecnico: "TecnicoNome",
  telefoneTecnico: "1144445555",
  emailTecnico: "tecnico@email.com",
  clienteTelefone: "1155556666",
  equipamento: "EquipamentoTeste",
  fabricante: "Fabricante",
  modelo: "ModeloXYZ",
  numeroSerie: "SN123456",
  observacoes: "Observacoes do teste",
  imagens: JSON.stringify([
    {
      id: "serv-001",
      nome: "Servico 1",
      fotos: [
        {
          id: "foto-001",
          titulo: "Foto 1",
          url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA",
          annotated: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        }
      ],
      observacoes: "Obs do servico"
    }
  ])
};

console.log('[INFO] Enviando payload para http://localhost:5000/api/relatorios/entrada');
console.log('[PAYLOAD]', JSON.stringify(payload, null, 2));

try {
  const response = await fetch('http://localhost:5000/api/relatorios/entrada', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const text = await response.text();
  console.log('[RESPONSE] Status:', response.status);
  console.log('[RESPONSE] Body:', text);

  if (response.ok) {
    const data = JSON.parse(text);
    console.log('[OK] Response:', data);
  } else {
    console.log('[ERROR] Response:', text);
  }
} catch (err) {
  console.error('[FATAL]', err.message);
}
