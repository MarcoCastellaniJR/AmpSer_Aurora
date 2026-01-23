// Mapeamento de códigos únicos para cada item do relatório
// Este arquivo define a estrutura fixa de todos os itens

export const ITEM_CODES = {
  VEDACOES: [
    { codigo: "VEDACOES_01", servico: "ANEL RASPADOR", ordem: 1 },
    { codigo: "VEDACOES_02", servico: "ANEL DE VEDAÇÃO", ordem: 2 },
    { codigo: "VEDACOES_03", servico: "ANEL GUIA", ordem: 3 },
    { codigo: "VEDACOES_04", servico: "ANEL RASPADOR (L)", ordem: 4 },
    { codigo: "VEDACOES_05", servico: "ANEL DE VEDAÇÃO (L)", ordem: 5 },
    { codigo: "VEDACOES_06", servico: "ANEL GUIA (L)", ordem: 6 }
  ],
  HASTE: [
    { codigo: "HASTE_01", servico: "MEDIDA ENCONTRADA HASTE DIANTEIRA", ordem: 1 },
    { codigo: "HASTE_02", servico: "MEDIDA ENCONTRADA HASTE TRASEIRA", ordem: 2 },
    { codigo: "HASTE_03", servico: "BANHO DE CROMO", ordem: 3 },
    { codigo: "HASTE_04", servico: "EMBUCHAMENTO NA PONTA DA HASTE", ordem: 4 },
    { codigo: "HASTE_05", servico: "POLIMENTO SUPERFICIAL", ordem: 5 },
    { codigo: "HASTE_06", servico: "REPASSE DE ROSCA", ordem: 6 },
    { codigo: "HASTE_07", servico: "TROCA DA HASTE", ordem: 7 }
  ],
  CAMISA: [
    { codigo: "CAMISA_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "CAMISA_02", servico: "AJUSTE NO CONVITE DA CAMISA", ordem: 2 },
    { codigo: "CAMISA_03", servico: "ADEQUAÇÃO DE CANAL PARA VEDAÇÃO", ordem: 3 },
    { codigo: "CAMISA_04", servico: "BRUNIMENTO DA CAMISA", ordem: 4 },
    { codigo: "CAMISA_05", servico: "REPASSE DAS ROSCAS", ordem: 5 },
    { codigo: "CAMISA_06", servico: "SOLDAR TAMPA DA CAMISA", ordem: 6 },
    { codigo: "CAMISA_07", servico: "SOLDAR TRINCO", ordem: 7 },
    { codigo: "CAMISA_08", servico: "TROCA DA CAMISA", ordem: 8 },
    { codigo: "CAMISA_09", servico: "TROCA DO PÓRTICO DE ÓLEO", ordem: 9 }
  ],
  CABECOTE_DIANTEIRO: [
    { codigo: "CABECOTE_DIANT_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "CABECOTE_DIANT_02", servico: "FOLGA DIAMETRAL ENTRE CAMISA E CABEÇOTE", ordem: 2 },
    { codigo: "CABECOTE_DIANT_03", servico: "ADEQUAÇÃO DE CANAL PARA VEDAÇÃO", ordem: 3 },
    { codigo: "CABECOTE_DIANT_04", servico: "INCLUSÃO DE VEDAÇÃO PARA MELHORIA", ordem: 4 },
    { codigo: "CABECOTE_DIANT_05", servico: "REPASSE DAS ROSCAS PÓRTICOS DE ÓLEO", ordem: 5 },
    { codigo: "CABECOTE_DIANT_06", servico: "TROCA DO CABEÇOTE", ordem: 6 }
  ],
  CABECOTE_TRASEIRO: [
    { codigo: "CABECOTE_TRAS_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "CABECOTE_TRAS_02", servico: "ADEQUAÇÃO DE CANAL PARA VEDAÇÃO", ordem: 2 },
    { codigo: "CABECOTE_TRAS_03", servico: "INCLUSÃO DE VEDAÇÃO PARA MELHORIA", ordem: 3 },
    { codigo: "CABECOTE_TRAS_04", servico: "REPASSE DAS ROSCAS PÓRTICOS DE ÓLEO", ordem: 4 },
    { codigo: "CABECOTE_TRAS_05", servico: "TROCA DO CABEÇOTE", ordem: 5 }
  ],
  EMBOLO: [
    { codigo: "EMBOLO_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "EMBOLO_02", servico: "ADEQUAÇÃO DOS ALOJAMENTOS P/ VEDAÇÃO", ordem: 2 },
    { codigo: "EMBOLO_03", servico: "INCLUSÃO DE VEDAÇÃO", ordem: 3 },
    { codigo: "EMBOLO_04", servico: "TROCA DO EMBOLO", ordem: 4 }
  ],
  BUCHA_GUIA: [
    { codigo: "BUCHA_GUIA_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "BUCHA_GUIA_02", servico: "ADEQUAÇÃO DIAMETRAL DA BUCHA P/ CABEÇOTE DO CILINDRO", ordem: 2 },
    { codigo: "BUCHA_GUIA_03", servico: "AJUSTE DE ALOJAMENTO", ordem: 3 },
    { codigo: "BUCHA_GUIA_04", servico: "TROCA DA BUCHA GUIA", ordem: 4 }
  ],
  AMORTECIMENTO: [
    { codigo: "AMORTECIMENTO_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "AMORTECIMENTO_02", servico: "MELHORIA DO SISTEMA DE AMORTECIMENTO DO CILINDRO", ordem: 2 },
    { codigo: "AMORTECIMENTO_03", servico: "TROCA DA BUCHA DE AMORTECIMENTO", ordem: 3 }
  ],
  TIRANTE: [
    { codigo: "TIRANTE_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "TIRANTE_02", servico: "REPASSE DAS ROSCAS DOS TIRANTES", ordem: 2 },
    { codigo: "TIRANTE_03", servico: "TROCA DOS TIRANTES", ordem: 3 }
  ],
  MUNHAO: [
    { codigo: "MUNHAO_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "MUNHAO_02", servico: "SOLDAGEM", ordem: 2 },
    { codigo: "MUNHAO_03", servico: "EMBUCHAMENTO", ordem: 3 },
    { codigo: "MUNHAO_04", servico: "REFAZER FURO", ordem: 4 },
    { codigo: "MUNHAO_05", servico: "REPASSE DAS ROSCAS", ordem: 5 },
    { codigo: "MUNHAO_06", servico: "TROCA DO MUNHÃO", ordem: 6 }
  ],
  MANCAL: [
    { codigo: "MANCAL_01", servico: "MEDIDA ENCONTRADA", ordem: 1 },
    { codigo: "MANCAL_02", servico: "REFAZER FUROS", ordem: 2 },
    { codigo: "MANCAL_03", servico: "REPASSE DAS ROSCAS", ordem: 3 },
    { codigo: "MANCAL_04", servico: "TROCA DO MANCAL", ordem: 4 }
  ]
} as const;

// Função para inicializar dados vazios de uma seção
export function initSecaoData(secao: keyof typeof ITEM_CODES) {
  return ITEM_CODES[secao].map(item => ({
    item_codigo: item.codigo,
    servico: item.servico,
    sim: false,
    nao: false,
    troca: false,
    inclusao: false,
    dimensao: '',
    observacao: '',
    ordem: item.ordem
  }));
}

// Função para mesclar dados carregados com estrutura padrão
export function mergeSecaoData(secao: keyof typeof ITEM_CODES, loadedData: any[]) {
  const template = ITEM_CODES[secao];
  
  return template.map(item => {
    // Procurar item correspondente nos dados carregados
    const loaded = loadedData.find(d => d.item_codigo === item.codigo);
    
    if (loaded) {
      return {
        item_codigo: item.codigo,
        servico: item.servico,
        sim: loaded.sim === true || loaded.sim === 1,
        nao: loaded.nao === true || loaded.nao === 1,
        troca: loaded.troca === true || loaded.troca === 1,
        inclusao: loaded.inclusao === true || loaded.inclusao === 1,
        dimensao: loaded.dimensao || '',
        observacao: loaded.observacao || '',
        ordem: item.ordem
      };
    }
    
    // Se não encontrou, retornar vazio
    return {
      item_codigo: item.codigo,
      servico: item.servico,
      sim: false,
      nao: false,
      troca: false,
      inclusao: false,
      dimensao: '',
      observacao: '',
      ordem: item.ordem
    };
  });
}

// Função para preparar todos os itens para envio ao backend
export function prepareItensForSave(
  hasteData: any[],
  camisaData: any[],
  cabeçoteDianteiroData: any[],
  cabeçoteTraseirosData: any[],
  emboloData: any[],
  buchaGuiaData: any[],
  amortecimentoData: any[],
  tiranteData: any[],
  munhaoData: any[],
  mancalData: any[]
) {
  const allItems: any[] = [];

  // Função auxiliar para adicionar item_codigo baseado no servico e secao
  const addItemsWithCodes = (items: any[], secao: keyof typeof ITEM_CODES) => {
    const codesMap = ITEM_CODES[secao];
    items.forEach((item, index) => {
      const normalizedServico = (item.servico || '').trim().toLowerCase();
      const matchingCode = normalizedServico
        ? codesMap.find((c) => c.servico.toLowerCase() === normalizedServico)
          || codesMap.find((c) => c.servico.toLowerCase().includes(normalizedServico))
          || codesMap.find((c) => normalizedServico.includes(c.servico.toLowerCase().substring(0, 20)))
        : undefined;
      
      allItems.push({ 
        secao, 
        item_codigo: matchingCode?.codigo || `${secao}_${index + 1}`,
        servico: item.servico,
        sim: item.sim || false,
        nao: item.nao || false,
        troca: item.troca || false,
        inclusao: item.inclusao || false,
        dimensao: item.dimensao || item.dimensoes || '',
        observacao: item.observacao || '',
        ordem: matchingCode?.ordem || index + 1
      });
    });
  };

  // Adicionar itens de cada seção com códigos corretos
  addItemsWithCodes(hasteData, 'HASTE');
  addItemsWithCodes(camisaData, 'CAMISA');
  addItemsWithCodes(cabeçoteDianteiroData, 'CABECOTE_DIANTEIRO');
  addItemsWithCodes(cabeçoteTraseirosData, 'CABECOTE_TRASEIRO');
  addItemsWithCodes(emboloData, 'EMBOLO');
  addItemsWithCodes(buchaGuiaData, 'BUCHA_GUIA');
  addItemsWithCodes(amortecimentoData, 'AMORTECIMENTO');
  addItemsWithCodes(tiranteData, 'TIRANTE');
  addItemsWithCodes(munhaoData, 'MUNHAO');
  addItemsWithCodes(mancalData, 'MANCAL');

  return allItems;
}
