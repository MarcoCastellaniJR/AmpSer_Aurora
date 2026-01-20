import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'castellani',
  database: process.env.DATABASE_NAME || 'fabrica',
};

const ITEM_CODES = {
  VEDACOES: [
    { codigo: "VEDACOES_01", servico: "ANEL RASPADOR", ordem: 1 },
    { codigo: "VEDACOES_02", servico: "ANEL DE VEDAÇÃO", ordem: 2 },
    { codigo: "VEDACOES_03", servico: "ANEL GUIA", ordem: 3 },
    { codigo: "VEDACOES_04", servico: "ANEL RASPADOR (L)", ordem: 4 },
    { codigo: "VEDACOES_05", servico: "ANEL DE VEDAÇÃO (L)", ordem: 5 },
    { codigo: "VEDACOES_06", servico: "ANEL GUIA (L)", ordem: 6 }
  ],
  HASTE: [
    { codigo: "HASTE_01", servico: "RETÍFICA DA HASTE", ordem: 1 },
    { codigo: "HASTE_02", servico: "SOLDA E USINAGEM", ordem: 2 },
    { codigo: "HASTE_03", servico: "CROMAGEM OU BICROMAGEM DURA", ordem: 3 },
    { codigo: "HASTE_04", servico: "BRUNIMENTO DA HASTE", ordem: 4 },
    { codigo: "HASTE_05", servico: "USINAGEM DA ROSCA", ordem: 5 },
    { codigo: "HASTE_06", servico: "FABRICAÇÃO", ordem: 6 },
    { codigo: "HASTE_07", servico: "TROCA DA HASTE", ordem: 7 }
  ],
  CAMISA: [
    { codigo: "CAMISA_01", servico: "BRUNIMENTO DA CAMISA", ordem: 1 },
    { codigo: "CAMISA_02", servico: "MANDRILAMENTO DA CAMISA", ordem: 2 },
    { codigo: "CAMISA_03", servico: "CROMEÇÃO INTERNA", ordem: 3 },
    { codigo: "CAMISA_04", servico: "FABRICAÇÃO", ordem: 4 },
    { codigo: "CAMISA_05", servico: "TROCA DA CAMISA", ordem: 5 }
  ],
  CABECOTE_DIANTEIRO: [
    { codigo: "CABECOTE_DIANT_01", servico: "RETIFICA DE CABEÇOTE", ordem: 1 },
    { codigo: "CABECOTE_DIANT_02", servico: "BRUNIMENTO DO ALOJAMENTO", ordem: 2 },
    { codigo: "CABECOTE_DIANT_03", servico: "FABRICAÇÃO", ordem: 3 },
    { codigo: "CABECOTE_DIANT_04", servico: "TROCA DO CABEÇOTE DIANTEIRO", ordem: 4 }
  ],
  CABECOTE_TRASEIRO: [
    { codigo: "CABECOTE_TRAS_01", servico: "RETIFICA DE CABEÇOTE", ordem: 1 },
    { codigo: "CABECOTE_TRAS_02", servico: "BRUNIMENTO DO ALOJAMENTO", ordem: 2 },
    { codigo: "CABECOTE_TRAS_03", servico: "FABRICAÇÃO", ordem: 3 },
    { codigo: "CABECOTE_TRAS_04", servico: "TROCA DO CABEÇOTE TRASEIRO", ordem: 4 }
  ],
  EMBOLO: [
    { codigo: "EMBOLO_01", servico: "RETÍFICA DO ÊMBOLO", ordem: 1 },
    { codigo: "EMBOLO_02", servico: "BRUNIMENTO DO ÊMBOLO", ordem: 2 },
    { codigo: "EMBOLO_03", servico: "FABRICAÇÃO", ordem: 3 },
    { codigo: "EMBOLO_04", servico: "TROCA DO ÊMBOLO", ordem: 4 }
  ],
  BUCHA_GUIA: [
    { codigo: "BUCHA_GUIA_01", servico: "RETÍFICA DE BUCHA GUIA", ordem: 1 },
    { codigo: "BUCHA_GUIA_02", servico: "BRUNIMENTO DE BUCHA GUIA", ordem: 2 },
    { codigo: "BUCHA_GUIA_03", servico: "FABRICAÇÃO", ordem: 3 },
    { codigo: "BUCHA_GUIA_04", servico: "TROCA DA BUCHA GUIA", ordem: 4 }
  ],
  AMORTECIMENTO: [
    { codigo: "AMORTECIMENTO_01", servico: "USINAGEM", ordem: 1 },
    { codigo: "AMORTECIMENTO_02", servico: "FABRICAÇÃO", ordem: 2 },
    { codigo: "AMORTECIMENTO_03", servico: "TROCA DO AMORTECIMENTO", ordem: 3 }
  ],
  TIRANTE: [
    { codigo: "TIRANTE_01", servico: "RETÍFICA DO TIRANTE", ordem: 1 },
    { codigo: "TIRANTE_02", servico: "BRUNIMENTO DO TIRANTE", ordem: 2 },
    { codigo: "TIRANTE_03", servico: "FABRICAÇÃO", ordem: 3 },
    { codigo: "TIRANTE_04", servico: "TROCA DO TIRANTE", ordem: 4 }
  ],
  MUNHAO: [
    { codigo: "MUNHAO_01", servico: "RETÍFICA DO MUNHÃO", ordem: 1 },
    { codigo: "MUNHAO_02", servico: "SOLDA E USINAGEM", ordem: 2 },
    { codigo: "MUNHAO_03", servico: "FABRICAÇÃO", ordem: 3 },
    { codigo: "MUNHAO_04", servico: "TROCA DO MUNHÃO", ordem: 4 }
  ],
  MANCAL: [
    { codigo: "MANCAL_01", servico: "RETÍFICA DE MANCAL", ordem: 1 },
    { codigo: "MANCAL_02", servico: "BRUNIMENTO DE MANCAL", ordem: 2 },
    { codigo: "MANCAL_03", servico: "FABRICAÇÃO", ordem: 3 },
    { codigo: "MANCAL_04", servico: "TROCA DO MANCAL", ordem: 4 }
  ]
};

async function getConnection() {
  return await mysql.createConnection(dbConfig);
}

async function ensureAtivoColumn(conn: mysql.Connection) {
  const [cols] = await conn.query(
    "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='relatorios' AND COLUMN_NAME='ativo'"
  );
  if ((cols as any[]).length === 0) {
    await conn.query('ALTER TABLE relatorios ADD COLUMN ativo TINYINT(1) DEFAULT 1');
  }
  await conn.query('UPDATE relatorios SET ativo = 1 WHERE ativo IS NULL');
}

// GET - Listar ou buscar um relatório específico
export async function GET(request: NextRequest) {
  let connection;
  try {
    connection = await getConnection();
    await ensureAtivoColumn(connection);
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const osId = searchParams.get('osId');

    // Se tem ID, buscar relatório específico
    if (id) {
      const [rows] = await connection.execute(
        `SELECT r.*, os.codigo AS codigo_os, os.descricao AS descricao_os, e.nome AS empresa_nome
         FROM relatorios r
         LEFT JOIN os ON r.os_id = os.id
         LEFT JOIN empresas e ON r.empresa_id = e.id
         WHERE r.id = ? AND r.ativo = 1`,
        [id]
      );

      const relatorios = rows as any[];
      if (relatorios.length === 0) {
        return NextResponse.json({ error: 'Relatório não encontrado' }, { status: 404 });
      }

      const relatorio = relatorios[0];

      // Buscar TODOS os itens do relatório da tabela centralizada
      const [itens] = await connection.execute(
        `SELECT * FROM relatorio_itens WHERE relatorio_id = ? ORDER BY secao, ordem`,
        [id]
      );

      // Buscar vedações (mantida da estrutura antiga)
      const [vedacoes] = await connection.execute(
        `SELECT * FROM relatorio_vedacoes WHERE relatorio_id = ?`,
        [id]
      );

      // Buscar materiais
      const [materiais] = await connection.execute(
        `SELECT * FROM relatorio_materiais_compra WHERE relatorio_id = ?`,
        [id]
      );

      // Organizar itens por seção
      const itensPorSecao: any = {};
      (itens as any[]).forEach(item => {
        if (!itensPorSecao[item.secao]) {
          itensPorSecao[item.secao] = [];
        }
        itensPorSecao[item.secao].push({
          item_codigo: item.item_codigo,
          servico: item.servico,
          sim: item.sim === 1,
          nao: item.nao === 1,
          troca: item.troca === 1,
          inclusao: item.inclusao === 1,
          dimensao: item.dimensao,
          observacao: item.observacao,
          ordem: item.ordem
        });
      });

      return NextResponse.json({
        ...relatorio,
        vedacoes,
        hasteServicos: itensPorSecao['HASTE'] || [],
        camisaServicos: itensPorSecao['CAMISA'] || [],
        cabeçoteDianteiroServicos: itensPorSecao['CABECOTE_DIANTEIRO'] || [],
        cabeçoteTraseirosServicos: itensPorSecao['CABECOTE_TRASEIRO'] || [],
        emboloServicos: itensPorSecao['EMBOLO'] || [],
        buchaGuiaServicos: itensPorSecao['BUCHA_GUIA'] || [],
        amortecimentoServicos: itensPorSecao['AMORTECIMENTO'] || [],
        tiranteServicos: itensPorSecao['TIRANTE'] || [],
        munhaoServicos: itensPorSecao['MUNHAO'] || [],
        mancalServicos: itensPorSecao['MANCAL'] || [],
        materiaisPraCompra: materiais
      });
    }

    // Se tem osId, buscar relatório por OS
    if (osId) {
      const [rows] = await connection.execute(
        `SELECT r.id, r.os_id, os.codigo AS codigo_os 
         FROM relatorios r
         LEFT JOIN os ON r.os_id = os.id
         WHERE r.os_id = ? AND r.ativo = 1
         LIMIT 1`,
        [osId]
      );

      const relatorios = rows as any[];
      if (relatorios.length === 0) {
        return NextResponse.json({ error: 'Relatório não encontrado para esta OS' }, { status: 404 });
      }

      return NextResponse.json(relatorios[0]);
    }

    // Listar todos os relatórios ativos
    const [rows] = await connection.execute(
      `SELECT r.id, r.os_id, os.codigo AS codigo_os, os.descricao AS descricao_os, os.status AS os_status, r.ativo AS relatorio_ativo
       FROM relatorios r
       LEFT JOIN os ON r.os_id = os.id
       WHERE r.ativo = 1 AND (os.status = 'ativa' OR os.status IS NULL)
       ORDER BY r.id DESC`
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar relatórios:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar relatórios', details: (error as Error).message },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// POST - Criar novo relatório
export async function POST(request: NextRequest) {
  let connection;
  try {
    connection = await getConnection();
    await ensureAtivoColumn(connection);
    const body = await request.json();
    
    const {
      osId,
      osNumero,
      empresaId,
      vedacoes,
      observacoesGerais,
      observacoesVedacoes,
      observacoesHaste,
      observacoesCamisa,
      observacoesCabeçoteDianteiro,
      observacoesCabeçoteTraseiro,
      observacoesEmbolo,
      observacoesBuchaGuia,
      observacoesAmortecimento,
      observacoesTirante,
      observacoesMunhao,
      observacoesMancal,
      itensServicos, // NOVA ESTRUTURA: array de todos os itens com códigos únicos
      materiaisPraCompra
    } = body;

    if (!osId || !empresaId) {
      return NextResponse.json({ error: 'osId e empresaId são obrigatórios' }, { status: 400 });
    }

    await connection.beginTransaction();

    // Inserir relatório principal
    const [relatorioResult] = await connection.execute(
      `INSERT INTO relatorios (
        os_id, empresa_id, os_numero, 
        observacoes_gerais, observacoes_vedacoes, observacoes_haste, observacoes_camisa,
        observacoes_cabeçote_dianteiro, observacoes_cabeçote_traseiro, observacoes_embolo,
        observacoes_bucha_guia, observacoes_amortecimento, observacoes_tirante,
        observacoes_munhao, observacoes_mancal, status, ativo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'finalizado', 1)`,
      [
        osId, empresaId, osNumero || null,
        observacoesGerais || null, observacoesVedacoes || null, observacoesHaste || null,
        observacoesCamisa || null, observacoesCabeçoteDianteiro || null, observacoesCabeçoteTraseiro || null,
        observacoesEmbolo || null, observacoesBuchaGuia || null, observacoesAmortecimento || null,
        observacoesTirante || null, observacoesMunhao || null, observacoesMancal || null
      ]
    );

    const relatorioId = (relatorioResult as any).insertId;

    // Inserir vedações (mantida da estrutura antiga por ter lógica diferente)
    if (vedacoes && Array.isArray(vedacoes) && vedacoes.length > 0) {
      for (const vedacao of vedacoes) {
        const { vedacaoId, medidas, quantidade, troca, inclusao, usoId, observacoes } = vedacao;
        await connection.execute(
          `INSERT INTO relatorio_vedacoes 
           (relatorio_id, vedacao_id, medidas, quantidade, troca, inclusao, uso_id, observacoes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            relatorioId,
            vedacaoId && vedacaoId !== '' ? vedacaoId : null,
            medidas || null,
            quantidade || 1,
            troca ? 1 : 0,
            inclusao ? 1 : 0,
            usoId && usoId !== '' ? usoId : null,
            observacoes || null,
          ]
        );
      }
    }

    // Inserir TODOS os itens na tabela centralizada
    if (itensServicos && Array.isArray(itensServicos) && itensServicos.length > 0) {
      for (const item of itensServicos) {
        const {
          secao,
          item_codigo,
          servico,
          sim,
          nao,
          troca,
          inclusao,
          dimensao,
          observacao,
          ordem
        } = item;

        await connection.execute(
          `INSERT INTO relatorio_itens (
            relatorio_id, secao, item_codigo, servico, sim, nao, troca, inclusao,
            dimensao, observacao, ordem
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            relatorioId,
            secao,
            item_codigo,
            servico,
            sim ? 1 : 0,
            nao ? 1 : 0,
            troca ? 1 : 0,
            inclusao ? 1 : 0,
            dimensao || null,
            observacao || null,
            ordem || 0
          ]
        );
      }
    }

    // Inserir materiais para compra
    if (materiaisPraCompra && Array.isArray(materiaisPraCompra) && materiaisPraCompra.length > 0) {
      for (const mat of materiaisPraCompra) {
        const { secao, medidas, material } = mat;
        await connection.execute(
          `INSERT INTO relatorio_materiais_compra (relatorio_id, secao, medidas, material)
           VALUES (?, ?, ?, ?)`,
          [relatorioId, secao || '', medidas || '', material || '']
        );
      }
    }

    await connection.commit();

    return NextResponse.json({
      success: true,
      relatorioId: Number(relatorioId),
      message: 'Relatório criado com sucesso!',
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error('Erro ao criar relatório:', error);
    return NextResponse.json(
      { error: 'Erro ao criar relatório', details: (error as Error).message },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// PUT - Atualizar relatório existente
export async function PUT(request: NextRequest) {
  let connection;
  try {
    connection = await getConnection();
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const relatorioIdFromQuery = searchParams.get('id');

    const {
      observacoesGerais,
      observacoesVedacoes,
      observacoesHaste,
      observacoesCamisa,
      observacoesCabeçoteDianteiro,
      observacoesCabeçoteTraseiro,
      observacoesEmbolo,
      observacoesBuchaGuia,
      observacoesAmortecimento,
      observacoesTirante,
      observacoesMunhao,
      observacoesMancal,
      vedacoes,
      itensServicos, // NOVA ESTRUTURA
      materiaisPraCompra,
      relatorioId: relatorioIdFromBody
    } = body;

    const relatorioId = relatorioIdFromBody || relatorioIdFromQuery;

    if (!relatorioId) {
      return NextResponse.json({ error: 'relatorioId é obrigatório' }, { status: 400 });
    }

    await connection.beginTransaction();

    // Atualizar observações gerais do relatório
    await connection.execute(
      `UPDATE relatorios SET
        observacoes_gerais = ?,
        observacoes_vedacoes = ?,
        observacoes_haste = ?,
        observacoes_camisa = ?,
        observacoes_cabeçote_dianteiro = ?,
        observacoes_cabeçote_traseiro = ?,
        observacoes_embolo = ?,
        observacoes_bucha_guia = ?,
        observacoes_amortecimento = ?,
        observacoes_tirante = ?,
        observacoes_munhao = ?,
        observacoes_mancal = ?
       WHERE id = ?`,
      [
        observacoesGerais || null,
        observacoesVedacoes || null,
        observacoesHaste || null,
        observacoesCamisa || null,
        observacoesCabeçoteDianteiro || null,
        observacoesCabeçoteTraseiro || null,
        observacoesEmbolo || null,
        observacoesBuchaGuia || null,
        observacoesAmortecimento || null,
        observacoesTirante || null,
        observacoesMunhao || null,
        observacoesMancal || null,
        relatorioId
      ]
    );

    // Deletar vedações antigas e inserir novas
    await connection.execute(`DELETE FROM relatorio_vedacoes WHERE relatorio_id = ?`, [relatorioId]);
    if (vedacoes && Array.isArray(vedacoes) && vedacoes.length > 0) {
      for (const vedacao of vedacoes) {
        const { vedacaoId, medidas, quantidade, troca, inclusao, usoId, observacoes } = vedacao;
        await connection.execute(
          `INSERT INTO relatorio_vedacoes 
           (relatorio_id, vedacao_id, medidas, quantidade, troca, inclusao, uso_id, observacoes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            relatorioId,
            vedacaoId && vedacaoId !== '' ? vedacaoId : null,
            medidas || null,
            quantidade || 1,
            troca ? 1 : 0,
            inclusao ? 1 : 0,
            usoId && usoId !== '' ? usoId : null,
            observacoes || null,
          ]
        );
      }
    }

    // Deletar TODOS os itens antigos e inserir novos (UPSERT baseado em item_codigo)
    await connection.execute(`DELETE FROM relatorio_itens WHERE relatorio_id = ?`, [relatorioId]);
    
    if (itensServicos && Array.isArray(itensServicos) && itensServicos.length > 0) {
      for (const item of itensServicos) {
        const {
          secao,
          item_codigo,
          servico,
          sim,
          nao,
          troca,
          inclusao,
          dimensao,
          dimensoes,
          observacao,
          ordem
        } = item;

        await connection.execute(
          `INSERT INTO relatorio_itens (
            relatorio_id, secao, item_codigo, servico, sim, nao, troca, inclusao,
            dimensao, observacao, ordem
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            relatorioId,
            secao ?? null,
            item_codigo ?? null,
            servico ?? null,
            sim ? 1 : 0,
            nao ? 1 : 0,
            troca ? 1 : 0,
            inclusao ? 1 : 0,
            dimensao ?? dimensoes ?? null,
            observacao ?? null,
            ordem ?? 0
          ]
        );
      }
    }

    // Deletar materiais antigos e inserir novos
    await connection.execute(`DELETE FROM relatorio_materiais_compra WHERE relatorio_id = ?`, [relatorioId]);
    if (materiaisPraCompra && Array.isArray(materiaisPraCompra) && materiaisPraCompra.length > 0) {
      for (const mat of materiaisPraCompra) {
        const { secao, medidas, material } = mat;
        await connection.execute(
          `INSERT INTO relatorio_materiais_compra (relatorio_id, secao, medidas, material)
           VALUES (?, ?, ?, ?)`,
          [relatorioId, secao || '', medidas || '', material || '']
        );
      }
    }

    await connection.commit();

    return NextResponse.json({
      success: true,
      relatorioId: Number(relatorioId),
      message: 'Relatório atualizado com sucesso!',
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error('Erro ao atualizar relatório:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar relatório', details: (error as Error).message },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// DELETE - Soft delete do relatório
export async function DELETE(request: NextRequest) {
  let connection;
  try {
    connection = await getConnection();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID do relatório é obrigatório' }, { status: 400 });
    }

    await connection.execute(
      `UPDATE relatorios SET ativo = 0 WHERE id = ?`,
      [id]
    );

    return NextResponse.json({
      success: true,
      message: 'Relatório desativado com sucesso!',
    });
  } catch (error) {
    console.error('Erro ao desativar relatório:', error);
    return NextResponse.json(
      { error: 'Erro ao desativar relatório', details: (error as Error).message },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}
