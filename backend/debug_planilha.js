import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

const arquivo = 'planilha_teste/Magic 18-Braçinho do IML_Montagem bracinho do iml magic 18 2litros (Milton).xlsx';
const workbook = XLSX.readFile(arquivo);
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

console.log('📊 ESTRUTURA DA PLANILHA:');
console.log('Headers (Linha 1):', jsonData[0]);
console.log('\n📍 Primeiras 5 linhas de dados:');
for (let i = 1; i <= Math.min(5, jsonData.length - 1); i++) {
  console.log(`Linha ${i}:`, jsonData[i]);
}
console.log('\n📈 Total de linhas:', jsonData.length);
