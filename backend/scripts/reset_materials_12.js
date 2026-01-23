const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function main() {
  const conn = await mysql.createConnection({ host: 'localhost', user: 'root', password: 'castellani', database: 'fabrica' });
  const relatorioId = 12;
  console.log('Limpando materiais do relatorio', relatorioId);
  await conn.execute('DELETE FROM relatorio_materiais_compra WHERE relatorio_id = ?', [relatorioId]);
  const p = path.join(__dirname, '..', 'test_relatorio_tudo_preenchido.json');
  const json = JSON.parse(fs.readFileSync(p, 'utf-8'));
  const mats = json.dados.materiaisPraCompra || [];
  for (const m of mats) {
    await conn.execute(
      'INSERT INTO relatorio_materiais_compra (relatorio_id, secao, medidas, material) VALUES (?, ?, ?, ?)',
      [relatorioId, m.secao || '', m.medidas || '', m.material || '']
    );
  }
  const [rows] = await conn.execute(
    'SELECT id, secao, medidas, material FROM relatorio_materiais_compra WHERE relatorio_id = ? ORDER BY id',
    [relatorioId]
  );
  console.table(rows);
  await conn.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
