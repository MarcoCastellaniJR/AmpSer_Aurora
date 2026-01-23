const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');

const itemCodes = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'relatorio_item_codes.json'), 'utf8')
);

async function ensureOs(conn, codigo, descricao) {
  const [rows] = await conn.execute('SELECT id FROM os WHERE codigo = ? LIMIT 1', [codigo]);
  if (rows.length > 0) return rows[0].id;
  const [res] = await conn.execute(
    'INSERT INTO os (codigo, descricao, status) VALUES (?, ?, ?)',
    [codigo, descricao, 'ativa']
  );
  return res.insertId;
}

function buildItens(secao, overrides = {}) {
  const items = itemCodes[secao];
  return items.map((item) => {
    const cfg = overrides[item.codigo] || {};
    return {
      secao,
      item_codigo: item.codigo,
      servico: item.servico,
      sim: cfg.sim ? 1 : 0,
      nao: cfg.nao ? 1 : 0,
      troca: cfg.troca ? 1 : 0,
      inclusao: cfg.inclusao ? 1 : 0,
      dimensao: cfg.dimensao || null,
      observacao: cfg.observacao || null,
      ordem: item.ordem,
    };
  });
}

async function seedOne(conn, { osCodigo, osNumero, osDescricao, empresaId, observacoes }) {
  const osId = await ensureOs(conn, osCodigo, osDescricao);

  const [res] = await conn.execute(
    `INSERT INTO relatorios (
      os_id, empresa_id, os_numero,
      observacoes_gerais, observacoes_vedacoes, observacoes_haste, observacoes_camisa,
      observacoes_cabeçote_dianteiro, observacoes_cabeçote_traseiro, observacoes_embolo,
      observacoes_bucha_guia, observacoes_amortecimento, observacoes_tirante,
      observacoes_munhao, observacoes_mancal, status, ativo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'finalizado', 1)`,
    [
      osId,
      empresaId,
      osNumero,
      observacoes.gerais,
      observacoes.vedacoes,
      observacoes.haste,
      observacoes.camisa,
      observacoes.cabecoteDianteiro,
      observacoes.cabecoteTraseiro,
      observacoes.embolo,
      observacoes.buchaGuia,
      observacoes.amortecimento,
      observacoes.tirante,
      observacoes.munhao,
      observacoes.mancal,
    ]
  );
  const relatorioId = res.insertId;

  // vedações simples
  const vedacoes = [
    { medidas: '80x100', quantidade: 2, troca: 1, inclusao: 0, observacoes: 'Anel raspador' },
    { medidas: '60x75', quantidade: 1, troca: 1, inclusao: 0, observacoes: 'Vedação haste' },
    { medidas: '120x140', quantidade: 1, troca: 0, inclusao: 1, observacoes: 'Inclusão teste' },
  ];
  for (const v of vedacoes) {
    await conn.execute(
      `INSERT INTO relatorio_vedacoes (relatorio_id, vedacao_id, medidas, quantidade, troca, inclusao, uso_id, observacoes)
       VALUES (?, NULL, ?, ?, ?, ?, NULL, ?)`,
      [relatorioId, v.medidas, v.quantidade, v.troca, v.inclusao, v.observacoes]
    );
  }

  // serviços por seção
  const itens = [
    ...buildItens('HASTE', {
      HASTE_01: { sim: 1, dimensao: '50mm', observacao: 'Retífica leve' },
      HASTE_03: { sim: 1, observacao: 'Cromagem recomendada' },
      HASTE_07: { sim: 1, troca: 1, observacao: 'Troca completa' },
    }),
    ...buildItens('CAMISA', {
      CAMISA_01: { sim: 1, dimensao: '100mm', observacao: 'Medida base' },
      CAMISA_04: { sim: 1, observacao: 'Brunimento' },
      CAMISA_08: { sim: 1, troca: 1, observacao: 'Camisa danificada' },
    }),
    ...buildItens('CABECOTE_DIANTEIRO', {
      CABECOTE_DIANT_01: { sim: 1, observacao: 'Face irregular' },
      CABECOTE_DIANT_06: { sim: 1, troca: 1, observacao: 'Necessita troca' },
    }),
    ...buildItens('CABECOTE_TRASEIRO', {
      CABECOTE_TRAS_02: { sim: 1, observacao: 'Adequação leve' },
      CABECOTE_TRAS_05: { sim: 1, troca: 1, observacao: 'Troca recomendada' },
    }),
    ...buildItens('EMBOLO', {
      EMBOLO_01: { sim: 1, dimensao: '95mm', observacao: 'Desgaste uniforme' },
      EMBOLO_04: { sim: 1, troca: 1, observacao: 'Substituir êmbolo' },
    }),
    ...buildItens('BUCHA_GUIA', {
      BUCHA_GUIA_01: { sim: 1, observacao: 'Retífica' },
      BUCHA_GUIA_04: { sim: 1, troca: 1, observacao: 'Troca necessária' },
    }),
    ...buildItens('AMORTECIMENTO', {
      AMORTECIMENTO_03: { sim: 1, troca: 1, observacao: 'Troca por desgaste' },
    }),
    ...buildItens('TIRANTE', {
      TIRANTE_01: { sim: 1, observacao: 'Retífica' },
      TIRANTE_04: { sim: 1, troca: 1, observacao: 'Troca do tirante' },
    }),
    ...buildItens('MUNHAO', {
      MUNHAO_02: { sim: 1, observacao: 'Solda e usinagem' },
      MUNHAO_04: { sim: 1, troca: 1, observacao: 'Troca completa' },
    }),
    ...buildItens('MANCAL', {
      MANCAL_01: { sim: 1, observacao: 'Retífica' },
      MANCAL_04: { sim: 1, troca: 1, observacao: 'Troca do mancal' },
    }),
  ];

  for (const item of itens) {
    await conn.execute(
      `INSERT INTO relatorio_itens (relatorio_id, secao, item_codigo, servico, sim, nao, troca, inclusao, dimensao, observacao, ordem)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        relatorioId,
        item.secao,
        item.item_codigo,
        item.servico,
        item.sim,
        item.nao,
        item.troca,
        item.inclusao,
        item.dimensao,
        item.observacao,
        item.ordem,
      ]
    );
  }

  // materiais para compra (apenas onde troca = true)
  const materiais = [
    { secao: 'Troca de Haste', medidas: '50mm x 2m', material: 'Aço 1045' },
    { secao: 'Troca de Camisa', medidas: '100mm x 1m', material: 'Camisa tubulada' },
    { secao: 'Troca de Amortecimento', medidas: 'Conjunto completo', material: 'Kit amortecimento' },
  ];

  for (const mat of materiais) {
    await conn.execute(
      `INSERT INTO relatorio_materiais_compra (relatorio_id, secao, medidas, material)
       VALUES (?, ?, ?, ?)`,
      [relatorioId, mat.secao, mat.medidas, mat.material]
    );
  }

  return relatorioId;
}

async function main() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'castellani',
      database: 'fabrica',
      multipleStatements: true,
    });

    const [empRows] = await conn.execute('SELECT id, nome FROM empresas LIMIT 1');
    if (empRows.length === 0) {
      console.error('❌ Nenhuma empresa encontrada. Cadastre uma empresa antes de rodar o seed.');
      return;
    }
    const empresaId = empRows[0].id;

    console.log('✅ Usando empresa ID', empresaId);

    const rel1 = await seedOne(conn, {
      osCodigo: 'OS-9001',
      osNumero: '9001',
      osDescricao: 'Cilindro Prensa - Seed 1',
      empresaId,
      observacoes: {
        gerais: 'Relatório seed 1 - completo',
        vedacoes: 'Troca completa de vedações',
        haste: 'Haste com risco leve',
        camisa: 'Camisa com desgaste interno',
        cabecoteDianteiro: 'Assentamento irregular',
        cabecoteTraseiro: 'Marcas leves',
        embolo: 'Êmbolo com desgaste',
        buchaGuia: 'Bucha com folga',
        amortecimento: 'Amortecimento ruidoso',
        tirante: 'Tirante marcado',
        munhao: 'Munhão com solda antiga',
        mancal: 'Mancal com folga',
      },
    });

    const rel2 = await seedOne(conn, {
      osCodigo: 'OS-9002',
      osNumero: '9002',
      osDescricao: 'Cilindro Injetora - Seed 2',
      empresaId,
      observacoes: {
        gerais: 'Relatório seed 2 - completo',
        vedacoes: 'Inclusão de vedação adicional',
        haste: 'Haste ok após polimento',
        camisa: 'Camisa ok',
        cabecoteDianteiro: 'Sem observações',
        cabecoteTraseiro: 'Sem observações',
        embolo: 'Êmbolo novo',
        buchaGuia: 'Bucha nova',
        amortecimento: 'Amortecimento revisado',
        tirante: 'Tirante ok',
        munhao: 'Munhão reforçado',
        mancal: 'Mancal trocado',
      },
    });

    console.log('✅ Seeds criados:', { rel1, rel2 });
    console.log(`Abra /RELATORIOS?id=${rel1} e /RELATORIOS?id=${rel2} para testar.`);
  } catch (err) {
    console.error('❌ Erro no seed:', err.message);
  } finally {
    if (conn) await conn.end();
  }
}

main();
