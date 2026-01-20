const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({host:'localhost',user:'root',password:'castellani',database:'fabrica'});
  const relatorioId = process.argv[2] || 8;
  const [items] = await conn.execute('SELECT secao,item_codigo,servico,sim,nao,troca,inclusao,dimensao,observacao,ordem FROM relatorio_itens WHERE relatorio_id = ? ORDER BY secao, ordem', [relatorioId]);
  console.table(items);
  await conn.end();
})();
