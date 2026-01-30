"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import "./relatorios_design.scss";
import "./relatorios_header.css";
import { ITEM_CODES, initSecaoData, mergeSecaoData, prepareItensForSave } from "./relatorioItemCodes";

function getApiUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://localhost:5000';
    }
    return `http://${host}:5000`;
  }
  return 'http://localhost:5000';
}

export default function RelatorioCilindro() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tecnico, setTecnico] = useState("");
  const [data, setData] = useState<string>(new Date().toISOString().slice(0, 10));
  const [empresa, setEmpresa] = useState("");
  const [empresas, setEmpresas] = useState<Array<{id:number; nome:string}>>([]);
  const [osLista, setOsLista] = useState<Array<{id: number; numero: string; os_codigo: string; os_nome: string; cliente: string; status: string}>>([]);
  const [osFiltradas, setOsFiltradas] = useState<Array<{id: number; numero: string; os_codigo: string; os_nome: string; cliente: string; status: string}>>([]);
  const [showOsDropdown, setShowOsDropdown] = useState(false);
  const [nfConserto, setNfConserto] = useState("");
  const [equipamento, setEquipamento] = useState("");
  const [maquina, setMaquina] = useState("");
  const [problema, setProblema] = useState("");
  const [osNumero, setOsNumero] = useState("");
  const [osNome, setOsNome] = useState<string>("");
  const [osIdState, setOsIdState] = useState<number | null>(null);
  
  // Estados temporários para evitar re-renders durante digitação
  const [tempTecnico, setTempTecnico] = useState("");
  const [tempNfConserto, setTempNfConserto] = useState("");
  const [tempEquipamento, setTempEquipamento] = useState("");
  const [tempMaquina, setTempMaquina] = useState("");
  const [tempProblema, setTempProblema] = useState("");
  const [tempOsNumero, setTempOsNumero] = useState("");
  const [tempOsNome, setTempOsNome] = useState("");
  const [tempOsAntiga, setTempOsAntiga] = useState("");
  const [tempOHaste, setTempOHaste] = useState("");
  const [tempOCamisa, setTempOCamisa] = useState("");
  const [tempOCurso, setTempOCurso] = useState("");
  const [tempHasteDetalhe, setTempHasteDetalhe] = useState("");
  const [tempHasteMedida, setTempHasteMedida] = useState("");
  const [tempCamisaDetalhe, setTempCamisaDetalhe] = useState("");
  const [tempCamisaMedida, setTempCamisaMedida] = useState("");
  const [tempPorticoDetalhe, setTempPorticoDetalhe] = useState("");
  const [tempPorticoMedida, setTempPorticoMedida] = useState("");
  const [tempObservacoesVedacoes, setTempObservacoesVedacoes] = useState("");
  const [tempObservacoesHaste, setTempObservacoesHaste] = useState("");
  const [tempObservacoesCamisa, setTempObservacoesCamisa] = useState("");
  const [tempObservacoesCabecoteDianteiro, setTempObservacoesCabecoteDianteiro] = useState("");
  const [tempObservacoesCabecoteTraseiro, setTempObservacoesCabecoteTraseiro] = useState("");
  const [tempObservacoesEmbolo, setTempObservacoesEmbolo] = useState("");
  const [tempObservacoesBuchaGuia, setTempObservacoesBuchaGuia] = useState("");
  const [tempObservacoesAmortecimento, setTempObservacoesAmortecimento] = useState("");
  const [tempObservacoesTirante, setTempObservacoesTirante] = useState("");
  const [tempObservacoesMunhao, setTempObservacoesMunhao] = useState("");
  const [tempObservacoesMancal, setTempObservacoesMancal] = useState("");
  const [tempData, setTempData] = useState<string>(new Date().toISOString().slice(0, 10));
  
  const [vedacaoOpcoes, setVedacaoOpcoes] = useState<Array<{id:number; nome:string}>>([]);
  const [usoOpcoes, setUsoOpcoes] = useState<Array<{id:number; nome:string}>>([]);
  const [materiaisOpcoes, setMateriaisOpcoes] = useState<Array<{id:number; nome:string; descricao:string}>>([]);
  const [osAntiga, setOsAntiga] = useState("");
  const [liberadoParaDesenho, setLiberadoParaDesenho] = useState(false);
  const [oHaste, setOHaste] = useState("");
  const [oCamisa, setOCamisa] = useState("");
  const [oCurso, setOCurso] = useState("");
  const [vedacionesData, setVedacionesData] = useState<any[]>([]);
  const [observacoesVedacoes, setObservacoesVedacoes] = useState<string>('');
  const [hasteDetalhe, setHasteDetalhe] = useState<string>('');
  const [hasteMedida, setHasteMedida] = useState<string>('');
  const [hasteTroca, setHasteTroca] = useState<string>('NAO');
  const [camisaDetalhe, setCamisaDetalhe] = useState<string>('');
  const [camisaMedida, setCamisaMedida] = useState<string>('');
  const [camisaTroca, setCamisaTroca] = useState<string>('NAO');
  const [porticoDetalhe, setPorticoDetalhe] = useState<string>('');
  const [porticoMedida, setPorticoMedida] = useState<string>('');
  const [porticoTroca, setPorticoTroca] = useState<string>('NAO');
  const [hasteServicosData, setHasteServicosData] = useState<any[]>([]);
  const [observacoesHaste, setObservacoesHaste] = useState<string>('');
  const [camisaServicosData, setCamisaServicosData] = useState<any[]>([]);
  const [observacoesCamisa, setObservacoesCamisa] = useState<string>('');
  const [cabeçoteDianteiroServicosData, setCabeçoteDianteiroServicosData] = useState<any[]>([]);
  const [observacoesCabeçoteDianteiro, setObservacoesCabeçoteDianteiro] = useState<string>('');
  const [cabeçoteTraseirosServicosData, setCabeçoteTraseirosServicosData] = useState<any[]>([]);
  const [observacoesCabeçoteTraseiro, setObservacoesCabeçoteTraseiro] = useState<string>('');
  const [emboloServicosData, setEmboloServicosData] = useState<any[]>([]);
  const [observacoesEmbolo, setObservacoesEmbolo] = useState<string>('');
  const [buchaGuiaServicosData, setBuchaGuiaServicosData] = useState<any[]>([]);
  const [observacoesBuchaGuia, setObservacoesBuchaGuia] = useState<string>('');
  const [amortecimentoServicosData, setAmortecimentoServicosData] = useState<any[]>([]);
  const [observacoesAmortecimento, setObservacoesAmortecimento] = useState<string>('');
  const [tiranteServicosData, setTiranteServicosData] = useState<any[]>([]);
  const [observacoesTirante, setObservacoesTirante] = useState<string>('');
  const [munhaoServicosData, setMunhaoServicosData] = useState<any[]>([]);
  const [observacoesMunhao, setObservacoesMunhao] = useState<string>('');
  const [mancalServicosData, setMancalServicosData] = useState<any[]>([]);
  const [observacoesMancal, setObservacoesMancal] = useState<string>('');
  const [relatorioId, setRelatorioId] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [materiaisPraCompra, setMateriaisPraCompra] = useState<Array<{ id: string; secao: string; medidas: string; material: string; nome?: string; quantidade?: number; isManual?: boolean; persisted?: boolean }>>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [isLoadingRelatorio, setIsLoadingRelatorio] = useState(false);

  // Normaliza materiais para exportação/salvamento, garantindo que itens manuais não se percam
  const normalizeMateriais = (
    materiais: Array<{ id: string; secao: string; medidas: string; material: string; nome?: string; quantidade?: number; isManual?: boolean; persisted?: boolean }>
  ) => materiais.map((mat, idx) => ({
    ...mat,
    isManual: mat.isManual || (mat.id || '').startsWith('material_manual_') || false,
    quantidade: mat.quantidade ?? 1,
    // Se o usuário esqueceu de preencher o nome, usar a seção ou um fallback para não sumir no PDF
    nome: (mat.nome || mat.secao || '').trim() || `Item ${idx + 1}`,
    secao: (mat.secao || mat.nome || '').trim(),
    medidas: mat.medidas || '',
    material: mat.material || '',
  }));

  // Enriquecer vedações com nomes antes de exportar/gerar PDF
  const mapVedacoesParaExportar = () =>
    vedacionesData.map((v, idx) => {
      const vedId = Number(v.vedacaoId || v.vedacao_id || 0) || '';
      const usoId = Number(v.usoId || v.uso_id || 0) || '';
      const vedOpt = vedacaoOpcoes.find((o) => o.id === Number(vedId));
      const usoOpt = usoOpcoes.find((o) => o.id === Number(usoId));
      return {
        ...v,
        vedacaoId: vedId,
        vedacaoNome: vedOpt?.nome || v.vedacaoNome || v.nome || vedId,
        nome: vedOpt?.nome || v.nome || vedId,
        usoId: usoId,
        usoNome: usoOpt?.nome || v.usoNome || usoId,
        quantidade: v.quantidade ?? 1,
      };
    });

  // Normalizar serviços para garantir que todos os campos estejam corretos para o PDF
  const normalizarServicos = (servicos: any[]) => 
    servicos.map(item => ({
      ...item,
      servico: item.servico || '',
      sim: item.sim || false,
      nao: item.nao || false,
      dimensoes: item.dimensoes || item.dimensao || '',
      observacao: item.observacao || '',
    }));

  const yellow = "#f0c22b";
  const black = "#000";

  const markDirty = () => setIsDirty(true);
  
  // Inicializar arrays de serviços com estrutura padrão (códigos únicos)
  useEffect(() => {
    if (hasteServicosData.length === 0) {
      setHasteServicosData(initSecaoData('HASTE'));
    }
    if (camisaServicosData.length === 0) {
      setCamisaServicosData(initSecaoData('CAMISA'));
    }
    if (cabeçoteDianteiroServicosData.length === 0) {
      setCabeçoteDianteiroServicosData(initSecaoData('CABECOTE_DIANTEIRO'));
    }
    if (cabeçoteTraseirosServicosData.length === 0) {
      setCabeçoteTraseirosServicosData(initSecaoData('CABECOTE_TRASEIRO'));
    }
    if (emboloServicosData.length === 0) {
      setEmboloServicosData(initSecaoData('EMBOLO'));
    }
    if (buchaGuiaServicosData.length === 0) {
      setBuchaGuiaServicosData(initSecaoData('BUCHA_GUIA'));
    }
    if (amortecimentoServicosData.length === 0) {
      setAmortecimentoServicosData(initSecaoData('AMORTECIMENTO'));
    }
    if (tiranteServicosData.length === 0) {
      setTiranteServicosData(initSecaoData('TIRANTE'));
    }
    if (munhaoServicosData.length === 0) {
      setMunhaoServicosData(initSecaoData('MUNHAO'));
    }
    if (mancalServicosData.length === 0) {
      setMancalServicosData(initSecaoData('MANCAL'));
    }
  }, []); // Executar apenas uma vez na montagem


  // Carregar dados iniciais (empresas, OS, vedações, usos)
  useEffect(() => {
    const load = async () => {
      try {
        const [empRes, vedRes, usoRes, matRes, osRes] = await Promise.all([
          fetch('/api/empresas'),
          fetch('/api/vedacoes-opcoes'),
          fetch('/api/uso-opcoes'),
          fetch('/api/materiais'),
          fetch(`${getApiUrl()}/api/os-autocomplete?busca=`)
        ]);
        if (empRes.ok) {
          const e = await empRes.json();
          setEmpresas(e || []);
        }
        if (vedRes.ok) {
          const v = await vedRes.json();
          setVedacaoOpcoes(v || []);
        }
        if (usoRes.ok) {
          const u = await usoRes.json();
          setUsoOpcoes(u || []);
        }
        if (matRes.ok) {
          const m = await matRes.json();
          console.log('✅ Materiais carregados da API:', m);
          setMateriaisOpcoes(m || []);
        } else {
          console.warn('⚠️ Erro ao carregar materiais, status:', matRes.status);
        }
        if (osRes.ok) {
          const osData = await osRes.json();
          console.log('✅ OS carregadas - Total:', osData.length, 'Dados:', JSON.stringify(osData, null, 2));
          setOsLista(osData || []);
        } else {
          console.warn('⚠️ Erro ao carregar OS, status:', osRes.status);
        }
      } catch (e) {
        console.error('Erro carregando listas:', e);
      }
    };
    load();
  }, []);

  // Carregar relatório se ID vem na URL
  useEffect(() => {
    const id = searchParams?.get('id');
    if (id) {
      const reportId = Number(id);
      setRelatorioId(reportId);
      loadRelatorio(reportId);
    }
    setIsDirty(false);
  }, [searchParams]);

  // Carregar dados da OS se osId vem na URL (para pré-preencher o formulário)
  useEffect(() => {
    const osId = searchParams?.get('osId');
    if (osId && !searchParams?.get('id')) {
      // Só carrega dados da OS se não estamos editando um relatório existente
      loadDadosOS(Number(osId));
    }
    setIsDirty(false);
  }, [searchParams]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const loadRelatorio = async (id: number) => {
    try {
      setIsLoadingRelatorio(true);
      const res = await fetch(`/api/relatorios?id=${id}`);
      if (res.ok) {
        const data = await res.json();
        setTecnico(data.tecnico || "");
        setTempTecnico(data.tecnico || "");
        // data_criacao comes from DB, likely as string or Date object
        const dataStr = data.data_relatorio
          ? new Date(data.data_relatorio).toISOString().split('T')[0]
          : data.data_criacao
            ? new Date(data.data_criacao).toISOString().split('T')[0]
            : new Date().toISOString().slice(0, 10);
        setData(dataStr);
        setTempData(dataStr);
        setEmpresa(data.empresa_nome || "");
        setNfConserto(data.nf_conserto || "");
        setTempNfConserto(data.nf_conserto || "");
        setEquipamento(data.equipamento || "");
        setTempEquipamento(data.equipamento || "");
        setMaquina(data.maquina || "");
        setTempMaquina(data.maquina || "");
        setProblema(data.observacoes_gerais || "");
        setTempProblema(data.observacoes_gerais || "");
        setObservacoesVedacoes(data.observacoes_vedacoes || "");
        setTempObservacoesVedacoes(data.observacoes_vedacoes || "");
        setOsNumero(data.os_numero || "");
        setTempOsNumero(data.os_numero || "");
        setOsNome(data.os_nome || data.codigo_os || "");
        setTempOsNome(data.os_nome || data.codigo_os || "");
        setOsIdState(data.os_id || null);
        setOsAntiga(data.os_antiga || "");
        setTempOsAntiga(data.os_antiga || "");
        setLiberadoParaDesenho(data.liberado_para_desenho ? true : false);
        setOHaste(data.o_haste || "");
        setTempOHaste(data.o_haste || "");
        setOCamisa(data.o_camisa || "");
        setTempOCamisa(data.o_camisa || "");
        setOCurso(data.o_curso || "");
        setTempOCurso(data.o_curso || "");
        setObservacoesHaste(data.observacoes_haste || "");
        setTempObservacoesHaste(data.observacoes_haste || "");
        setObservacoesCamisa(data.observacoes_camisa || "");
        setTempObservacoesCamisa(data.observacoes_camisa || "");
        setObservacoesCabeçoteDianteiro(data.observacoes_cabeçote_dianteiro || "");
        setTempObservacoesCabecoteDianteiro(data.observacoes_cabeçote_dianteiro || "");
        setObservacoesCabeçoteTraseiro(data.observacoes_cabeçote_traseiro || "");
        setTempObservacoesCabecoteTraseiro(data.observacoes_cabeçote_traseiro || "");
        setObservacoesEmbolo(data.observacoes_embolo || "");
        setTempObservacoesEmbolo(data.observacoes_embolo || "");
        setObservacoesBuchaGuia(data.observacoes_bucha_guia || "");
        setTempObservacoesBuchaGuia(data.observacoes_bucha_guia || "");
        setObservacoesAmortecimento(data.observacoes_amortecimento || "");
        setTempObservacoesAmortecimento(data.observacoes_amortecimento || "");
        setObservacoesTirante(data.observacoes_tirante || "");
        setTempObservacoesTirante(data.observacoes_tirante || "");
        setObservacoesMunhao(data.observacoes_munhao || "");
        setTempObservacoesMunhao(data.observacoes_munhao || "");
        setObservacoesMancal(data.observacoes_mancal || "");
        setTempObservacoesMancal(data.observacoes_mancal || "");

        // Usar mergeSecaoData para garantir que TODOS os itens estejam presentes com códigos únicos
        // Vedações continuam usando estrutura antiga
        console.log('📥 Vedações recebidas do backend:', data.vedacoes);
        if (data.vedacoes && data.vedacoes.length > 0) {
          setVedacionesData(data.vedacoes.map((item: any) => ({
            ...item,
            troca: item.troca === 1 || item.troca === true,
            inclusao: item.inclusao === 1 || item.inclusao === true
          })));
        }
        
        // Carregar serviços com estrutura nova (códigos únicos)
        setHasteServicosData(mergeSecaoData('HASTE', data.hasteServicos || []));
        setCamisaServicosData(mergeSecaoData('CAMISA', data.camisaServicos || []));
        setCabeçoteDianteiroServicosData(mergeSecaoData('CABECOTE_DIANTEIRO', data.cabeçoteDianteiroServicos || []));
        setCabeçoteTraseirosServicosData(mergeSecaoData('CABECOTE_TRASEIRO', data.cabeçoteTraseirosServicos || []));
        setEmboloServicosData(mergeSecaoData('EMBOLO', data.emboloServicos || []));
        setBuchaGuiaServicosData(mergeSecaoData('BUCHA_GUIA', data.buchaGuiaServicos || []));
        setAmortecimentoServicosData(mergeSecaoData('AMORTECIMENTO', data.amortecimentoServicos || []));
        setTiranteServicosData(mergeSecaoData('TIRANTE', data.tiranteServicos || []));
        setMunhaoServicosData(mergeSecaoData('MUNHAO', data.munhaoServicos || []));
        setMancalServicosData(mergeSecaoData('MANCAL', data.mancalServicos || []));
        
        // Helper para gerar ID consistente (ex: Haste -> material_haste)
        const buildMaterialId = (secao: string) => {
          const s = secao.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          if (s.includes('portico')) return 'material_portico_de_oleo';
          if (s.includes('haste')) return 'material_haste';
          if (s.includes('camisa')) return 'material_camisa';
          if (s.includes('cabe')) return s.includes('diante') ? 'material_cabecote_dianteiro' : 'material_cabecote_traseiro';
          if (s.includes('embolo')) return 'material_embolo';
          if (s.includes('bucha')) return 'material_bucha_guia';
          if (s.includes('amort')) return 'material_amortecimento';
          if (s.includes('tirante')) return 'material_tirante';
          if (s.includes('munh')) return 'material_munhao';
          if (s.includes('mancal')) return 'material_mancal';
          return `material_${s.replace(/\s+/g, '_')}`;
        };

        // Carregar materiais para compra salvos com IDs alinhados ao autogerado
        if (data.materiaisPraCompra && Array.isArray(data.materiaisPraCompra) && data.materiaisPraCompra.length > 0) {
          setMateriaisPraCompra(data.materiaisPraCompra.map((m: any) => {
            const isManual = m.isManual || m.is_manual === 1 || false;
            return {
              id: isManual ? `material_manual_${m.id}` : buildMaterialId(m.secao || ''),
              secao: m.secao || '',
              medidas: m.medidas || '',
              material: m.material || '',
              nome: m.nome || '',
              quantidade: m.quantidade || 1,
              isManual: isManual,
              persisted: true,
            };
          }));
        }
        
        setIsDirty(false);
      }
    } catch (e) {
      console.error('Erro ao carregar relatório:', e);
    } finally {
      setIsLoadingRelatorio(false);
    }
  };

  const loadDadosOS = async (osId: number) => {
    try {
      const res = await fetch(`/api/ordens-servico/${osId}`);
      if (res.ok) {
        const data = await res.json();
        
        // Se a API retornar um array, pegar o primeiro elemento
        const osData = Array.isArray(data) ? data[0] : data;
        
        if (osData) {
          // Extrair número do código (ex: "OS-8742" -> "8742")
          const codigo = osData.codigo_os || '';
          console.log('Código recebido da API:', codigo, 'tipo:', typeof codigo);
          
          // Tentar extrair apenas números
          let numeroCodigo = codigo.replace(/[^\d]/g, '');
          
          // Se não conseguir extrair números, usar o código como está
          if (!numeroCodigo) {
            numeroCodigo = codigo;
          }
          
          setOsNumero(numeroCodigo);
          setOsNome(osData.descricao || '');
          setOsIdState(osData.id || osData.osId || osId || null);
          console.log('Dados da OS carregados:', { codigo, numeroCodigo, descricao: osData.descricao });
          setIsDirty(false);

          // Carregar relatório existente para esta OS
          try {
            const apiUrl = getApiUrl();
            const relatorioRes = await fetch(`${apiUrl}/api/relatorio-cilindro/${osId}`);
            if (relatorioRes.ok) {
              const relatorioData = await relatorioRes.json();
              console.log('📥 Relatório carregado:', relatorioData);
              
              // Carregar vedações
              if (relatorioData.vedacoes && Array.isArray(relatorioData.vedacoes)) {
                // O banco já tem os dados estruturados corretamente
                const vedacoesTransformadas = relatorioData.vedacoes.map((ved: any) => ({
                  vedacaoId: ved.vedacao_id || "",
                  medidas: ved.medidas || '',
                  quantidade: ved.quantidade || 1,
                  troca: ved.troca === 1 || ved.troca === true,
                  inclusao: ved.inclusao === 1 || ved.inclusao === true,
                  usoId: ved.uso_id || ""
                }));
                
                setVedacionesData(vedacoesTransformadas);
                console.log('📥 Vedações carregadas:', vedacoesTransformadas);
              }
              
              // Carregar observações de vedações
              if (relatorioData.observacoes_vedacoes) {
                setObservacoesVedacoes(relatorioData.observacoes_vedacoes);
              }
              
              // Carregar detalhes de haste/camisa/portico
              if (relatorioData.haste_detalhe) {
                setHasteDetalhe(relatorioData.haste_detalhe);
              }
              if (relatorioData.haste_troca !== undefined) {
                setHasteTroca(relatorioData.haste_troca);
              }
              
              if (relatorioData.camisa_detalhe) {
                setCamisaDetalhe(relatorioData.camisa_detalhe);
              }
              if (relatorioData.camisa_troca !== undefined) {
                setCamisaTroca(relatorioData.camisa_troca);
              }
              
              if (relatorioData.portico_detalhe) {
                setPorticoDetalhe(relatorioData.portico_detalhe);
              }
              if (relatorioData.portico_troca !== undefined) {
                setPorticoTroca(relatorioData.portico_troca);
              }
            } else if (relatorioRes.status === 404) {
              console.log('📄 Nenhum relatório existente para esta OS');
            }
          } catch (relatorioError) {
            console.error('Erro ao carregar relatório:', relatorioError);
          }
        } else {
          console.warn('Nenhum dado de OS encontrado');
        }
      } else {
        console.error('Erro ao carregar OS:', res.status);
      }
    } catch (e) {
      console.error('Erro ao carregar dados da OS:', e);
    }
  };

  // Atualizar materiais para compra baseado apenas na ÚLTIMA LINHA (TROCA) de cada tabela
  useEffect(() => {
    // Não regenerar durante carregamento inicial
    if (isLoadingRelatorio) return;
    
    const novos: Array<{ id: string; secao: string; medidas: string; material: string; nome?: string; quantidade?: number; isManual?: boolean; persisted?: boolean }> = [];
    
    // Verificar apenas a ÚLTIMA LINHA de cada tabela (que começa com "TROCA")
    const tabelas = [
      { nome: 'Haste', dados: hasteServicosData, medidasKey: 'dimensao' },
      { nome: 'Embolo', dados: emboloServicosData, medidasKey: 'dimensoes' },
      { nome: 'Bucha Guia', dados: buchaGuiaServicosData, medidasKey: 'dimensoes' },
      { nome: 'Amortecimento', dados: amortecimentoServicosData, medidasKey: 'dimensoes' },
      { nome: 'Tirante', dados: tiranteServicosData, medidasKey: 'dimensoes' },
      { nome: 'Munhão', dados: munhaoServicosData, medidasKey: 'dimensoes' },
      { nome: 'Mancal', dados: mancalServicosData, medidasKey: 'dimensoes' },
      { nome: 'Camisa', dados: camisaServicosData, medidasKey: 'dimensao' },
      { nome: 'Cabeçote Dianteiro', dados: cabeçoteDianteiroServicosData, medidasKey: 'dimensao' },
      { nome: 'Cabeçote Traseiro', dados: cabeçoteTraseirosServicosData, medidasKey: 'dimensao' },
    ];
    
    tabelas.forEach((tabela) => {
      if (tabela.dados.length === 0) return;
      
      // Regra especial: CAMISA pode gerar dois itens (Camisa e Pórtico de Óleo)
      if (tabela.nome === 'Camisa') {
        const len = tabela.dados.length;
        const idxTrocaCamisa = len - 2; // 'TROCA DA CAMISA'
        const idxTrocaPortico = len - 1; // 'TROCA DO PÓRTICO DE ÓLEO'

        // Agregar dimensões/observações das linhas anteriores às duas últimas
        const medidasAgregadas: string[] = [];
        const materiaisAgregados: string[] = [];
        tabela.dados.forEach((linha, idx) => {
          if (idx < len - 2) {
            const medida = linha[tabela.medidasKey as keyof typeof linha];
            if (medida && String(medida).trim()) medidasAgregadas.push(String(medida).trim());
            if (linha.observacao && String(linha.observacao).trim()) materiaisAgregados.push(String(linha.observacao).trim());
          }
        });

        // 1) Troca da Camisa
        const linhaCamisa = tabela.dados[idxTrocaCamisa];
        if (linhaCamisa && linhaCamisa.sim === true) {
          const idCamisa = 'material_camisa';
          const existing = materiaisPraCompra.find(m => m.id === idCamisa) as typeof materiaisPraCompra[0] | undefined;
          const medidasFromExisting = existing?.medidas && existing.medidas.trim() ? existing.medidas : medidasAgregadas.join(', ');
          const materialFromExisting = existing?.material && existing.material.trim() ? existing.material : materiaisAgregados.join(', ');
          novos.push({
            id: idCamisa,
            secao: 'Troca da Camisa',
            medidas: medidasFromExisting || '',
            material: materialFromExisting || '',
            nome: (existing?.nome || '') as string,
            quantidade: (existing?.quantidade || 1) as number,
            isManual: (existing?.isManual || false) as boolean,
            persisted: (existing?.persisted || false) as boolean,
          });
        }

        // 2) Troca do Pórtico de Óleo
        const linhaPortico = tabela.dados[idxTrocaPortico];
        if (linhaPortico && linhaPortico.sim === true) {
          const idPortico = 'material_portico_de_oleo';
          const existingP = materiaisPraCompra.find(m => m.id === idPortico) as typeof materiaisPraCompra[0] | undefined;
          const medidasFromExisting = existingP?.medidas && existingP.medidas.trim() ? existingP.medidas : medidasAgregadas.join(', ');
          const materialFromExisting = existingP?.material && existingP.material.trim() ? existingP.material : materiaisAgregados.join(', ');
          novos.push({
            id: idPortico,
            secao: 'Troca do Pórtico de Óleo',
            medidas: medidasFromExisting || '',
            material: materialFromExisting || '',
            nome: (existingP?.nome || '') as string,
            quantidade: (existingP?.quantidade || 1) as number,
            isManual: (existingP?.isManual || false) as boolean,
            persisted: (existingP?.persisted || false) as boolean,
          });
        }
        return; // Não seguir a regra padrão para Camisa
      }

      // Padrão: Pegar APENAS a última linha (TROCA)
      const ultimaLinha = tabela.dados[tabela.dados.length - 1];
      if (ultimaLinha.sim === true) {
        const nomeNormalizado = tabela.nome
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/\s+/g, '_');
        const id = `material_${nomeNormalizado}`;

        const medidasAgregadas: string[] = [];
        const materiaisAgregados: string[] = [];
        tabela.dados.forEach((linha, idx) => {
          if (idx < tabela.dados.length - 1) {
            const medida = linha[tabela.medidasKey as keyof typeof linha];
            if (medida && String(medida).trim()) medidasAgregadas.push(String(medida).trim());
            if (linha.observacao && String(linha.observacao).trim()) materiaisAgregados.push(String(linha.observacao).trim());
          }
        });

        const existing = materiaisPraCompra.find(m => m.id === id) as typeof materiaisPraCompra[0] | undefined;
        const medidasFromExisting = existing?.medidas && existing.medidas.trim() ? existing.medidas : medidasAgregadas.join(', ');
        const materialFromExisting = existing?.material && existing.material.trim() ? existing.material : materiaisAgregados.join(', ');

        novos.push({
          id,
          secao: `Troca de ${tabela.nome}`,
          medidas: medidasFromExisting || '',
          material: materialFromExisting || '',
          nome: (existing?.nome || '') as string,
          quantidade: (existing?.quantidade || 1) as number,
          isManual: (existing?.isManual || false) as boolean,
          persisted: (existing?.persisted || false) as boolean,
        });
      }
    });
    
    // Adicionar materiais manuais ou carregados do banco (não sobrescrever)
    // Apenas materiais manuais entram aqui; persistidos já foram tratados no loop principal
    materiaisPraCompra.forEach((mat) => {
      if (mat.id.startsWith('material_manual_') || mat.persisted) {
        novos.push(mat);
      }
    });

    // Garantir deduplicação por ID (último valor prevalece)
    const dedup = new Map<string, { id: string; secao: string; medidas: string; material: string; persisted?: boolean }>();
    novos.forEach((m) => dedup.set(m.id, m));
    const finais = Array.from(dedup.values());
    
    // Só atualizar se a lista mudou de tamanho ou IDs diferentes
    const currentIds = materiaisPraCompra.map(m => m.id).sort().join(',');
    const newIds = finais.map(m => m.id).sort().join(',');
    
    if (currentIds !== newIds) {
      setMateriaisPraCompra(finais);
    }
  }, [hasteServicosData, emboloServicosData, buchaGuiaServicosData, amortecimentoServicosData, tiranteServicosData, munhaoServicosData, mancalServicosData, camisaServicosData, cabeçoteDianteiroServicosData, cabeçoteTraseirosServicosData]);

  const handleAdicionarMaterialManual = () => {
    const novoId = `material_manual_${Date.now()}`;
    setMateriaisPraCompra([...materiaisPraCompra, { id: novoId, secao: '', medidas: '', material: '', nome: '', quantidade: 1, isManual: true }]);
  };

  const handleRemoverMaterialManual = (idMaterial: string) => {
    setMateriaisPraCompra(materiaisPraCompra.filter(m => m.id !== idMaterial));
  };

  // Handler para filtrar e mostrar OS - mesmo padrão de RelatorioIMG
  const handleOsChange = (valor: string) => {
    setOsNumero(valor);
    const filtradas = valor.length > 0
      ? osLista.filter((os) => 
          os.numero?.toLowerCase().includes(valor.toLowerCase()) ||
          os.os_codigo?.toLowerCase().includes(valor.toLowerCase()) ||
          os.os_nome?.toLowerCase().includes(valor.toLowerCase()) ||
          os.cliente?.toLowerCase().includes(valor.toLowerCase())
        )
      : osLista;
    setOsFiltradas(filtradas);
    setShowOsDropdown(true);
  };

  // Handler para selecionar OS e preencher empresa automaticamente
  const handleSelectOs = async (os: any) => {
    // Preencher OS
    setOsNumero(os.numero || os.os_codigo);
    setShowOsDropdown(false);
    setOsFiltradas([]);
    
    // Preencher empresa automaticamente com o cliente do orçamento
    if (os.cliente) {
      console.log('📌 Carregando empresa do orçamento:', os.cliente);
      setEmpresa(os.cliente);
    }
  };

  const salvarRelatorio = async () => {
    if (!osIdState) {
      alert('⚠️ Nenhuma OS selecionada para salvar relatório');
      return false;
    }

    try {
      console.log('💾 Salvando relatório da OS:', osIdState);
      console.log('📋 Vedações antes de filtrar:', vedacionesData);
      
      // Filtrar vedações que têm vedacaoId preenchido
      const vedacoesValidas = vedacionesData.filter((ved: any) => ved.vedacaoId);
      
      console.log('✅ Vedações válidas para salvar:', vedacoesValidas);
      console.log('📝 Cada vedação:', vedacoesValidas.map((v: any) => ({
        vedacaoId: v.vedacaoId,
        medidas: v.medidas,
        quantidade: v.quantidade,
        troca: v.troca,
        inclusao: v.inclusao,
        usoId: v.usoId
      })));
      
      const payload = {
        osId: osIdState,
        dados: {
          haste_detalhe: hasteDetalhe,
          haste_medida: hasteMedida,
          haste_troca: hasteTroca,
          camisa_detalhe: camisaDetalhe,
          camisa_medida: camisaMedida,
          camisa_troca: camisaTroca,
          portico_detalhe: porticoDetalhe,
          portico_medida: porticoMedida,
          portico_troca: porticoTroca,
          observacoes_vedacoes: observacoesVedacoes
        },
        vedacoes: vedacoesValidas
      };

      console.log('📤 Enviando payload completo:', JSON.stringify(payload, null, 2));

      const apiUrl = getApiUrl();
      const res = await fetch(`${apiUrl}/api/relatorio-cilindro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        console.log('✅ Relatório salvo:', data);
        alert(`✅ Relatório salvo com sucesso!\n${vedacoesValidas.length} vedação(ões) registrada(s).`);
        return true;
      } else {
        const errorMsg = await res.text();
        console.error('❌ Erro ao salvar relatório:', errorMsg);
        alert(`❌ Erro ao salvar: ${errorMsg}`);
        return false;
      }
    } catch (error) {
      console.error('❌ Erro ao salvar relatório:', error);
      alert(`❌ Erro ao salvar relatório: ${error instanceof Error ? error.message : 'Desconhecido'}`);
      return false;
    }
  };

  const handleSalvar = async () => {
    if (!empresa) {
      alert('Selecione a empresa antes de salvar');
      return;
    }

    if (!osNumero.trim()) {
      alert('Preencha o código da OS (apenas números)');
      return;
    }

    if (!osNome.trim()) {
      alert('Preencha o nome/descrição da OS');
      return;
    }

    // Validar que todos os radiobuttons estejam preenchidos (sim OU nao)
    const validarRadios = (dados: any[], nomeSecao: string) => {
      const linhasVazias = dados.filter(item => !item.sim && !item.nao);
      if (linhasVazias.length > 0) {
        alert(`Por favor, preencha SIM ou NÃO para todos os serviços na seção "${nomeSecao}". ${linhasVazias.length} linha(s) sem resposta.`);
        return false;
      }
      return true;
    };

    if (!validarRadios(hasteServicosData, 'Haste')) return;
    if (!validarRadios(camisaServicosData, 'Camisa')) return;
    if (!validarRadios(cabeçoteDianteiroServicosData, 'Cabeçote Dianteiro')) return;
    if (!validarRadios(cabeçoteTraseirosServicosData, 'Cabeçote Traseiro')) return;
    if (!validarRadios(emboloServicosData, 'Êmbolo')) return;
    if (!validarRadios(buchaGuiaServicosData, 'Bucha Guia')) return;
    if (!validarRadios(amortecimentoServicosData, 'Amortecimento')) return;
    if (!validarRadios(tiranteServicosData, 'Tirante')) return;
    if (!validarRadios(munhaoServicosData, 'Munhão')) return;
    if (!validarRadios(mancalServicosData, 'Mancal')) return;

    let osIdParaSalvar = osIdState;

    // Criar nova OS apenas se ainda não existe um ID
    if (!osIdParaSalvar && osNumero.trim() && osNome.trim()) {
      try {
        const codigoOs = `OS-${osNumero}`;
        const createOsRes = await fetch('/api/ordens-servico', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            codigoOs: codigoOs,
            descricao: osNome
          }),
        });

        if (!createOsRes.ok) {
          throw new Error('Erro ao criar OS');
        }

        const osData = await createOsRes.json();
        osIdParaSalvar = osData.id || osData.osId;
        setOsIdState(osIdParaSalvar);
        alert(`OS "${codigoOs}" criada com sucesso!`);
      } catch (error) {
        console.error('Erro ao criar OS:', error);
        alert('Erro ao criar nova OS. Por favor, selecione uma OS existente ou verifique a descrição.');
        return;
      }
    }

    // Validar que temos uma OS para salvar
    if (!osIdParaSalvar) {
      alert('Selecione ou crie uma OS antes de salvar');
      return;
    }

    // Validar materiais para compra
    const materiaisComErro = materiaisPraCompra.filter(m => {
      const temErroBase = !m.medidas.trim() || !m.material.trim();
      const temErroManual = m.isManual && (!m.nome || !m.nome.trim());
      return temErroBase || temErroManual;
    });
    if (materiaisComErro.length > 0) {
      alert('Por favor, preencha MEDIDAS, MATERIAL e NOME (para itens manuais) para todos os itens na seção "Material para Compra"');
      return;
    }

    setSending(true);
    try {
      const empresaId = empresas.find(e => e.nome === empresa)?.id;
      const materiaisNormalizados = normalizeMateriais(materiaisPraCompra);

            // Preparar TODOS os itens com códigos únicos para envio
            const itensServicos = prepareItensForSave(
              hasteServicosData,
              camisaServicosData,
              cabeçoteDianteiroServicosData,
              cabeçoteTraseirosServicosData,
              emboloServicosData,
              buchaGuiaServicosData,
              amortecimentoServicosData,
              tiranteServicosData,
              munhaoServicosData,
              mancalServicosData
            );
      
      const payload = {
        osId: osIdParaSalvar,
        osNumero,
        empresaId,
        tecnico,
        data,
        nfConserto,
        equipamento,
        maquina,
        osAntiga,
        liberadoParaDesenho,
        oHaste,
        oCamisa,
        oCurso,
        relatorioId: relatorioId || undefined,
        vedacoes: mapVedacoesParaExportar(),
        itensServicos: itensServicos,
        observacoesGerais: problema,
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
        materiaisPraCompra: materiaisNormalizados,
      };

      const method = relatorioId ? 'PUT' : 'POST';
      const url = relatorioId ? `/api/relatorios?id=${relatorioId}` : '/api/relatorios';

      const saveRes = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (saveRes.ok) {
        const json = await saveRes.json();
        const savedId = json.relatorioId || relatorioId;
        alert(`Relatório ${savedId} ${relatorioId ? 'atualizado' : 'criado'} com sucesso!`);
        setIsDirty(false);
        if (!relatorioId) {
          setRelatorioId(savedId);
          // Limpar osNome após sucesso
          setOsNome('');
          // Redirecionar para edição futura
          router.push(`/RELATORIOS?id=${savedId}`);
        }
      } else {
        const err = await saveRes.json();
        alert('Erro ao salvar: ' + (err.error || 'Desconhecido'));
      }
    } catch (e) {
      console.error('Erro ao salvar relatório:', e);
      alert('Erro ao salvar relatório');
    } finally {
      setSending(false);
    }
  };

  const handleExportarPDF = async () => {
    if (!empresa) {
      alert('Selecione a empresa antes de exportar');
      return;
    }

    if (!osNumero.trim()) {
      alert('Preencha o código da OS');
      return;
    }

    setSending(true);
    try {
      const empresaId = empresas.find(e => e.nome === empresa)?.id;
      const materiaisNormalizados = normalizeMateriais(materiaisPraCompra);
      const dados = {
        osNumero,
        osNome,
        empresa,
        empresaId,
        tecnico,
        data,
        nfConserto,
        equipamento,
        maquina,
        osAntiga,
        oHaste,
        oCamisa,
        oCurso,
        problema,
        vedacoes: mapVedacoesParaExportar(),
        hasteServicos: normalizarServicos(hasteServicosData),
        camisaServicos: normalizarServicos(camisaServicosData),
        cabeçoteDianteiroServicos: normalizarServicos(cabeçoteDianteiroServicosData),
        cabeçoteTraseirosServicos: normalizarServicos(cabeçoteTraseirosServicosData),
        emboloServicos: normalizarServicos(emboloServicosData),
        buchaGuiaServicos: normalizarServicos(buchaGuiaServicosData),
        amortecimentoServicos: normalizarServicos(amortecimentoServicosData),
        tiranteServicos: normalizarServicos(tiranteServicosData),
        munhaoServicos: normalizarServicos(munhaoServicosData),
        mancalServicos: normalizarServicos(mancalServicosData),
        observacoesGerais: problema,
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
        materiaisPraCompra: materiaisNormalizados,
      };

      // Chamar rota que salva o PDF na pasta do sistema (sem baixar no navegador)
      console.log('📥 Gerando PDF (salvar em SISTEMA)...');
      const exportRes = await fetch(`/api/relatorios/exportar-background`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dados }),
      });

      if (exportRes.ok) {
        const json = await exportRes.json();
        console.log('✅ PDF salvo em SISTEMA');
        alert(json?.message || '✅ PDF exportado e salvo na pasta do sistema');
      } else {
        // Tentar ler a mensagem de erro
        let errorMessage = 'Erro desconhecido';
        try {
          const err = await exportRes.json();
          errorMessage = err.error || JSON.stringify(err);
        } catch {
          errorMessage = `Erro ${exportRes.status}: ${exportRes.statusText}`;
        }
        console.error('❌ Erro do servidor:', errorMessage);
        alert('Erro ao exportar PDF: ' + errorMessage);
      }
    } catch (e) {
      console.error('❌ Erro ao exportar PDF:', e);
      alert('Erro ao exportar PDF: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setSending(false);
    }
  };

  const handleFinalizarEmail = async () => {
    if (!empresa) {
      alert('Selecione a empresa antes de finalizar');
      return;
    }

    if (!osNumero.trim()) {
      alert('Preencha o código da OS');
      return;
    }

    const confirmacao = confirm(
      `Enviar relatório da OS ${osNumero} por email para:\n\n` +
      `- tainara@amparoservice.com.br\n` +
      `- rafaela@amparoservice.com.br\n` +
      `- engenharia@amparoservice.com.br\n` +
      `- murilo@amparoservice.com.br\n\n` +
      `Confirmar envio?`
    );

    if (!confirmacao) return;

    setSending(true);
    try {
      const empresaId = empresas.find(e => e.nome === empresa)?.id;
      const materiaisNormalizados = normalizeMateriais(materiaisPraCompra);
      const dados = {
        osNumero,
        osNome,
        empresa,
        empresaId,
        tecnico,
        data,
        nfConserto,
        equipamento,
        maquina,
        osAntiga,
        oHaste,
        oCamisa,
        oCurso,
        problema,
        vedacoes: mapVedacoesParaExportar(),
        hasteServicos: normalizarServicos(hasteServicosData),
        camisaServicos: normalizarServicos(camisaServicosData),
        cabeçoteDianteiroServicos: normalizarServicos(cabeçoteDianteiroServicosData),
        cabeçoteTraseirosServicos: normalizarServicos(cabeçoteTraseirosServicosData),
        emboloServicos: normalizarServicos(emboloServicosData),
        buchaGuiaServicos: normalizarServicos(buchaGuiaServicosData),
        amortecimentoServicos: normalizarServicos(amortecimentoServicosData),
        tiranteServicos: normalizarServicos(tiranteServicosData),
        munhaoServicos: normalizarServicos(munhaoServicosData),
        mancalServicos: normalizarServicos(mancalServicosData),
        observacoesGerais: problema,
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
        materiaisPraCompra: materiaisNormalizados,
      };

      console.log('📧 Chamando backend para enviar email...');
      const emailRes = await fetch(`${getApiUrl()}/api/relatorios/enviar-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dados }),
      });

      if (emailRes.ok) {
        const json = await emailRes.json();
        alert(
          `✅ Relatório enviado por email com sucesso!\n\n` +
          `Destinatários:\n${json.destinatarios.join('\n')}`
        );
        // Redirecionar para home
        window.location.href = '/';
      } else {
        const err = await emailRes.json();
        alert('Erro ao enviar email: ' + (err.error || 'Desconhecido'));
      }
    } catch (e) {
      console.error('Erro ao enviar email:', e);
      alert('Erro ao enviar email');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relatorios-page relatorio-cilindro" style={{ background: '#000', color: '#fff', padding: '15px' }}>
      {relatorioId && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '10px 12px' }}>
          <button
            type="button"
            onClick={async () => {
              if (!relatorioId) return;
              if (!confirm('Deseja desativar este relatório?')) return;
              setDeleting(true);
              try {
                const res = await fetch(`/api/relatorios?id=${relatorioId}`, { method: 'DELETE' });
                if (res.ok) {
                  alert('Relatório desativado');
                  router.push('/RELATORIOS');
                } else {
                  const err = await res.json().catch(() => ({}));
                  alert('Erro ao desativar: ' + (err.error || res.status));
                }
              } catch (e) {
                console.error('Erro ao desativar relatório', e);
                alert('Erro ao desativar relatório');
              } finally {
                setDeleting(false);
              }
            }}
            disabled={deleting}
            style={{
              background: '#330000',
              color: '#fff',
              border: '2px solid #f0c22b',
              borderRadius: 8,
              padding: '8px 12px',
              fontWeight: 800,
              cursor: deleting ? 'not-allowed' : 'pointer',
            }}
          >
            {deleting ? 'Desativando...' : 'Apagar relatório'}
          </button>
        </div>
      )}
      <main className="a4-infinite" style={{ marginTop: '20px', marginLeft: '15px', marginRight: '15px' }} onChangeCapture={markDirty}>
        <section className="a4-header os-info-card">
          <div className="os-info-title">Dados da OS / Cliente</div>

          <div className="os-info-grid">
            <label className="os-field">
              <span>TÉCNICO RESPONSÁVEL</span>
              <input 
                value={tempTecnico} 
                onChange={(e) => setTempTecnico(e.target.value)}
                onBlur={(e) => setTecnico(e.target.value)}
              />
            </label>
            <label className="os-field">
              <span>DATA</span>
              <input type="date" value={tempData} onChange={(e) => setTempData(e.target.value)} onBlur={(e) => setData(e.target.value)} />
            </label>
            <label className="os-field">
              <span>EMPRESA</span>
              <select
                value={empresa}
                onChange={(e) => setEmpresa(e.target.value)}
                style={{ background:'#111', border:`1px solid ${yellow}`, color:'#fff', borderRadius:6, padding:'8px 10px' }}
              >
                <option value="">Selecione...</option>
                {empresas.map((em) => (
                  <option key={em.id} value={em.nome}>{em.nome}</option>
                ))}
              </select>
            </label>
            <label className="os-field">
              <span>NF CONSERTO Nº</span>
              <input 
                value={tempNfConserto} 
                onChange={(e) => setTempNfConserto(e.target.value)}
                onBlur={(e) => setNfConserto(e.target.value)}
              />
            </label>
            <label className="os-field">
              <span>EQUIPAMENTO</span>
              <input 
                value={tempEquipamento} 
                onChange={(e) => setTempEquipamento(e.target.value)}
                onBlur={(e) => setEquipamento(e.target.value)}
              />
            </label>
            <label className="os-field">
              <span>MÁQUINA</span>
              <input 
                value={tempMaquina} 
                onChange={(e) => setTempMaquina(e.target.value)}
                onBlur={(e) => setMaquina(e.target.value)}
              />
            </label>
            <label className="os-field">
              <span>CÓDIGO DA O.S. <span style={{color: yellow}}>*</span></span>
              <div style={{ position: 'relative' }}>
                <input 
                  value={osNumero} 
                  onChange={(e) => handleOsChange(e.target.value)}
                  onFocus={() => {
                    console.log('🔍 onFocus - osLista.length:', osLista.length, 'osLista:', osLista);
                    // Sempre mostrar a lista completa ao clicar
                    setOsFiltradas(osLista);
                    setShowOsDropdown(true);
                  }}
                  onBlur={() => setTimeout(() => setShowOsDropdown(false), 200)}
                  placeholder="Clique para ver as OS disponíveis"
                  style={{
                    background:'#111',
                    border: showOsDropdown && osFiltradas.length > 0 ? `2px solid ${yellow}` : `1px solid ${yellow}`,
                    color:'#fff',
                    borderRadius:6,
                    padding:'8px 10px',
                    width: '100%'
                  }}
                />

                {showOsDropdown && osFiltradas.length > 0 && (
                  <div style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    right: 0,
                    background: '#1f2937',
                    border: `2px solid ${yellow}`,
                    borderRadius: 8,
                    maxHeight: 220,
                    overflowY: 'auto',
                    zIndex: 100,
                    boxShadow: '0 8px 16px rgba(0,0,0,0.3)'
                  }}>
                    {osFiltradas.map((os, index) => (
                      <div
                        key={os.id}
                        onClick={() => handleSelectOs(os)}
                        style={{
                          padding: '10px 12px',
                          cursor: 'pointer',
                          borderBottom: index !== osFiltradas.length - 1 ? '1px solid #374151' : 'none',
                          color: '#fff',
                          fontSize: '13px',
                          fontWeight: 600,
                          transition: 'all 0.15s'
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.background = yellow;
                          (e.currentTarget as HTMLElement).style.color = '#000';
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.background = 'transparent';
                          (e.currentTarget as HTMLElement).style.color = '#fff';
                        }}
                      >
                        ✓ {os.numero || os.os_codigo} - {os.os_nome}
                      </div>
                    ))}
                  </div>
                )}

                {showOsDropdown && osFiltradas.length === 0 && osNumero.length > 0 && (
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '6px' }}>
                    Nenhuma OS encontrada.
                  </div>
                )}
                
                {showOsDropdown && osLista.length === 0 && (
                  <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '6px' }}>
                    ⚠️ Nenhuma OS disponível no banco de dados.
                  </div>
                )}
              </div>
            </label>
            <label className="os-field">
              <span>NOME DA O.S. <span style={{color: yellow}}>*</span></span>
              <input 
                value={tempOsNome} 
                onChange={(e) => setTempOsNome(e.target.value)}
                onBlur={(e) => setOsNome(e.target.value)}
                placeholder="Descrição da OS"
                style={{ borderColor: osNome.trim() ? yellow : '#ccc' }}
              />
            </label>
            <label className="os-field">
              <span>O.S. ANTIGA Nº</span>
              <input 
                value={tempOsAntiga} 
                onChange={(e) => setTempOsAntiga(e.target.value)}
                onBlur={(e) => setOsAntiga(e.target.value)}
              />
            </label>
            <label className="os-field os-field-full">
              <span>PROBLEMA RELATADO</span>
              <textarea 
                value={tempProblema} 
                onChange={(e) => setTempProblema(e.target.value)}
                onBlur={(e) => setProblema(e.target.value)}
                rows={4} 
              />
            </label>
            <div className="os-triple">
              <label className="os-field">
                <span>ØHASTE</span>
                <input 
                  value={tempOHaste} 
                  onChange={(e) => setTempOHaste(e.target.value)}
                  onBlur={(e) => setOHaste(e.target.value)}
                />
              </label>
              <label className="os-field">
                <span>ØCAMISA</span>
                <input 
                  value={tempOCamisa} 
                  onChange={(e) => setTempOCamisa(e.target.value)}
                  onBlur={(e) => setOCamisa(e.target.value)}
                />
              </label>
              <label className="os-field">
                <span>ØCURSO</span>
                <input 
                  value={tempOCurso} 
                  onChange={(e) => setTempOCurso(e.target.value)}
                  onBlur={(e) => setOCurso(e.target.value)}
                />
              </label>
            </div>
          </div>
        </section>

        <section className="a4-body">
          <div className="paper-space">{/* área livre tipo A4 infinita */}</div>
        </section>

        {/* Vedações */}
        <section className="vedacoes-card" style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
          <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Vedações</div>
          <VedicTable
            yellow={yellow}
            vedacaoOpcoes={vedacaoOpcoes}
            usoOpcoes={usoOpcoes}
            onDataChange={setVedacionesData}
            initialData={vedacionesData}
          />
          <div style={{ marginTop: 12 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações das vedações</div>
            <textarea
              value={tempObservacoesVedacoes}
              onChange={(e) => setTempObservacoesVedacoes(e.target.value)}
              onBlur={(e) => setObservacoesVedacoes(e.target.value)}
              placeholder="Observações gerais sobre as vedações..."
              rows={3}
              style={{ 
                width: '100%', 
                background:'#111', 
                border:`1px solid ${yellow}`, 
                color:'#fff', 
                borderRadius:6, 
                padding:'8px 10px',
                fontFamily: 'inherit',
                boxSizing: 'border-box'
              }}
            />
            <button
              onClick={salvarRelatorio}
              style={{
                marginTop: 12,
                width: '100%',
                padding: '12px 16px',
                background: yellow,
                color: '#000',
                border: 'none',
                borderRadius: 8,
                fontWeight: 900,
                fontSize: 14,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              💾 Salvar Relatório
            </button>
          </div>
        </section>

        {/* Haste Dianteira e Traseira */}
        <section className="haste-card" style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
          <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Haste Dianteira e Traseira (Medidas)</div>
          <HasteServicosTable
            yellow={yellow}
            dados={hasteServicosData}
            onDataChange={setHasteServicosData}
          />
          <div style={{ marginTop: 12 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações da haste</div>
            <textarea
              value={tempObservacoesHaste}
              onChange={(e) => setTempObservacoesHaste(e.target.value)}
              onBlur={(e) => setObservacoesHaste(e.target.value)}
              placeholder="Observações gerais sobre a haste..."
              rows={3}
              style={{
                width: '100%',
                padding: 8,
                border: `1px solid ${yellow}`,
                borderRadius: 4,
                background: '#1a1a1a',
                color: '#fff',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </section>

        {/* Camisa */}
        <section className="camisa-card" style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
          <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Camisa (Medidas)</div>
          <CamisaServicosTable
            yellow={yellow}
            dados={camisaServicosData}
            onDataChange={setCamisaServicosData}
          />
          <div style={{ marginTop: 12 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações da camisa</div>
            <textarea
              value={tempObservacoesCamisa}
              onChange={(e) => setTempObservacoesCamisa(e.target.value)}
              onBlur={(e) => setObservacoesCamisa(e.target.value)}
              placeholder="Observações gerais sobre a camisa..."
              rows={3}
              style={{
                width: '100%',
                padding: 8,
                border: `1px solid ${yellow}`,
                borderRadius: 4,
                background: '#1a1a1a',
                color: '#fff',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </section>

        {/* Cabeçote Dianteiro */}
        <section className="cabeçote-dianteiro-card" style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
          <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Cabeçote Dianteiro (Medidas)</div>
          <CabeçoteDianteiroServicosTable
            yellow={yellow}
            dados={cabeçoteDianteiroServicosData}
            onDataChange={setCabeçoteDianteiroServicosData}
          />
          <div style={{ marginTop: 12 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações do cabeçote dianteiro</div>
            <textarea
              value={tempObservacoesCabecoteDianteiro}
              onChange={(e) => setTempObservacoesCabecoteDianteiro(e.target.value)}
              onBlur={(e) => setObservacoesCabeçoteDianteiro(e.target.value)}
              placeholder="Observações gerais sobre o cabeçote dianteiro..."
              rows={3}
              style={{
                width: '100%',
                padding: 8,
                border: `1px solid ${yellow}`,
                borderRadius: 4,
                background: '#1a1a1a',
                color: '#fff',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </section>

        {/* Cabeçote Traseiro */}
        <section className="cabeçote-traseiro-card" style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
          <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Cabeçote Traseiro (Medidas)</div>
          <CabeçoteTraseirosServicosTable
            yellow={yellow}
            dados={cabeçoteTraseirosServicosData}
            onDataChange={setCabeçoteTraseirosServicosData}
          />
          <div style={{ marginTop: 12 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações do cabeçote traseiro</div>
            <textarea
              value={tempObservacoesCabecoteTraseiro}
              onChange={(e) => setTempObservacoesCabecoteTraseiro(e.target.value)}
              onBlur={(e) => setObservacoesCabeçoteTraseiro(e.target.value)}
              placeholder="Observações gerais sobre o cabeçote traseiro..."
              rows={3}
              style={{
                width: '100%',
                padding: 8,
                border: `1px solid ${yellow}`,
                borderRadius: 4,
                background: '#1a1a1a',
                color: '#fff',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </section>

          {/* EMBOLO */}
          <section style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Embolo (Medidas)</div>
            <EmboloServicosTable
              yellow={yellow}
              dados={emboloServicosData}
              onDataChange={setEmboloServicosData}
            />
            <div style={{ marginTop: 12 }}>
              <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações do embolo</div>
              <textarea
                value={tempObservacoesEmbolo}
                onChange={(e) => setTempObservacoesEmbolo(e.target.value)}
                onBlur={(e) => setObservacoesEmbolo(e.target.value)}
                placeholder="Observações gerais sobre o embolo..."
                rows={3}
                style={{
                  width: '100%',
                  padding: 8,
                  border: `1px solid ${yellow}`,
                  borderRadius: 4,
                  background: '#1a1a1a',
                  color: '#fff',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </section>

          {/* BUCHA GUIA */}
          <section style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Bucha Guia (Medidas)</div>
            <BuchaGuiaServicosTable
              yellow={yellow}
              dados={buchaGuiaServicosData}
              onDataChange={setBuchaGuiaServicosData}
            />
            <div style={{ marginTop: 12 }}>
              <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações da bucha guia</div>
              <textarea
                value={tempObservacoesBuchaGuia}
                onChange={(e) => setTempObservacoesBuchaGuia(e.target.value)}
                onBlur={(e) => setObservacoesBuchaGuia(e.target.value)}
                placeholder="Observações gerais sobre a bucha guia..."
                rows={3}
                style={{
                  width: '100%',
                  padding: 8,
                  border: `1px solid ${yellow}`,
                  borderRadius: 4,
                  background: '#1a1a1a',
                  color: '#fff',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </section>

          {/* AMORTECIMENTO */}
          <section style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Amortecimento (Medidas)</div>
            <AmortecimentoServicosTable
              yellow={yellow}
              dados={amortecimentoServicosData}
              onDataChange={setAmortecimentoServicosData}
            />
            <div style={{ marginTop: 12 }}>
              <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações do amortecimento</div>
              <textarea
                value={tempObservacoesAmortecimento}
                onChange={(e) => setTempObservacoesAmortecimento(e.target.value)}
                onBlur={(e) => setObservacoesAmortecimento(e.target.value)}
                placeholder="Observações gerais sobre o amortecimento..."
                rows={3}
                style={{
                  width: '100%',
                  padding: 8,
                  border: `1px solid ${yellow}`,
                  borderRadius: 4,
                  background: '#1a1a1a',
                  color: '#fff',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </section>

          {/* TIRANTE */}
          <section style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Tirante (Medidas)</div>
            <TiranteServicosTable
              yellow={yellow}
              dados={tiranteServicosData}
              onDataChange={setTiranteServicosData}
            />
            <div style={{ marginTop: 12 }}>
              <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações do tirante</div>
              <textarea
                value={tempObservacoesTirante}
                onChange={(e) => setTempObservacoesTirante(e.target.value)}
                onBlur={(e) => setObservacoesTirante(e.target.value)}
                placeholder="Observações gerais sobre o tirante..."
                rows={3}
                style={{
                  width: '100%',
                  padding: 8,
                  border: `1px solid ${yellow}`,
                  borderRadius: 4,
                  background: '#1a1a1a',
                  color: '#fff',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </section>

          {/* MUNHAO */}
          <section style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Munhão (Medidas)</div>
            <MunhaoServicosTable
              yellow={yellow}
              dados={munhaoServicosData}
              onDataChange={setMunhaoServicosData}
            />
            <div style={{ marginTop: 12 }}>
              <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações do munhão</div>
              <textarea
                value={tempObservacoesMunhao}
                onChange={(e) => setTempObservacoesMunhao(e.target.value)}
                onBlur={(e) => setObservacoesMunhao(e.target.value)}
                placeholder="Observações gerais sobre o munhão..."
                rows={3}
                style={{
                  width: '100%',
                  padding: 8,
                  border: `1px solid ${yellow}`,
                  borderRadius: 4,
                  background: '#1a1a1a',
                  color: '#fff',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </section>

          {/* MANCAL */}
          <section style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: 8 }}>Mancal (Medidas)</div>
            <MancalServicosTable
              yellow={yellow}
              dados={mancalServicosData}
              onDataChange={setMancalServicosData}
            />
            <div style={{ marginTop: 12 }}>
              <div style={{ color: yellow, fontWeight: 900, marginBottom: 6 }}>Observações do mancal</div>
              <textarea
                value={tempObservacoesMancal}
                onChange={(e) => setTempObservacoesMancal(e.target.value)}
                onBlur={(e) => setObservacoesMancal(e.target.value)}
                placeholder="Observações gerais sobre o mancal..."
                rows={3}
                style={{
                  width: '100%',
                  padding: 8,
                  border: `1px solid ${yellow}`,
                  borderRadius: 4,
                  background: '#1a1a1a',
                  color: '#fff',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </section>

        {/* MATERIAL PARA COMPRA */}
        <section className="material-compra-card" style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
          <div style={{ color: yellow, fontWeight: 900, marginBottom: 16 }}>Material para Compra</div>
          
          {materiaisPraCompra.length === 0 ? (
            <div style={{ color: '#999', textAlign: 'center', padding: '20px' }}>
              Nenhum material para compra selecionado. Marque "SIM" nas linhas de "TROCA" das seções acima.
            </div>
          ) : (
            <div>
              {/* LEGENDA/HEADER */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '2fr 1fr 1fr 1fr 0.8fr auto', 
                gap: 12, 
                alignItems: 'center', 
                padding: '12px 0', 
                borderBottom: `2px solid ${yellow}`,
                marginBottom: 12
              }}>
                <div style={{ color: yellow, fontWeight: 900, fontSize: 12 }}>PRODUTO / NOME</div>
                <div style={{ color: yellow, fontWeight: 900, fontSize: 12 }}>MEDIDAS</div>
                <div style={{ color: yellow, fontWeight: 900, fontSize: 12 }}>MATERIAL</div>
                <div style={{ color: yellow, fontWeight: 900, fontSize: 12 }}>QTD</div>
                <div style={{ color: yellow, fontWeight: 900, fontSize: 12 }}></div>
                <div style={{ color: yellow, fontWeight: 900, fontSize: 12 }}></div>
              </div>

              {materiaisPraCompra.map((mat, idx) => (
                <div key={mat.id || `material-${idx}`} style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '2fr 1fr 1fr 1fr 0.8fr auto', 
                  gap: 12, 
                  alignItems: 'center', 
                  padding: '12px 0', 
                  borderBottom: `1px solid ${yellow}`,
                  marginBottom: 8
                }}>
                  {mat.isManual ? (
                    <input
                      type="text"
                      placeholder="Nome do material"
                      value={mat.nome || ''}
                      onChange={(e) => {
                        const novos = [...materiaisPraCompra];
                        novos[idx].nome = e.target.value;
                        setMateriaisPraCompra(novos);
                      }}
                      style={{ 
                        background: '#111', 
                        border: `1px solid ${yellow}`, 
                        color: '#fff', 
                        borderRadius: 4, 
                        padding: '8px 10px',
                        boxSizing: 'border-box'
                      }}
                    />
                  ) : (
                    <div style={{ color: '#fff', fontWeight: 900 }}>{mat.secao}</div>
                  )}
                  <input
                    type="text"
                    placeholder="Medidas"
                    value={mat.medidas}
                    onChange={(e) => {
                      const novos = [...materiaisPraCompra];
                      novos[idx].medidas = e.target.value;
                      setMateriaisPraCompra(novos);
                    }}
                    style={{ 
                      background: '#111', 
                      border: `1px solid ${yellow}`, 
                      color: '#fff', 
                      borderRadius: 4, 
                      padding: '8px 10px',
                      boxSizing: 'border-box'
                    }}
                  />
                  <select
                    value={mat.material}
                    onChange={(e) => {
                      const novos = [...materiaisPraCompra];
                      novos[idx].material = e.target.value;
                      setMateriaisPraCompra(novos);
                    }}
                    style={{ 
                      background: '#111', 
                      border: `1px solid ${yellow}`, 
                      color: '#fff', 
                      borderRadius: 4, 
                      padding: '8px 10px',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="">Selecione o material</option>
                    {materiaisOpcoes.map((mat) => (
                      <option key={mat.id} value={mat.nome}>{mat.nome}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    placeholder="Qtd"
                    value={mat.quantidade || 1}
                    onChange={(e) => {
                      const novos = [...materiaisPraCompra];
                      novos[idx].quantidade = Math.max(1, Number(e.target.value) || 1);
                      setMateriaisPraCompra(novos);
                    }}
                    style={{ 
                      background: '#111', 
                      border: `1px solid ${yellow}`, 
                      color: '#fff', 
                      borderRadius: 4, 
                      padding: '8px 10px',
                      boxSizing: 'border-box'
                    }}
                  />
                  {mat.isManual && (
                    <button
                      type="button"
                      onClick={() => handleRemoverMaterialManual(mat.id)}
                      style={{
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 4,
                        padding: '8px 6px',
                        fontWeight: 900,
                        cursor: 'pointer',
                        fontSize: 14,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '40px'
                      }}
                      title="Remover este material"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              
              <button
                type="button"
                onClick={handleAdicionarMaterialManual}
                style={{
                  marginTop: 16,
                  padding: '8px 16px',
                  background: yellow,
                  color: black,
                  border: `2px solid ${yellow}`,
                  borderRadius: 6,
                  fontWeight: 900,
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                + Adicionar Material Manualmente
              </button>
            </div>
          )}
        </section>

        <footer className="a4-footer" style={{ marginLeft: '15px', marginRight: '15px', marginBottom: '15px' }}>
          <div className="footer-actions" style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', width: '100%', paddingTop: '15px' }}>
            <button className="btn-action" style={{ background: black, color: yellow, border: `2px solid ${yellow}` }} type="button" onClick={handleSalvar} disabled={sending}>
              {sending ? 'Salvando...' : 'Salvar'}
            </button>
            <button className="btn-action" style={{ background: yellow, color: black, border: `2px solid ${black}` }} type="button" onClick={handleExportarPDF} disabled={sending}>
              {sending ? 'Exportando...' : '📄 Exportar PDF Local'}
            </button>
            <button className="btn-action" style={{ background: '#28a745', color: '#fff', border: '2px solid #28a745', opacity: 0.5, cursor: 'not-allowed' }} type="button" onClick={handleFinalizarEmail} disabled={true}>
              {sending ? 'Enviando...' : '📧 Finalizar (Enviar Email)'}
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}

// EMBOLO SERVICOS TABLE
function EmboloServicosTable({ dados, yellow, onDataChange }: any) {
  const template = [
    { servico: 'MEDIDA ENCONTRADA', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'ADEQUAÇÃO DOS ALOJAMENTOS P/ VEDAÇÃO', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'INCLUSÃO DE VEDAÇÃO', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'TROCA DO EMBOLO', sim: false, nao: false, dimensoes: '', observacao: '' },
  ];
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, partial: any) => {
    const nova = [...linhas];
    nova[idx] = { ...nova[idx], ...partial };
    setLinhas(nova);
    if (onDataChange) onDataChange(nova);
  };
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((linha: any, idx: number) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{linha.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`embolo_sim_${idx}`} checked={linha.sim} onChange={() => update(idx, { sim: true, nao: false })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`embolo_sim_${idx}`} checked={linha.nao} onChange={() => update(idx, { sim: false, nao: true })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <input type="text" 
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : linha.dimensoes} 
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Dimensões" 
          />
          <input type="text" 
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : linha.observacao} 
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Observação" 
          />
        </div>
      ))}
    </div>
  );
}

// BUCHA GUIA SERVICOS TABLE
function BuchaGuiaServicosTable({ dados, yellow, onDataChange }: any) {
  const template = [
    { servico: 'MEDIDA ENCONTRADA', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'ADEQUAÇÃO DIAMETRAL DA BUCHA P/ CABEÇOTE DO CILINDRO', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'AJUSTE DE ALOJAMENTO', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'TROCA DA BUCHA GUIA', sim: false, nao: false, dimensoes: '', observacao: '' },
  ];
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, partial: any) => {
    const nova = [...linhas];
    nova[idx] = { ...nova[idx], ...partial };
    setLinhas(nova);
    if (onDataChange) onDataChange(nova);
  };
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((linha: any, idx: number) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{linha.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`bucha_sim_${idx}`} checked={linha.sim} onChange={() => update(idx, { sim: true, nao: false })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`bucha_sim_${idx}`} checked={linha.nao} onChange={() => update(idx, { sim: false, nao: true })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <input type="text" 
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : linha.dimensoes} 
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Dimensões" 
          />
          <input type="text" 
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : linha.observacao} 
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Observação" 
          />
        </div>
      ))}
    </div>
  );
}

// AMORTECIMENTO SERVICOS TABLE
function AmortecimentoServicosTable({ dados, yellow, onDataChange }: any) {
  const template = [
    { servico: 'MEDIDA ENCONTRADA', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'MELHORIA DO SISTEMA DE AMORTECIMENTO DO CILINDRO', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'TROCA DA BUCHA DE AMORTECIMENTO', sim: false, nao: false, dimensoes: '', observacao: '' },
  ];
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, partial: any) => {
    const nova = [...linhas];
    nova[idx] = { ...nova[idx], ...partial };
    setLinhas(nova);
    if (onDataChange) onDataChange(nova);
  };
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((linha: any, idx: number) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{linha.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`amort_sim_${idx}`} checked={linha.sim} onChange={() => update(idx, { sim: true, nao: false })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`amort_sim_${idx}`} checked={linha.nao} onChange={() => update(idx, { sim: false, nao: true })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <input type="text" 
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : linha.dimensoes} 
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Dimensões" 
          />
          <input type="text" 
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : linha.observacao} 
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Observação" 
          />
        </div>
      ))}
    </div>
  );
}

// TIRANTE SERVICOS TABLE
function TiranteServicosTable({ dados, yellow, onDataChange }: any) {
  const template = [
    { servico: 'MEDIDA ENCONTRADA', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'REPASSE DAS ROSCAS DOS TIRANTES', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'TROCA DOS TIRANTES', sim: false, nao: false, dimensoes: '', observacao: '' },
  ];
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, partial: any) => {
    const nova = [...linhas];
    nova[idx] = { ...nova[idx], ...partial };
    setLinhas(nova);
    if (onDataChange) onDataChange(nova);
  };
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((linha: any, idx: number) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{linha.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`tirante_sim_${idx}`} checked={linha.sim} onChange={() => update(idx, { sim: true, nao: false })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`tirante_sim_${idx}`} checked={linha.nao} onChange={() => update(idx, { sim: false, nao: true })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <input type="text" 
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : linha.dimensoes} 
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Dimensões" 
          />
          <input type="text" 
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : linha.observacao} 
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Observação" 
          />
        </div>
      ))}
    </div>
  );
}

// MUNHAO SERVICOS TABLE
function MunhaoServicosTable({ dados, yellow, onDataChange }: any) {
  const template = [
    { servico: 'MEDIDA ENCONTRADA', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'SOLDAGEM', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'EMBUCHAMENTO', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'REFAZER FURO', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'REPASSE DAS ROSCAS', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'TROCA DO MUNHÃO', sim: false, nao: false, dimensoes: '', observacao: '' },
  ];
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, partial: any) => {
    const nova = [...linhas];
    nova[idx] = { ...nova[idx], ...partial };
    setLinhas(nova);
    if (onDataChange) onDataChange(nova);
  };
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((linha: any, idx: number) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{linha.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`munhao_sim_${idx}`} checked={linha.sim} onChange={() => update(idx, { sim: true, nao: false })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`munhao_sim_${idx}`} checked={linha.nao} onChange={() => update(idx, { sim: false, nao: true })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <input type="text" 
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : linha.dimensoes} 
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Dimensões" 
          />
          <input type="text" 
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : linha.observacao} 
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Observação" 
          />
        </div>
      ))}
    </div>
  );
}

// MANCAL SERVICOS TABLE
function MancalServicosTable({ dados, yellow, onDataChange }: any) {
  const template = [
    { servico: 'MEDIDA ENCONTRADA', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'REFAZER FUROS', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'REPASSE DAS ROSCAS', sim: false, nao: false, dimensoes: '', observacao: '' },
    { servico: 'TROCA DO MANCAL', sim: false, nao: false, dimensoes: '', observacao: '' },
  ];
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, partial: any) => {
    const nova = [...linhas];
    nova[idx] = { ...nova[idx], ...partial };
    setLinhas(nova);
    if (onDataChange) onDataChange(nova);
  };
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((linha: any, idx: number) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{linha.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`mancal_sim_${idx}`} checked={linha.sim} onChange={() => update(idx, { sim: true, nao: false })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input type="radio" name={`mancal_sim_${idx}`} checked={linha.nao} onChange={() => update(idx, { sim: false, nao: true })} style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} />
          </label>
          <input type="text" 
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : linha.dimensoes} 
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Dimensões" 
          />
          <input type="text" 
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : linha.observacao} 
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            style={{ padding: '8px', border: `1px solid ${yellow}`, borderRadius: 4, background: '#111', color: '#fff', width: '100%' }} 
            placeholder="Observação" 
          />
        </div>
      ))}
    </div>
  );
}

type Opcao = { id: number; nome: string };

function VedicTable({ 
  yellow, 
  vedacaoOpcoes, 
  usoOpcoes,
  onDataChange,
  initialData = []
}: { 
  yellow: string; 
  vedacaoOpcoes: Opcao[]; 
  usoOpcoes: Opcao[];
  onDataChange?: (data: any[]) => void;
  initialData?: any[];
}){
  const [linhas, setLinhas] = useState<Array<{ vedacaoId: number | ""; medidas: string; quantidade: number; troca: boolean; inclusao: boolean; usoId: number | "" }>>(() => {
    if (initialData && initialData.length > 0) {
      const sanitized = initialData.map((item: any) => ({
        vedacaoId: item.vedacaoId || item.vedacao_id || "",
        medidas: item.medidas || "",
        quantidade: typeof item.quantidade === 'number' ? item.quantidade : 1,
        troca: item.troca === 1 || item.troca === true || false,
        inclusao: item.inclusao === 1 || item.inclusao === true || false,
        usoId: item.usoId || item.uso_id || ""
      }));
      console.log('🆕 VedicTable inicializado com dados:', sanitized);
      return sanitized;
    }
    return [{ vedacaoId: "", medidas: "", quantidade: 1, troca: false, inclusao: false, usoId: "" }];
  });

  // Estados temporários para inputs de medidas (evita re-renders durante digitação)
  const [tempMedidas, setTempMedidas] = useState<{ [key: number]: string }>({});

  // Sincronizar mudanças com pai
  useEffect(() => {
    console.log('🔄 VedicTable mudou linhas:', linhas);
    if (onDataChange) {
      onDataChange(linhas);
    }
  }, [linhas, onDataChange]);

  // Atualizar quando initialData muda (carregamento do relatório)
  useEffect(() => {
    if (initialData && initialData.length > 0) {
      const sanitized = initialData.map((item: any) => ({
        vedacaoId: item.vedacaoId || item.vedacao_id || "",
        medidas: item.medidas || "",
        quantidade: typeof item.quantidade === 'number' ? item.quantidade : 1,
        troca: item.troca === 1 || item.troca === true || false,
        inclusao: item.inclusao === 1 || item.inclusao === true || false,
        usoId: item.usoId || item.uso_id || ""
      }));
      console.log('📥 VedicTable carregou initialData:', sanitized);
      setLinhas(sanitized);
    }
  }, [JSON.stringify(initialData)]);

  const addLinha = () => {
    const novaLinha: { vedacaoId: number | ""; medidas: string; quantidade: number; troca: boolean; inclusao: boolean; usoId: number | "" } = { vedacaoId: "", medidas: "", quantidade: 1, troca: false, inclusao: false, usoId: "" };
    console.log('➕ Adicionando nova linha');
    setLinhas((arr) => [...arr, novaLinha]);
  };

  const update = (idx: number, patch: Partial<{ vedacaoId: number | ""; medidas: string; quantidade: number; troca: boolean; inclusao: boolean; usoId: number | "" }>) => {
    setLinhas((arr) => {
      const updated = arr.map((l, i) => i === idx ? { ...l, ...patch } : l);
      console.log(`✏️ Atualizando linha ${idx}:`, patch, '-> resultado:', updated[idx]);
      return updated;
    });
  };

  const removeLinha = (idx: number) => {
    console.log(`🗑️ Removendo linha ${idx}`);
    setLinhas((arr) => arr.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 0.8fr 1fr 1fr 1.5fr 0.6fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow }}>VEDAÇÃO</div>
        <div style={{ fontWeight: 900, color: yellow }}>Medidas</div>
        <div style={{ fontWeight: 900, color: yellow }}>Qtd</div>
        <div style={{ fontWeight: 900, color: yellow }}>Troca</div>
        <div style={{ fontWeight: 900, color: yellow }}>Inclusão</div>
        <div style={{ fontWeight: 900, color: yellow }}>Uso</div>
        <div style={{ fontWeight: 900, color: yellow }}></div>
      </div>
      <div>
        {linhas.map((l, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 0.8fr 1fr 1fr 1.5fr 0.6fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `2px solid ${yellow}` }}>
              <select
                value={l.vedacaoId || ""}
                onChange={(e) => update(idx, { vedacaoId: e.target.value ? Number(e.target.value) : "" })}
                style={{ background:'#111', border:`1px solid ${yellow}`, color:'#fff', borderRadius:6, padding:'8px 10px' }}
              >
                <option value="">Selecione vedação</option>
                {vedacaoOpcoes.map(v => <option key={v.id} value={v.id}>{v.nome}</option>)}
              </select>
              <input
                type="text"
                value={tempMedidas[idx] !== undefined ? tempMedidas[idx] : l.medidas}
                onChange={(e) => setTempMedidas(prev => ({ ...prev, [idx]: e.target.value }))}
                onBlur={(e) => {
                  update(idx, { medidas: e.target.value });
                  // Limpar temp após salvar
                  setTempMedidas(prev => {
                    const newTemp = { ...prev };
                    delete newTemp[idx];
                    return newTemp;
                  });
                }}
                placeholder="ex: 25x40x7"
                style={{ background:'#111', border:`1px solid ${yellow}`, color:'#fff', borderRadius:6, padding:'8px 10px' }}
              />
              <input
                type="number"
                min={1}
                step={1}
                value={l.quantidade}
                onChange={(e) => update(idx, { quantidade: Math.max(1, Number(e.target.value) || 1) })}
                style={{ background:'#111', border:`1px solid ${yellow}`, color:'#fff', borderRadius:6, padding:'8px 10px' }}
              />
              <label style={{ display:'flex', alignItems:'center', gap:6, color:'#fff', fontWeight:800, cursor:'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={l.troca} 
                  onChange={(e) => {
                    console.log(`✅ Atualizando troca para ${e.target.checked}`);
                    update(idx, { troca: e.target.checked });
                  }}
                  style={{ width:18, height:18, accentColor: yellow, cursor: 'pointer' }} 
                />
                Sim
              </label>
              <label style={{ display:'flex', alignItems:'center', gap:6, color:'#fff', fontWeight:800, cursor:'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={l.inclusao} 
                  onChange={(e) => {
                    console.log(`✅ Atualizando inclusão para ${e.target.checked}`);
                    update(idx, { inclusao: e.target.checked });
                  }}
                  style={{ width:18, height:18, accentColor: yellow, cursor: 'pointer' }} 
                />
                Sim
              </label>
              <select
                value={l.usoId || ""}
                onChange={(e) => update(idx, { usoId: e.target.value ? Number(e.target.value) : "" })}
                style={{ background:'#111', border:`1px solid ${yellow}`, color:'#fff', borderRadius:6, padding:'8px 10px' }}
              >
                <option value="">Selecione uso</option>
                {usoOpcoes.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
              </select>
              <button
                type="button"
                onClick={() => removeLinha(idx)}
                style={{ 
                  background: '#ef4444', 
                  color: '#fff', 
                  border: 'none', 
                  borderRadius: 6, 
                  padding: '8px 6px', 
                  fontWeight: 900,
                  cursor: 'pointer',
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '40px'
                }}
                title="Remover esta vedação"
              >
                ✕
              </button>
            </div>
        ))}
      </div>
      <div style={{ display:'flex', justifyContent:'flex-end', gap: 8, paddingTop: 10 }}>
        <button type="button" onClick={addLinha} style={{ background: yellow, color: '#000', border: `2px solid #000`, borderRadius: 8, padding: '10px 14px', fontWeight: 900 }}>
          ➕ Adicionar vedação
        </button>
      </div>
    </div>
  );
}
function HasteServicosTable({ 
  yellow, 
  dados,
  onDataChange
}: { 
  yellow: string;
  dados?: any[];
  onDataChange?: (data: any[]) => void;
}) {
  const servicos = [
    'MEDIDA ENCONTRADA HASTE DIANTEIRA',
    'MEDIDA ENCONTRADA HASTE TRASEIRA',
    'BANHO DE CROMO',
    'EMBUCHAMENTO NA PONTA DA HASTE',
    'POLIMENTO SUPERFICIAL',
    'REPASSE DE ROSCA',
    'TROCA DA HASTE',
  ];

  const template = servicos.map(s => ({ servico: s, sim: false, nao: false, dimensao: '', observacao: '' }));
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensao: item.dimensao ?? item.dimensoes ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensao, setTempDimensao] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, patch: Partial<{ sim: boolean; nao: boolean; dimensao: string; observacao: string }>) => {
    const novas = linhas.map((l, i) => i === idx ? { ...l, ...patch } : l);
    setLinhas(novas);
    if (onDataChange) onDataChange(novas);
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 0.6fr 0.6fr 1.2fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow }}>Serviços</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow }}>Dimensão</div>
        <div style={{ fontWeight: 900, color: yellow }}>Motivo</div>
      </div>
      <div>
        {linhas.map((l, idx) => (
          <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 0.6fr 0.6fr 1.2fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
            <div style={{ color: '#fff', fontWeight: 900 }}>{l.servico}</div>
            <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <input 
                type="radio" 
                checked={l.sim} 
                onChange={(e) => {
                  update(idx, { sim: e.target.checked, nao: e.target.checked ? false : l.nao });
                }} 
                style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} 
              />
            </label>
            <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <input 
                type="radio" 
                checked={l.nao} 
                onChange={(e) => {
                  update(idx, { nao: e.target.checked, sim: e.target.checked ? false : l.sim });
                }} 
                style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} 
              />
            </label>
            <input
              value={tempDimensao[idx] !== undefined ? tempDimensao[idx] : l.dimensao}
              onChange={(e) => setTempDimensao(prev => ({ ...prev, [idx]: e.target.value }))}
              onBlur={(e) => {
                update(idx, { dimensao: e.target.value });
                setTempDimensao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
              }}
              placeholder="ex: 50mm"
              style={{ background: '#111', border: `1px solid ${yellow}`, color: '#fff', borderRadius: 6, padding: '8px 10px' }}
            />
            <input
              value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : l.observacao}
              onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
              onBlur={(e) => {
                update(idx, { observacao: e.target.value });
                setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
              }}
              placeholder="Observação"
              style={{ background: '#111', border: `1px solid ${yellow}`, color: '#fff', borderRadius: 6, padding: '8px 10px' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function CabeçoteTraseirosServicosTable({ 
  yellow, 
  dados,
  onDataChange
}: { 
  yellow: string;
  dados?: any[];
  onDataChange?: (data: any[]) => void;
}) {
  const servicos = [
    'MEDIDA ENCONTRADA',
    'ADEQUAÇÃO DE CANAL PARA VEDAÇÃO',
    'INCLUSÃO DE VEDAÇÃO PARA MELHORIA',
    'REPASSE DAS ROSCAS PÓRTICOS DE ÓLEO',
    'TROCA DO CABEÇOTE',
  ];

  const template = servicos.map(s => ({ servico: s, sim: false, nao: false, dimensoes: '', observacao: '' }));
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, patch: Partial<{ sim: boolean; nao: boolean; dimensoes: string; observacao: string }>) => {
    const novas = linhas.map((l, i) => i === idx ? { ...l, ...patch } : l);
    setLinhas(novas);
    if (onDataChange) onDataChange(novas);
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((l, idx) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{l.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input 
              type="radio" 
              name={`cabeçote_traseiro_sim_${idx}`}
              checked={l.sim} 
              onChange={() => update(idx, { sim: true, nao: false })} 
              style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} 
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input 
              type="radio" 
              name={`cabeçote_traseiro_sim_${idx}`}
              checked={l.nao} 
              onChange={() => update(idx, { sim: false, nao: true })} 
              style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} 
            />
          </label>
          <input
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : l.dimensoes}
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            placeholder="Dimensões"
            style={{ background: '#111', border: `1px solid ${yellow}`, color: '#fff', borderRadius: 6, padding: '8px 10px' }}
          />
          <input
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : l.observacao}
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            placeholder="Observação"
            style={{ background: '#111', border: `1px solid ${yellow}`, color: '#fff', borderRadius: 6, padding: '8px 10px' }}
          />
        </div>
      ))}
    </div>
  );
}

function CamisaServicosTable({ 
  yellow, 
  dados,
  onDataChange
}: { 
  yellow: string;
  dados?: any[];
  onDataChange?: (data: any[]) => void;
}) {
  const servicos = [
    'MEDIDA ENCONTRADA',
    'AJUSTE NO CONVITE DA CAMISA',
    'ADEQUAÇÃO DE CANAL PARA VEDAÇÃO',
    'BRUNIMENTO DA CAMISA',
    'REPASSE DAS ROSCAS',
    'SOLDAR TAMPA DA CAMISA',
    'SOLDAR TRINCO',
    'TROCA DA CAMISA',
    'TROCA DO PÓRTICO DE ÓLEO',
  ];

  const template = servicos.map(s => ({ servico: s, sim: false, nao: false, dimensoes: '', observacao: '' }));
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, patch: Partial<{ sim: boolean; nao: boolean; dimensoes: string; observacao: string }>) => {
    const novas = linhas.map((l, i) => i === idx ? { ...l, ...patch } : l);
    setLinhas(novas);
    if (onDataChange) onDataChange(novas);
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((l, idx) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{l.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input 
              type="radio" 
              name={`camisa_sim_${idx}`}
              checked={l.sim} 
              onChange={() => update(idx, { sim: true, nao: false })} 
              style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} 
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input 
              type="radio" 
              name={`camisa_sim_${idx}`}
              checked={l.nao} 
              onChange={() => update(idx, { sim: false, nao: true })} 
              style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} 
            />
          </label>
          <input
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : l.dimensoes}
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            placeholder="Dimensões"
            style={{ background: '#111', border: `1px solid ${yellow}`, color: '#fff', borderRadius: 6, padding: '8px 10px' }}
          />
          <input
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : l.observacao}
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            placeholder="Observação"
            style={{ background: '#111', border: `1px solid ${yellow}`, color: '#fff', borderRadius: 6, padding: '8px 10px' }}
          />
        </div>
      ))}
    </div>
  );
}

function CabeçoteDianteiroServicosTable({ 
  yellow, 
  dados,
  onDataChange
}: { 
  yellow: string;
  dados?: any[];
  onDataChange?: (data: any[]) => void;
}) {
  const servicos = [
    'MEDIDA ENCONTRADA',
    'FOLGA DIAMETRAL ENTRE CAMISA E CABEÇOTE',
    'ADEQUAÇÃO DE CANAL PARA VEDAÇÃO',
    'INCLUSÃO DE VEDAÇÃO PARA MELHORIA',
    'REPASSE DAS ROSCAS PÓRTICOS DE ÓLEO',
    'TROCA DO CABEÇOTE',
  ];

  const template = servicos.map(s => ({ servico: s, sim: false, nao: false, dimensoes: '', observacao: '' }));
  const normalize = (arr: any[]) => arr.map((item) => ({
    servico: item.servico ?? '',
    sim: !!item.sim,
    nao: !!item.nao,
    dimensoes: item.dimensoes ?? item.dimensao ?? '',
    observacao: item.observacao ?? '',
  }));

  const [linhas, setLinhas] = useState<any[]>(dados && dados.length ? normalize(dados) : template);
  const [tempDimensoes, setTempDimensoes] = useState<{ [key: number]: string }>({});
  const [tempObservacao, setTempObservacao] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    setLinhas(dados && dados.length ? normalize(dados) : template);
  }, [dados]);

  const update = (idx: number, patch: Partial<{ sim: boolean; nao: boolean; dimensoes: string; observacao: string }>) => {
    const novas = linhas.map((l, i) => i === idx ? { ...l, ...patch } : l);
    setLinhas(novas);
    if (onDataChange) onDataChange(novas);
  };

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, paddingBottom: 8, borderBottom: `2px solid ${yellow}` }}>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SERVIÇO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>SIM</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>NÃO</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>DIMENSÕES</div>
        <div style={{ fontWeight: 900, color: yellow, textAlign: 'center' }}>OBSERVAÇÃO</div>
      </div>
      {linhas.map((l, idx) => (
        <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr', gap: 8, alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${yellow}` }}>
          <div style={{ padding: '8px', textAlign: 'left', color: '#fff', fontWeight: 900 }}>{l.servico}</div>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input 
              type="radio" 
              name={`cabeçote_dianteiro_sim_${idx}`}
              checked={l.sim} 
              onChange={() => update(idx, { sim: true, nao: false })} 
              style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} 
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <input 
              type="radio" 
              name={`cabeçote_dianteiro_sim_${idx}`}
              checked={l.nao} 
              onChange={() => update(idx, { sim: false, nao: true })} 
              style={{ width: 18, height: 18, accentColor: yellow, cursor: 'pointer', boxShadow: `0 0 0 2px ${yellow}` }} 
            />
          </label>
          <input
            value={tempDimensoes[idx] !== undefined ? tempDimensoes[idx] : l.dimensoes}
            onChange={(e) => setTempDimensoes(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { dimensoes: e.target.value });
              setTempDimensoes(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            placeholder="Dimensões"
            style={{ background: '#111', border: `1px solid ${yellow}`, color: '#fff', borderRadius: 6, padding: '8px 10px' }}
          />
          <input
            value={tempObservacao[idx] !== undefined ? tempObservacao[idx] : l.observacao}
            onChange={(e) => setTempObservacao(prev => ({ ...prev, [idx]: e.target.value }))}
            onBlur={(e) => {
              update(idx, { observacao: e.target.value });
              setTempObservacao(prev => { const newTemp = { ...prev }; delete newTemp[idx]; return newTemp; });
            }}
            placeholder="Observação"
            style={{ background: '#111', border: `1px solid ${yellow}`, color: '#fff', borderRadius: 6, padding: '8px 10px' }}
          />
        </div>
      ))}
    </div>
  );
}



