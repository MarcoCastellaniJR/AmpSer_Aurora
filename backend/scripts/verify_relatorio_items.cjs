const mysql = require('mysql2/promise');

async function main() {
  const relatorioId = process.argv[2];
  if (!relatorioId) {
    console.error('Uso: node verify_relatorio_items.cjs <relatorio_id>');
    process.exit(1);
  }
  let conn;
  try {
    conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'castellani',
      database: 'fabrica',
    });

    const [counts] = await conn.execute(
      `SELECT secao,
              COUNT(*) total,
              SUM(CASE WHEN troca=1 THEN 1 ELSE 0 END) as trocas,
              SUM(CASE WHEN inclusao=1 THEN 1 ELSE 0 END) as inclusoes
       FROM relatorio_itens
       WHERE relatorio_id = ?
       GROUP BY secao
       ORDER BY secao`,
      [relatorioId]
    );
    console.table(counts);

    // Verificar as linhas de troca por secao
    const secoes = counts.map(r => r.secao);
    for (const secao of secoes) {
      const [rows] = await conn.execute(
        `SELECT item_codigo, servico, troca, inclusao, ordem
         FROM relatorio_itens
         WHERE relatorio_id = ? AND secao = ? AND (troca=1 OR inclusao=1)
         ORDER BY ordem`,
        [relatorioId, secao]
      );
      console.log(`\n==> ${secao} (itens de troca/inclusao)`);
      console.table(rows);
    }

    // Materiais
    const [mats] = await conn.execute(
      `SELECT secao, medidas, material FROM relatorio_materiais_compra WHERE relatorio_id = ? ORDER BY id`,
      [relatorioId]
    );
    console.log('\nMateriais cadastrados:');
    console.table(mats);
  } catch (e) {
    console.error('Erro:', e.message);
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

main();
