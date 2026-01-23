const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function ensureOS(conn, codigo, descricao) {
  // Tenta na tabela 'os' e, se falhar, tenta 'ordens_servico'
  try {
    const [rows] = await conn.execute('SELECT id FROM os WHERE codigo = ? LIMIT 1', [codigo]);
    if (rows.length > 0) return { table: 'os', id: rows[0].id };
    const [res] = await conn.execute('INSERT INTO os (codigo, descricao, status) VALUES (?, ?, ?)', [codigo, descricao, 'ativa']);
    return { table: 'os', id: res.insertId };
  } catch (e) {
    const [rows] = await conn.execute('SELECT id FROM ordens_servico WHERE codigo = ? LIMIT 1', [codigo]);
    if (rows.length > 0) return { table: 'ordens_servico', id: rows[0].id };
    const [res] = await conn.execute(
      'INSERT INTO ordens_servico (codigo, descricao, status) VALUES (?, ?, ?)',
      [codigo, descricao, 'ativa']
    );
    return { table: 'ordens_servico', id: res.insertId };
  }
}

async function ensureColumns(conn) {
  const [cols] = await conn.query(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='relatorios'"
  );
  const existing = new Set(cols.map((c) => c.COLUMN_NAME));

  const addIfMissing = async (name, ddl) => {
    if (!existing.has(name)) {
      await conn.query(`ALTER TABLE relatorios ADD COLUMN ${name} ${ddl}`);
    }
  };

  await addIfMissing('tecnico', 'VARCHAR(255)');
  await addIfMissing('nf_conserto', 'VARCHAR(255)');
  await addIfMissing('equipamento', 'VARCHAR(255)');
  await addIfMissing('maquina', 'VARCHAR(255)');
  await addIfMissing('os_antiga', 'VARCHAR(255)');
  await addIfMissing('liberado_para_desenho', 'TINYINT(1) DEFAULT 0');
  await addIfMissing('o_haste', 'VARCHAR(255)');
  await addIfMissing('o_camisa', 'VARCHAR(255)');
  await addIfMissing('o_curso', 'VARCHAR(255)');
  await addIfMissing('data_relatorio', 'DATE');
  await addIfMissing('ativo', 'TINYINT(1) DEFAULT 1');
}

function loadItemCodes() {
  const p = path.join(__dirname, 'relatorio_item_codes.json');
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function loadTestData() {
  const p = path.join(__dirname, '../test_relatorio_tudo_preenchido.json');
  const json = JSON.parse(fs.readFileSync(p, 'utf-8'));
  return json.dados || {};
}

function buildAllItems(itemCodes, testData) {
  const sectionMap = {
    HASTE: 'hasteServicos',
    CAMISA: 'camisaServicos',
    CABECOTE_DIANTEIRO: 'cabeçoteDianteiroServicos',
    CABECOTE_TRASEIRO: 'cabeçoteTraseirosServicos',
    EMBOLO: 'emboloServicos',
    BUCHA_GUIA: 'buchaGuiaServicos',
    AMORTECIMENTO: 'amortecimentoServicos',
    TIRANTE: 'tiranteServicos',
    MUNHAO: 'munhaoServicos',
    MANCAL: 'mancalServicos',
  };

  const itens = [];
  for (const secao of Object.keys(itemCodes)) {
    const dataArray = testData[sectionMap[secao]] || [];
    for (const item of itemCodes[secao]) {
      const entrada = dataArray.find((d) => (d.servico || '').toUpperCase() === item.servico.toUpperCase());
      const isTroca = /^TROCA\s/.test(item.servico) || item.servico.toUpperCase().startsWith('TROCA');
      itens.push({
        secao,
        item_codigo: item.codigo,
        servico: item.servico,
        sim: entrada ? (entrada.sim ? 1 : 0) : 0,
        nao: entrada ? (entrada.nao ? 1 : 0) : 0,
        troca: entrada ? (entrada.troca ? 1 : (isTroca && entrada.sim ? 1 : 0)) : isTroca ? 1 : 0,
        inclusao: entrada ? (entrada.inclusao ? 1 : 0) : 0,
        dimensao: entrada?.dimensao || entrada?.dimensoes || '',
        observacao: entrada?.observacao || '',
        ordem: item.ordem,
      });
    }
  }
  return itens;
}

function buildMateriais(testData) {
  const mats = testData.materiaisPraCompra || [];
  return mats.map((m) => ({
    secao: m.secao || '',
    medidas: m.medidas || '',
    material: m.material || ''
  }));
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

    await ensureColumns(conn);

    const itemCodes = loadItemCodes();
    const testData = loadTestData();

    // Empresa
    const [empRows] = await conn.execute('SELECT id, nome FROM empresas LIMIT 1');
    if (empRows.length === 0) throw new Error('Nenhuma empresa encontrada na tabela empresas');
    const empresaId = empRows[0].id;

    // OS
    const osCodigo = `OS-${testData.osNumero || 'TESTE-GERAL'}`;
    const { id: osId } = await ensureOS(conn, osCodigo, testData.osNome || 'OS de Teste Geral (preenchido)');

    // Criar relatório
    const [relRes] = await conn.execute(
      `INSERT INTO relatorios (
        os_id, empresa_id, os_numero,
        tecnico, data_relatorio, nf_conserto, equipamento, maquina, os_antiga, liberado_para_desenho,
        o_haste, o_camisa, o_curso,
        observacoes_gerais, observacoes_vedacoes, observacoes_haste, observacoes_camisa,
        observacoes_cabeçote_dianteiro, observacoes_cabeçote_traseiro, observacoes_embolo,
        observacoes_bucha_guia, observacoes_amortecimento, observacoes_tirante,
        observacoes_munhao, observacoes_mancal, status, ativo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'finalizado', 1)`,
      [
        osId,
        empresaId,
        testData.osNumero || 'TESTE-GERAL',
        testData.tecnico || 'Time Engenharia',
        testData.data || new Date().toISOString().slice(0, 10),
        testData.nfConserto || null,
        testData.equipamento || null,
        testData.maquina || null,
        testData.osAntiga || null,
        testData.liberadoParaDesenho ? 1 : 0,
        testData.oHaste || null,
        testData.oCamisa || null,
        testData.oCurso || null,
        testData.problema || 'Observações gerais (teste completo)',
        testData.observacoesVedacoes || 'Vedacoes OK (teste)',
        testData.observacoesHaste || 'Haste OK (teste)',
        testData.observacoesCamisa || 'Camisa OK (teste)',
        testData.observacoesCabeçoteDianteiro || 'Cabeçote dianteiro OK (teste)',
        testData.observacoesCabeçoteTraseiro || 'Cabeçote traseiro OK (teste)',
        testData.observacoesEmbolo || 'Êmbolo OK (teste)',
        testData.observacoesBuchaGuia || 'Bucha guia OK (teste)',
        testData.observacoesAmortecimento || 'Amortecimento OK (teste)',
        testData.observacoesTirante || 'Tirante OK (teste)',
        testData.observacoesMunhao || 'Munhão OK (teste)',
        testData.observacoesMancal || 'Mancal OK (teste)'
      ]
    );
    const relatorioId = relRes.insertId;

    // Inserir itens
    const itens = buildAllItems(itemCodes, testData);
    for (const it of itens) {
      await conn.execute(
        `INSERT INTO relatorio_itens (relatorio_id, secao, item_codigo, servico, sim, nao, troca, inclusao, dimensao, observacao, ordem)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          relatorioId,
          it.secao,
          it.item_codigo,
          it.servico,
          it.sim,
          it.nao,
          it.troca,
          it.inclusao,
          it.dimensao,
          it.observacao,
          it.ordem,
        ]
      );
    }

    // Inserir materiais
    const materiais = buildMateriais(testData);
    for (const m of materiais) {
      await conn.execute(
        `INSERT INTO relatorio_materiais_compra (relatorio_id, secao, medidas, material) VALUES (?, ?, ?, ?)`,
        [relatorioId, m.secao, m.medidas, m.material]
      );
    }

    // Leituras de verificação
    const [itCount] = await conn.execute(
      'SELECT secao, COUNT(*) as total FROM relatorio_itens WHERE relatorio_id = ? GROUP BY secao ORDER BY secao',
      [relatorioId]
    );
    const [matRows] = await conn.execute(
      'SELECT secao, medidas, material FROM relatorio_materiais_compra WHERE relatorio_id = ? ORDER BY id',
      [relatorioId]
    );

    console.log('✅ Relatório criado:', relatorioId);
    console.table(itCount);
    console.log('🔧 Materiais:');
    console.table(matRows);
    console.log(`Abra /RELATORIOS?id=${relatorioId} para visualizar (quando o frontend estiver rodando).`);
  } catch (err) {
    console.error('❌ Erro:', err.message);
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

main();
