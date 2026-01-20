import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'root',
  database: process.env.DATABASE_NAME || 'fabrica',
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

export async function POST(request: NextRequest) {
  let connection;
  try {
    connection = await getConnection();
    await ensureAtivoColumn(connection);
    const body = await request.json();
    
    const { osId, osNumero, empresaId, vedacoes, observacoesGerais, observacoesVedacoes, observacoesHaste, observacoesCamisa, observacoesCabeçoteDianteiro, observacoesCabeçoteTraseiro, hasteServicos, camisaServicos, cabeçoteDianteiroServicos, cabeçoteTraseirosServicos, emboloServicos, observacoesEmbolo, buchaGuiaServicos, observacoesBuchaGuia, amortecimentoServicos, observacoesAmortecimento, tiranteServicos, observacoesTirante, munhaoServicos, observacoesMunhao, mancalServicos, observacoesMancal, materiaisPraCompra } = body;

    if (!osId || !empresaId) {
      return NextResponse.json({ error: 'osId e empresaId são obrigatórios' }, { status: 400 });
    }

    // Iniciar transação
    await connection.beginTransaction();

    // Inserir relatório
    const [relatorioResult] = await connection.execute(
      `INSERT INTO relatorios (os_id, empresa_id, os_numero, observacoes_gerais, observacoes_vedacoes, observacoes_haste, observacoes_camisa, observacoes_cabeçote_dianteiro, observacoes_cabeçote_traseiro, observacoes_embolo, observacoes_bucha_guia, observacoes_amortecimento, observacoes_tirante, observacoes_munhao, observacoes_mancal, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'finalizado')`,
      [osId, empresaId, osNumero || null, observacoesGerais || null, observacoesVedacoes || null, observacoesHaste || null, observacoesCamisa || null, observacoesCabeçoteDianteiro || null, observacoesCabeçoteTraseiro || null, observacoesEmbolo || null, observacoesBuchaGuia || null, observacoesAmortecimento || null, observacoesTirante || null, observacoesMunhao || null, observacoesMancal || null]
    );

    const relatorioId = (relatorioResult as any).insertId;

    // Inserir vedações do relatório
    if (vedacoes && Array.isArray(vedacoes) && vedacoes.length > 0) {
      for (const vedacao of vedacoes) {
        const { vedacaoId, medidas, quantidade, troca, inclusao, usoId, observacoes } = vedacao;
        
        const [vedacaoResult] = await connection.execute(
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

    // Inserir serviços de haste
    if (hasteServicos && Array.isArray(hasteServicos) && hasteServicos.length > 0) {
      for (const hs of hasteServicos) {
        const { servico, sim, nao, dimensao, observacao, motivo } = hs;
        await connection.execute(
          `INSERT INTO relatorio_haste_servicos (relatorio_id, servico, sim, nao, dimensao, motivo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensao || null, observacao || motivo || null]
        );
      }
    }

    // Inserir serviços de camisa
    if (camisaServicos && Array.isArray(camisaServicos) && camisaServicos.length > 0) {
      for (const cs of camisaServicos) {
        const { servico, sim, nao, feitoFeito, observacao, motivo } = cs;
        await connection.execute(
          `INSERT INTO relatorio_camisa_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, feitoFeito ? 1 : 0, observacao || motivo || null]
        );
      }
    }

    // Inserir serviços de cabeçote dianteiro
    if (cabeçoteDianteiroServicos && Array.isArray(cabeçoteDianteiroServicos) && cabeçoteDianteiroServicos.length > 0) {
      for (const cds of cabeçoteDianteiroServicos) {
        const { servico, sim, nao, feitoFeito, observacao, motivo } = cds;
        await connection.execute(
          `INSERT INTO relatorio_cabeçote_dianteiro_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, feitoFeito ? 1 : 0, observacao || motivo || null]
        );
      }
    }

    // Inserir serviços de cabeçote traseiro
    if (cabeçoteTraseirosServicos && Array.isArray(cabeçoteTraseirosServicos) && cabeçoteTraseirosServicos.length > 0) {
      for (const cts of cabeçoteTraseirosServicos) {
        const { servico, sim, nao, feitoFeito, observacao, motivo } = cts;
        await connection.execute(
          `INSERT INTO relatorio_cabeçote_traseiro_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, feitoFeito ? 1 : 0, observacao || motivo || null]
        );
      }
    }

    // Inserir serviços de embolo
    if (emboloServicos && Array.isArray(emboloServicos) && emboloServicos.length > 0) {
      for (const es of emboloServicos) {
        const { servico, sim, nao, dimensoes, observacao } = es;
        await connection.execute(
          `INSERT INTO relatorio_embolo_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Inserir serviços de bucha guia
    if (buchaGuiaServicos && Array.isArray(buchaGuiaServicos) && buchaGuiaServicos.length > 0) {
      for (const bs of buchaGuiaServicos) {
        const { servico, sim, nao, dimensoes, observacao } = bs;
        await connection.execute(
          `INSERT INTO relatorio_bucha_guia_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Inserir serviços de amortecimento
    if (amortecimentoServicos && Array.isArray(amortecimentoServicos) && amortecimentoServicos.length > 0) {
      for (const am of amortecimentoServicos) {
        const { servico, sim, nao, dimensoes, observacao } = am;
        await connection.execute(
          `INSERT INTO relatorio_amortecimento_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Inserir serviços de tirante
    if (tiranteServicos && Array.isArray(tiranteServicos) && tiranteServicos.length > 0) {
      for (const ts of tiranteServicos) {
        const { servico, sim, nao, dimensoes, observacao } = ts;
        await connection.execute(
          `INSERT INTO relatorio_tirante_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Inserir serviços de munhão
    if (munhaoServicos && Array.isArray(munhaoServicos) && munhaoServicos.length > 0) {
      for (const ms of munhaoServicos) {
        const { servico, sim, nao, dimensoes, observacao } = ms;
        await connection.execute(
          `INSERT INTO relatorio_munhao_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Inserir serviços de mancal
    if (mancalServicos && Array.isArray(mancalServicos) && mancalServicos.length > 0) {
      for (const ms of mancalServicos) {
        const { servico, sim, nao, dimensoes, observacao } = ms;
        await connection.execute(
          `INSERT INTO relatorio_mancal_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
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
          [relatorioId, secao || '', medidas || null, material || null]
        );
      }
    }

    await connection.commit();

    return NextResponse.json({
      success: true,
      relatorioId,
      message: 'Relatório salvo com sucesso!',
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error('Erro ao salvar relatório:', error);
    return NextResponse.json(
      { error: 'Erro ao salvar relatório', details: (error as Error).message },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

export async function GET(request: NextRequest) {
  let connection;
  try {
    connection = await getConnection();
    await ensureAtivoColumn(connection);
    const { searchParams } = new URL(request.url);
    const relatorioId = searchParams.get('id');

    if (relatorioId) {
      // 1. Buscar relatório base
      const [relatorioRows] = await connection.execute(
        `SELECT r.*, r.ativo as relatorio_ativo, e.nome as empresa_nome, os.codigo AS codigo_os, os.descricao AS os_nome, os.status AS os_status 
         FROM relatorios r
         LEFT JOIN empresas e ON r.empresa_id = e.id
         LEFT JOIN os ON r.os_id = os.id
         WHERE r.id = ?`,
        [relatorioId]
      );

      if ((relatorioRows as any).length === 0) {
        return NextResponse.json({ error: 'Relatório não encontrado' }, { status: 404 });
      }

      const relatorio = (relatorioRows as any)[0];

      // 2. Buscar tabelas relacionadas
      // Vedações (mapping keys)
      const [vedacoesRows] = await connection.execute(
        `SELECT id, vedacao_id as vedacaoId, medidas, quantidade, troca, inclusao, uso_id as usoId, observacoes 
         FROM relatorio_vedacoes 
         WHERE relatorio_id = ?`, 
        [relatorioId]
      );
      relatorio.vedacoes = vedacoesRows;

      // Haste (mapping motivo -> observacao, keeping dimensao)
      const [hasteRows] = await connection.execute(`SELECT * FROM relatorio_haste_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.hasteServicos = (hasteRows as any[]).map(r => ({ ...r, dimensao: r.dimensao, observacao: r.motivo }));

      // Camisa (mapping motivo -> observacao, keeping feito_feito)
      const [camisaRows] = await connection.execute(`SELECT * FROM relatorio_camisa_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.camisaServicos = (camisaRows as any[]).map(r => ({ ...r, feitoFeito: r.feito_feito, observacao: r.motivo }));

      // Cabeçote Dianteiro (mapping motivo -> observacao, keeping feito_feito)
      const [headDiantRows] = await connection.execute(`SELECT * FROM relatorio_cabeçote_dianteiro_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.cabeçoteDianteiroServicos = (headDiantRows as any[]).map(r => ({ ...r, feitoFeito: r.feito_feito, observacao: r.motivo }));

      // Cabeçote Traseiro (mapping motivo -> observacao, keeping feito_feito)
      const [headTrasRows] = await connection.execute(`SELECT * FROM relatorio_cabeçote_traseiro_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.cabeçoteTraseirosServicos = (headTrasRows as any[]).map(r => ({ ...r, feitoFeito: r.feito_feito, observacao: r.motivo }));

      // Embolo (dimensoes, observacao)
      const [emboloRows] = await connection.execute(`SELECT * FROM relatorio_embolo_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.emboloServicos = (emboloRows as any[]).map(r => ({ ...r, dimensoes: r.dimensoes, observacao: r.observacao }));

      // Bucha Guia (dimensoes, observacao)
      const [buchaRows] = await connection.execute(`SELECT * FROM relatorio_bucha_guia_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.buchaGuiaServicos = (buchaRows as any[]).map(r => ({ ...r, dimensoes: r.dimensoes, observacao: r.observacao }));

      // Amortecimento (dimensoes, observacao)
      const [amortRows] = await connection.execute(`SELECT * FROM relatorio_amortecimento_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.amortecimentoServicos = (amortRows as any[]).map(r => ({ ...r, dimensoes: r.dimensoes, observacao: r.observacao }));

      // Tirante (dimensoes, observacao)
      const [tiranteRows] = await connection.execute(`SELECT * FROM relatorio_tirante_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.tiranteServicos = (tiranteRows as any[]).map(r => ({ ...r, dimensoes: r.dimensoes, observacao: r.observacao }));

      // Munhao (dimensoes, observacao)
      const [munhaoRows] = await connection.execute(`SELECT * FROM relatorio_munhao_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.munhaoServicos = (munhaoRows as any[]).map(r => ({ ...r, dimensoes: r.dimensoes, observacao: r.observacao }));

      // Mancal (dimensoes, observacao)
      const [mancalRows] = await connection.execute(`SELECT * FROM relatorio_mancal_servicos WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.mancalServicos = (mancalRows as any[]).map(r => ({ ...r, dimensoes: r.dimensoes, observacao: r.observacao }));

      // Materiais para compra
      const [materiaisRows] = await connection.execute(`SELECT secao, medidas, material FROM relatorio_materiais_compra WHERE relatorio_id = ?`, [relatorioId]);
      relatorio.materiaisPraCompra = materiaisRows;

      return NextResponse.json(relatorio);
    } else {
      // Listar relatórios
      const [rows] = await connection.execute(
        `SELECT r.id, r.os_id, r.empresa_id, r.os_numero, r.data_criacao, r.status,
                r.ativo as relatorio_ativo,
                e.nome as empresa_nome, os.codigo AS codigo_os, os.descricao AS os_nome, os.status AS os_status
         FROM relatorios r
         LEFT JOIN empresas e ON r.empresa_id = e.id
         LEFT JOIN os ON r.os_id = os.id
         WHERE r.ativo = 1
         ORDER BY r.data_criacao DESC
         LIMIT 50`
      );

      return NextResponse.json(rows);
    }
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

export async function PUT(request: NextRequest) {
  let connection;
  try {
    connection = await getConnection();
    await ensureAtivoColumn(connection);
    const { searchParams } = new URL(request.url);
    const relatorioId = searchParams.get('id');

    if (!relatorioId) {
      return NextResponse.json({ error: 'ID do relatório é obrigatório' }, { status: 400 });
    }

    const body = await request.json();
    const { osId, osNumero, empresaId, vedacoes, observacoesGerais, observacoesVedacoes, observacoesHaste, observacoesCamisa, observacoesCabeçoteDianteiro, observacoesCabeçoteTraseiro, hasteServicos, camisaServicos, cabeçoteDianteiroServicos, cabeçoteTraseirosServicos, emboloServicos, observacoesEmbolo, buchaGuiaServicos, observacoesBuchaGuia, amortecimentoServicos, observacoesAmortecimento, tiranteServicos, observacoesTirante, munhaoServicos, observacoesMunhao, mancalServicos, observacoesMancal, materiaisPraCompra } = body;

    if (!osId || !empresaId) {
      return NextResponse.json({ error: 'osId e empresaId são obrigatórios' }, { status: 400 });
    }

    // Iniciar transação
    await connection.beginTransaction();

    // Atualizar relatório
    await connection.execute(
      `UPDATE relatorios 
       SET os_id = ?, empresa_id = ?, os_numero = ?, observacoes_gerais = ?, observacoes_vedacoes = ?, observacoes_haste = ?, observacoes_camisa = ?, observacoes_cabeçote_dianteiro = ?, observacoes_cabeçote_traseiro = ?, observacoes_embolo = ?, observacoes_bucha_guia = ?, observacoes_amortecimento = ?, observacoes_tirante = ?, observacoes_munhao = ?, observacoes_mancal = ?
       WHERE id = ?`,
      [osId, empresaId, osNumero || null, observacoesGerais || null, observacoesVedacoes || null, observacoesHaste || null, observacoesCamisa || null, observacoesCabeçoteDianteiro || null, observacoesCabeçoteTraseiro || null, observacoesEmbolo || null, observacoesBuchaGuia || null, observacoesAmortecimento || null, observacoesTirante || null, observacoesMunhao || null, observacoesMancal || null, relatorioId]
    );

    // Deletar vedações antigas
    await connection.execute(`DELETE FROM relatorio_vedacoes WHERE relatorio_id = ?`, [relatorioId]);

    // Inserir novas vedações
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

    // Deletar serviços de haste antigos
    await connection.execute(`DELETE FROM relatorio_haste_servicos WHERE relatorio_id = ?`, [relatorioId]);

    // Inserir novos serviços de haste
    if (hasteServicos && Array.isArray(hasteServicos) && hasteServicos.length > 0) {
      for (const hs of hasteServicos) {
        const { servico, sim, nao, dimensao, observacao, motivo } = hs;
        await connection.execute(
          `INSERT INTO relatorio_haste_servicos (relatorio_id, servico, sim, nao, dimensao, motivo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensao || null, observacao || motivo || null]
        );
      }
    }

    // Deletar serviços de camisa antigos
    await connection.execute(`DELETE FROM relatorio_camisa_servicos WHERE relatorio_id = ?`, [relatorioId]);

    // Inserir novos serviços de camisa
    if (camisaServicos && Array.isArray(camisaServicos) && camisaServicos.length > 0) {
      for (const cs of camisaServicos) {
        const { servico, sim, nao, feitoFeito, observacao, motivo } = cs;
        await connection.execute(
          `INSERT INTO relatorio_camisa_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, feitoFeito ? 1 : 0, observacao || motivo || null]
        );
      }
    }

    // Deletar serviços de cabeçote dianteiro antigos
    await connection.execute(`DELETE FROM relatorio_cabeçote_dianteiro_servicos WHERE relatorio_id = ?`, [relatorioId]);

    // Inserir novos serviços de cabeçote dianteiro
    if (cabeçoteDianteiroServicos && Array.isArray(cabeçoteDianteiroServicos) && cabeçoteDianteiroServicos.length > 0) {
      for (const cds of cabeçoteDianteiroServicos) {
        const { servico, sim, nao, feitoFeito, observacao, motivo } = cds;
        await connection.execute(
          `INSERT INTO relatorio_cabeçote_dianteiro_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, feitoFeito ? 1 : 0, observacao || motivo || null]
        );
      }
    }

    // Deletar serviços de cabeçote traseiro antigos
    await connection.execute(`DELETE FROM relatorio_cabeçote_traseiro_servicos WHERE relatorio_id = ?`, [relatorioId]);

    // Inserir novos serviços de cabeçote traseiro
    if (cabeçoteTraseirosServicos && Array.isArray(cabeçoteTraseirosServicos) && cabeçoteTraseirosServicos.length > 0) {
      for (const cts of cabeçoteTraseirosServicos) {
        const { servico, sim, nao, feitoFeito, observacao, motivo } = cts;
        await connection.execute(
          `INSERT INTO relatorio_cabeçote_traseiro_servicos (relatorio_id, servico, sim, nao, feito_feito, motivo)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, feitoFeito ? 1 : 0, observacao || motivo || null]
        );
      }
    }

    // Deletar serviços de embolo antigos
    await connection.execute(`DELETE FROM relatorio_embolo_servicos WHERE relatorio_id = ?`, [relatorioId]);
    // Inserir novos serviços de embolo
    if (emboloServicos && Array.isArray(emboloServicos) && emboloServicos.length > 0) {
      for (const es of emboloServicos) {
        const { servico, sim, nao, dimensoes, observacao } = es;
        await connection.execute(
          `INSERT INTO relatorio_embolo_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Deletar serviços de bucha guia antigos
    await connection.execute(`DELETE FROM relatorio_bucha_guia_servicos WHERE relatorio_id = ?`, [relatorioId]);
    // Inserir novos serviços de bucha guia
    if (buchaGuiaServicos && Array.isArray(buchaGuiaServicos) && buchaGuiaServicos.length > 0) {
      for (const bs of buchaGuiaServicos) {
        const { servico, sim, nao, dimensoes, observacao } = bs;
        await connection.execute(
          `INSERT INTO relatorio_bucha_guia_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Deletar serviços de amortecimento antigos
    await connection.execute(`DELETE FROM relatorio_amortecimento_servicos WHERE relatorio_id = ?`, [relatorioId]);
    // Inserir novos serviços de amortecimento
    if (amortecimentoServicos && Array.isArray(amortecimentoServicos) && amortecimentoServicos.length > 0) {
      for (const am of amortecimentoServicos) {
        const { servico, sim, nao, dimensoes, observacao } = am;
        await connection.execute(
          `INSERT INTO relatorio_amortecimento_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Deletar serviços de tirante antigos
    await connection.execute(`DELETE FROM relatorio_tirante_servicos WHERE relatorio_id = ?`, [relatorioId]);
    // Inserir novos serviços de tirante
    if (tiranteServicos && Array.isArray(tiranteServicos) && tiranteServicos.length > 0) {
      for (const ts of tiranteServicos) {
        const { servico, sim, nao, dimensoes, observacao } = ts;
        await connection.execute(
          `INSERT INTO relatorio_tirante_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Deletar serviços de munhão antigos
    await connection.execute(`DELETE FROM relatorio_munhao_servicos WHERE relatorio_id = ?`, [relatorioId]);
    // Inserir novos serviços de munhão
    if (munhaoServicos && Array.isArray(munhaoServicos) && munhaoServicos.length > 0) {
      for (const ms of munhaoServicos) {
        const { servico, sim, nao, dimensoes, observacao } = ms;
        await connection.execute(
          `INSERT INTO relatorio_munhao_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Deletar serviços de mancal antigos
    await connection.execute(`DELETE FROM relatorio_mancal_servicos WHERE relatorio_id = ?`, [relatorioId]);
    // Inserir novos serviços de mancal
    if (mancalServicos && Array.isArray(mancalServicos) && mancalServicos.length > 0) {
      for (const ms of mancalServicos) {
        const { servico, sim, nao, dimensoes, observacao } = ms;
        await connection.execute(
          `INSERT INTO relatorio_mancal_servicos (relatorio_id, servico, sim, nao, dimensoes, observacao)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [relatorioId, servico || '', sim ? 1 : 0, nao ? 1 : 0, dimensoes || null, observacao || null]
        );
      }
    }

    // Deletar materiais para compra antigos
    await connection.execute(`DELETE FROM relatorio_materiais_compra WHERE relatorio_id = ?`, [relatorioId]);
    // Inserir novos materiais para compra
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

export async function DELETE(request: NextRequest) {
  let connection;
  try {
    connection = await getConnection();
    await ensureAtivoColumn(connection);
    const { searchParams } = new URL(request.url);
    const relatorioId = searchParams.get('id');

    if (!relatorioId) {
      return NextResponse.json({ error: 'ID do relatório é obrigatório' }, { status: 400 });
    }

    const [result] = await connection.execute(
      'UPDATE relatorios SET ativo = 0 WHERE id = ? LIMIT 1',
      [relatorioId]
    );

    const affected = (result as any)?.affectedRows ?? 0;
    if (affected === 0) {
      return NextResponse.json({ error: 'Relatório não encontrado' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Relatório desativado' });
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
