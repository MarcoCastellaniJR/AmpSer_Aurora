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
      const matchingCode = codesMap.find(c => 
        c.servico.toLowerCase().includes(item.servico?.toLowerCase().substring(0, 15)) ||
        item.servico?.toLowerCase().includes(c.servico.toLowerCase().substring(0, 15))
      );
      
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
