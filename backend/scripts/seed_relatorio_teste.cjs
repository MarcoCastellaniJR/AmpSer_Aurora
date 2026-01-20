const mysql = require('mysql2/promise');

// Ajuste se o banco estiver em outro host/credencial
const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
  charset: 'utf8mb4',
};

async function ensureEmpresa(conn) {
  const [rows] = await conn.execute('SELECT id FROM empresas WHERE nome = ? LIMIT 1', ['Empresa Teste Relatorio']);
  if (Array.isArray(rows) && rows.length > 0) return rows[0].id;
  const [result] = await conn.execute('INSERT INTO empresas (nome, telefone, email, endereco) VALUES (?,?,?,?)', [
    'Empresa Teste Relatorio',
    '11999990000',
    'teste@example.com',
    'Endereço de teste',
  ]);
  return result.insertId;
}

async function ensureOs(conn) {
  const codigo = '0000';
  const descricao = 'teste novo';
  const [rows] = await conn.execute('SELECT id FROM os WHERE codigo = ? LIMIT 1', [codigo]);
  if (Array.isArray(rows) && rows.length > 0) {
    const osId = rows[0].id;
    await conn.execute('UPDATE os SET descricao = ?, status = "ativa" WHERE id = ?', [descricao, osId]);
    return osId;
  }
  const [result] = await conn.execute(
    'INSERT INTO os (codigo, descricao, status) VALUES (?,?,"ativa")',
    [codigo, descricao]
  );
  return result.insertId;
}

async function wipeChildTables(conn, relatorioId) {
  const tables = [
    'relatorio_vedacoes',
    'relatorio_haste_servicos',
    'relatorio_camisa_servicos',
    'relatorio_cabeçote_dianteiro_servicos',
    'relatorio_cabeçote_traseiro_servicos',
    'relatorio_embolo_servicos',
    'relatorio_bucha_guia_servicos',
    'relatorio_amortecimento_servicos',
    'relatorio_tirante_servicos',
    'relatorio_munhao_servicos',
    'relatorio_mancal_servicos',
  ];
  for (const t of tables) {
    await conn.execute(`DELETE FROM ${t} WHERE relatorio_id = ?`, [relatorioId]);
  }
}

async function ensureRelatorio(conn, osId, empresaId) {
  const [rows] = await conn.execute('SELECT id FROM relatorios WHERE os_id = ? ORDER BY id DESC LIMIT 1', [osId]);
  if (Array.isArray(rows) && rows.length > 0) {
    const relatorioId = rows[0].id;
    await conn.execute(
      `UPDATE relatorios
       SET empresa_id = ?, os_numero = ?, observacoes_gerais = ?, observacoes_vedacoes = ?, observacoes_haste = ?, observacoes_camisa = ?,
           observacoes_cabeçote_dianteiro = ?, observacoes_cabeçote_traseiro = ?, observacoes_embolo = ?, observacoes_bucha_guia = ?,
           observacoes_amortecimento = ?, observacoes_tirante = ?, observacoes_munhao = ?, observacoes_mancal = ?, status = 'finalizado'
       WHERE id = ?`,
      [
        empresaId,
        '0000',
        'Observação geral preenchida (teste).',
        'Observações de vedações (teste).',
        'Observações da haste (teste).',
        'Observações da camisa (teste).',
        'Observações do cabeçote dianteiro (teste).',
        'Observações do cabeçote traseiro (teste).',
        'Observações do êmbolo (teste).',
        'Observações da bucha guia (teste).',
        'Observações do amortecimento (teste).',
        'Observações do tirante (teste).',
        'Observações do munhão (teste).',
        'Observações do mancal (teste).',
        relatorioId,
      ]
    );
    return relatorioId;
  }

  const [result] = await conn.execute(
    `INSERT INTO relatorios (os_id, empresa_id, os_numero, observacoes_gerais, observacoes_vedacoes, observacoes_haste, observacoes_camisa,
                              observacoes_cabeçote_dianteiro, observacoes_cabeçote_traseiro, observacoes_embolo, observacoes_bucha_guia,
                              observacoes_amortecimento, observacoes_tirante, observacoes_munhao, observacoes_mancal, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'finalizado')`,
    [
      osId,
      empresaId,
      '0000',
      'Observação geral preenchida (teste).',
      'Observações de vedações (teste).',
      'Observações da haste (teste).',
      'Observações da camisa (teste).',
      'Observações do cabeçote dianteiro (teste).',
      'Observações do cabeçote traseiro (teste).',
      'Observações do êmbolo (teste).',
      'Observações da bucha guia (teste).',
      'Observações do amortecimento (teste).',
      'Observações do tirante (teste).',
      'Observações do munhão (teste).',
      'Observações do mancal (teste).',
    ]
  );
  return result.insertId;
}

async function insertSamples(conn, relatorioId) {
  await wipeChildTables(conn, relatorioId);

  await conn.execute(
    `INSERT INTO relatorio_vedacoes (relatorio_id, vedacao_id, medidas, quantidade, troca, inclusao, uso_id, observacoes)
     VALUES (?, NULL, '50x70', 1, 1, 0, NULL, 'Vedação principal (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_haste_servicos (relatorio_id, servico, sim, nao, dimensao, motivo)
     VALUES (?, 'Retífica de haste', 1, 0, 'Ø80', 'Usinagem completa (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_camisa_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
     VALUES (?, 'Camisa brunida', 1, 0, 1, 'Brunimento geral (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_cabeçote_dianteiro_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
     VALUES (?, 'Faceamento dianteiro', 1, 0, 1, 'Faceamento e limpeza (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_cabeçote_traseiro_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
     VALUES (?, 'Faceamento traseiro', 1, 0, 1, 'Faceamento traseiro (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_embolo_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
     VALUES (?, 'Embolo usinado', 1, 0, 'Ø120', 'Troca de anéis (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_bucha_guia_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
     VALUES (?, 'Bucha guia nova', 1, 0, 'Ø120', 'Bucha nova instalada (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_amortecimento_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
     VALUES (?, 'Amortecimento revisado', 1, 0, 'Curso 500', 'Amortecimento revisado (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_tirante_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
     VALUES (?, 'Tirantes substituídos', 1, 0, '4x M24', 'Tirantes novos (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_munhao_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
     VALUES (?, 'Munhão ajustado', 1, 0, 'Ø60', 'Ajuste de folga (teste).')`,
    [relatorioId]
  );

  await conn.execute(
    `INSERT INTO relatorio_mancal_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
     VALUES (?, 'Mancal revisado', 1, 0, 'Ø60', 'Revisão completa (teste).')`,
    [relatorioId]
  );
}

async function main() {
  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    await conn.beginTransaction();

    const empresaId = await ensureEmpresa(conn);
    const osId = await ensureOs(conn);
    const relatorioId = await ensureRelatorio(conn, osId, empresaId);
    await insertSamples(conn, relatorioId);

    await conn.commit();
    console.log('✅ Dados de teste criados/atualizados com sucesso');
    console.log({ osId, relatorioId, empresaId });
  } catch (e) {
    console.error('Erro ao semear dados de teste:', e.message || e);
    if (conn) await conn.rollback();
  } finally {
    if (conn) await conn.end();
  }
}

main();
