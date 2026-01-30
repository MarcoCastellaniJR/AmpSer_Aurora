"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import "../RELATORIOS/relatorios_design.scss";
import "../RELATORIOS/relatorios_header.css";
import GerenciadorServicos from "@/components/GerenciadorServicos";

const ImageEditor = dynamic(() => import('@/components/ImageEditor'), { ssr: false });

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

export default function RelatorioEntrada() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Estados do cabeçalho (idênticos ao RELATORIOS)
  const [tecnico, setTecnico] = useState("");
  const [data, setData] = useState<string>(new Date().toISOString().slice(0, 10));
  const [empresa, setEmpresa] = useState("");
  const [empresas, setEmpresas] = useState<Array<{id:number; nome:string}>>([]);
  const [empresasFiltradas, setEmpresasFiltradas] = useState<Array<{id:number; nome:string}>>([]);
  const [showEmpresasDropdown, setShowEmpresasDropdown] = useState(false);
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
  const [osAntiga, setOsAntiga] = useState("");
  const [oHaste, setOHaste] = useState("");
  const [oCamisa, setOCamisa] = useState("");
  const [oCurso, setOCurso] = useState("");
  
  // Estados específicos para RelatorioIMG
  const [solicitante, setSolicitante] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [emailEmpresa, setEmailEmpresa] = useState("");
  const [endereco, setEndereco] = useState("");
  const [telefonEmpresa, setTelefoneEmpresa] = useState("");
  const [cep, setCep] = useState("");
  const [telefonoTecnico, setTelefonoTecnico] = useState("");
  const [emailTecnico, setEmailTecnico] = useState("");
  const [listaSolicitantes, setListaSolicitantes] = useState<string[]>([]);
  const [listaEmails, setListaEmails] = useState<string[]>([]);
  
  // Estados temporários para evitar re-renders durante digitação
  const [tempSolicitante, setTempSolicitante] = useState("");
  const [tempCnpj, setTempCnpj] = useState("");
  const [tempEmailEmpresa, setTempEmailEmpresa] = useState("");
  const [tempEndereco, setTempEndereco] = useState("");
  const [tempTelefonEmpresa, setTempTelefonEmpresa] = useState("");
  const [tempCep, setTempCep] = useState("");
  const [tempTelefonoTecnico, setTempTelefonoTecnico] = useState("");
  const [tempEmailTecnico, setTempEmailTecnico] = useState("");
  const [tempTecnico, setTempTecnico] = useState("");
  const [tempEquipamento, setTempEquipamento] = useState("");
  const [tempProblema, setTempProblema] = useState("");
  
  const [sending, setSending] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [usuarioLogado, setUsuarioLogado] = useState<string>("");
  const [acessoNegado, setAcessoNegado] = useState(false);
  const [loadingRelatorio, setLoadingRelatorio] = useState(false);
  
  // Estados para busca de relatórios
  const [buscaOsCodigo, setBuscaOsCodigo] = useState("");
  const [relatorioBuscado, setRelatorioBuscado] = useState<any>(null);
  const [carregandoBusca, setCarregandoBusca] = useState(false);
  const [osRelatoriosLista, setOsRelatoriosLista] = useState<Array<{id: number; os_id: string; empresa_nome: string}>>([]);
  const [osRelatoriosFiltradas, setOsRelatoriosFiltradas] = useState<Array<{id: number; os_id: string; empresa_nome: string}>>([]);
  const [showOsRelatoriosDropdown, setShowOsRelatoriosDropdown] = useState(false);
  
  // Estados para imagens
  const [imagens, setImagens] = useState<Array<{ id: string; url: string; annotated?: string; titulo?: string }>>([]);
  const [editingImageId, setEditingImageId] = useState<string | null>(null);

  const yellow = "#f0c22b";
  const black = "#000";

  const markDirty = () => setIsDirty(true);
  
  // Refs para debounce de atualizações
  const debounceTimers = useRef<{ [key: string]: NodeJS.Timeout }>({});
  
  // Função debounce para atualizar estados principais
  const debouncedUpdate = (key: string, setter: (value: string) => void, value: string, delay: number = 300) => {
    // Limpar timer anterior
    if (debounceTimers.current[key]) {
      clearTimeout(debounceTimers.current[key]);
    }
    // Criar novo timer
    debounceTimers.current[key] = setTimeout(() => {
      setter(value);
    }, delay);
  };

  // Estrutura de serviços com fotos
  interface Servico {
    id: string;
    nome: string;
    fotos: Array<{ id: string; titulo: string; url: string; annotated?: string; anotacoes?: any }>;
    observacoes: string;
  }
  
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [editandoFoto, setEditandoFoto] = useState<{ servicoId: string; fotoId: string } | null>(null);

  // Verificar se o usuário é Castellani
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const nome = localStorage.getItem('chatNome') || '';
      setUsuarioLogado(nome);
      
      // Permitir acesso apenas para Castellani
      if (nome.toLowerCase() !== 'castellani') {
        setAcessoNegado(true);
      }
    }
  }, []);

  // Carregar empresas
  useEffect(() => {
    const carregarEmpresas = async () => {
      try {
        const res = await fetch('/api/empresas');
        if (res.ok) {
          const data = await res.json();
          setEmpresas(data);
        }
      } catch (error) {
        console.error('Erro ao carregar empresas:', error);
      }
    };
    
    const carregarOs = async () => {
      try {
        const apiUrl = getApiUrl();
        const url = `${apiUrl}/api/os-autocomplete?busca=`;
        console.log('📡 Chamando endpoint:', url);
        const res = await fetch(url);
        console.log('📡 Resposta do endpoint:', res.status, res.ok);
        if (res.ok) {
          const data = await res.json();
          console.log('✅ OS carregadas - Total:', data.length, 'Dados:', JSON.stringify(data, null, 2));
          setOsLista(data);
        } else {
          const errorText = await res.text();
          console.error('⚠️ Erro no endpoint - Status:', res.status, 'Resposta:', errorText);
        }
      } catch (error) {
        console.error('❌ Erro ao carregar OS - Exceção:', error);
      }
    };
    
    const carregarOsRelatorios = async () => {
      try {
        const apiUrl = getApiUrl();
        const res = await fetch(`${apiUrl}/api/relatorios/entrada/lista`);
        if (res.ok) {
          const data = await res.json();
          setOsRelatoriosLista(data);
        }
      } catch (error) {
        console.error('[ERROR] Erro ao carregar OS de relatórios:', error);
      }
    };
    
    carregarEmpresas();
    carregarOs();
    carregarOsRelatorios();
  }, []);

  // Função para carregar detalhes da empresa (chamada via onBlur)
  const carregarDetalhesEmpresa = async (nomeEmpresa: string) => {
    if (!nomeEmpresa) return;
    try {
      const res = await fetch(`/api/empresas?nome=${encodeURIComponent(nomeEmpresa)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data) {
        setListaEmails([]);
        setListaSolicitantes([]);
        return;
      }

      setCnpj(data.cnpj || "");
      setEndereco(data.endereco || "");
      setTelefoneEmpresa(data.telefone || "");
      setCep(data.cep || "");

      const emails = Array.isArray(data.emails) ? data.emails : [];
      const solicitantes = Array.isArray(data.solicitantes) ? data.solicitantes : [];

      setListaEmails(emails);
      setListaSolicitantes(solicitantes);

      if (emails.length > 0 && !emailEmpresa) setEmailEmpresa(emails[0]);
      if (solicitantes.length > 0 && !solicitante) setSolicitante(solicitantes[0]);
    } catch (error) {
      console.error('Erro ao carregar detalhes da empresa:', error);
    }
  };

  const handleEmpresaChange = (valor: string) => {
    setEmpresa(valor);
    const filtradas = valor.length > 0
      ? empresas.filter((emp) => emp.nome.toLowerCase().includes(valor.toLowerCase()))
      : empresas;
    setEmpresasFiltradas(filtradas);
    setShowEmpresasDropdown(true);
  };

  const handleBuscaOsChange = (valor: string) => {
    setBuscaOsCodigo(valor);
    const filtradas = valor.length > 0
      ? osRelatoriosLista.filter((os) => os.os_id.toLowerCase().includes(valor.toLowerCase()))
      : osRelatoriosLista;
    setOsRelatoriosFiltradas(filtradas);
    setShowOsRelatoriosDropdown(true);
  };

  const handleSelectOsRelatorio = (osId: string) => {
    setBuscaOsCodigo(osId);
    setShowOsRelatoriosDropdown(false);
    buscarRelatorioPorOs(osId);
  };

  const handleSelectEmpresa = async (nome: string) => {
    setEmpresa(nome);
    setShowEmpresasDropdown(false);
    setEmpresasFiltradas([]);
    await carregarDetalhesEmpresa(nome);
  };

  const carregarRelatorioPorOs = async (numero: string) => {
    if (!numero) {
      alert('Informe o número da OS para buscar');
      return;
    }
    setLoadingRelatorio(true);
    try {
      const res = await fetch(`/api/relatorios/entrada?osNumero=${encodeURIComponent(numero)}`);
      if (!res.ok) throw new Error('Erro ao buscar relatório');
      const data = await res.json();
      const relatorio = Array.isArray(data) ? data[0] : data;
      if (!relatorio) {
        alert('Nenhum relatório encontrado para esta OS');
        return;
      }

      setData(relatorio.data_entrada || new Date().toISOString().slice(0, 10));
      setEmpresa(relatorio.empresa_nome || "");
      setSolicitante(relatorio.solicitante || "");
      setCnpj(relatorio.cnpj || "");
      setEmailEmpresa(relatorio.email_empresa || "");
      setEndereco(relatorio.endereco || "");
      setTelefoneEmpresa(relatorio.telefone_empresa || "");
      setCep(relatorio.cep || "");
      setTecnico(relatorio.tecnico || "");
      setTelefonoTecnico(relatorio.telefone_tecnico || "");
      setEmailTecnico(relatorio.email_tecnico || "");
      setEquipamento(relatorio.equipamento || "");
      setProblema(relatorio.observacoes || "");
      setOsNumero(relatorio.os_numero || numero);
      setOsIdState(relatorio.os_id || null);

      if (relatorio.imagens) {
        try {
          const parsed = JSON.parse(relatorio.imagens);
          setServicos(Array.isArray(parsed) ? parsed : []);
        } catch {
          setServicos([]);
        }
      } else {
        setServicos([]);
      }

      setIsDirty(false);
    } catch (e) {
      console.error('Erro ao carregar relatório por OS:', e);
      alert('Erro ao carregar relatório');
    } finally {
      setLoadingRelatorio(false);
    }
  };

  // Mesma função do campo EMPRESA - apenas renomeada para handleOsChange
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

  const handleSelectOs = async (os: any) => {
    // Preencher OS
    setOsNumero(os.numero || os.os_codigo);
    setShowOsDropdown(false);
    setOsFiltradas([]);
    
    // Preencher empresa automaticamente com o cliente do orçamento
    if (os.cliente) {
      console.log('📌 Carregando empresa do orçamento:', os.cliente);
      setEmpresa(os.cliente);
      // Carregar detalhes da empresa (emails, solicitantes, etc)
      await carregarDetalhesEmpresa(os.cliente);
    }
  };

  // Função para buscar relatório por código da OS
  const buscarRelatorioPorOs = async (codigoOs: string) => {
    if (!codigoOs.trim()) {
      alert('Informe o código da OS para buscar');
      return;
    }
    
    setCarregandoBusca(true);
    try {
      const apiUrl = getApiUrl();
      const res = await fetch(`${apiUrl}/api/relatorios/entrada?osNumero=${encodeURIComponent(codigoOs)}`);
      
      if (res.ok) {
        const data = await res.json();
        const relatorio = Array.isArray(data) ? data[0] : data;
        
        if (relatorio) {
          console.log('[OK] Relatório encontrado:', relatorio);
          // Preencher todos os campos com os dados do relatório encontrado
          setData(relatorio.data_entrada || data);
          setEmpresa(relatorio.empresa_nome || "");
          setSolicitante(relatorio.solicitante || "");
          setCnpj(relatorio.cnpj || "");
          setEmailEmpresa(relatorio.email_empresa || "");
          setEndereco(relatorio.endereco || "");
          setTelefoneEmpresa(relatorio.telefone_empresa || "");
          setCep(relatorio.cep || "");
          setTecnico(relatorio.tecnico || "");
          setTelefonoTecnico(relatorio.telefone_tecnico || "");
          setEmailTecnico(relatorio.email_tecnico || "");
          setEquipamento(relatorio.equipamento || "");
          setProblema(relatorio.observacoes || "");
          setOsNumero(relatorio.os_numero || codigoOs);
          
          if (relatorio.servicos_json) {
            try {
              // Priorizar servicos_json (estrutura completa)
              const parsed = JSON.parse(relatorio.servicos_json);
              const apiUrl = getApiUrl();
              
              console.log('[DEBUG] servicos_json parseado:', parsed);
              
              const servicosReconstruidos = Array.isArray(parsed) ? parsed.map(s => ({
                ...s,
                fotos: Array.isArray(s.fotos) ? s.fotos.map((foto, idx) => {
                  const fotoReconstruida = {
                    // Reconstruir objeto foto com URL completa do backend
                    url: foto.url ? `${apiUrl}${foto.url}` : null,
                    original: foto.url ? `${apiUrl}${foto.url}` : null,
                    annotated: foto.temAnnotacao ? `${apiUrl}${foto.url}` : null
                  };
                  console.log(`[DEBUG] Foto ${idx}:`, fotoReconstruida);
                  return fotoReconstruida;
                }) : []
              })) : [];
              
              console.log('[DEBUG] servicosReconstruidos:', servicosReconstruidos);
              setServicos(servicosReconstruidos);
            } catch {
              // Fallback para imagens_json (estrutura antiga)
              if (relatorio.imagens_json) {
                try {
                  const parsed = JSON.parse(relatorio.imagens_json);
                  const servicosReconstruidos = Array.isArray(parsed) ? parsed.map(s => ({
                    ...s,
                    fotos: Array.isArray(s.fotos) ? s.fotos : []
                  })) : [];
                  setServicos(servicosReconstruidos);
                } catch {
                  setServicos([]);
                }
              } else {
                setServicos([]);
              }
            }
          } else if (relatorio.imagens_json) {
            try {
              // Fallback para imagens_json (estrutura antiga)
              const parsed = JSON.parse(relatorio.imagens_json);
              const servicosReconstruidos = Array.isArray(parsed) ? parsed.map(s => ({
                ...s,
                fotos: Array.isArray(s.fotos) ? s.fotos : []
              })) : [];
              setServicos(servicosReconstruidos);
            } catch {
              setServicos([]);
            }
          } else {
            setServicos([]);
          }
          
          setRelatorioBuscado(relatorio);
          setIsDirty(false);
          alert('[OK] Relatório carregado com sucesso!');
        } else {
          alert('[WARN] Nenhum relatório encontrado para a OS ' + codigoOs);
          setRelatorioBuscado(null);
        }
      } else {
        alert('[WARN] Erro ao buscar relatório');
        setRelatorioBuscado(null);
      }
    } catch (error) {
      console.error('[ERROR] Erro ao buscar relatório:', error);
      alert('[ERROR] Erro ao buscar relatório');
      setRelatorioBuscado(null);
    } finally {
      setCarregandoBusca(false);
    }
  };

  const handleSalvar = async () => {
    if (!empresa) {
      alert('Selecione a empresa antes de salvar');
      return;
    }
    if (!osNumero) {
      alert('Informe o número da OS antes de salvar');
      return;
    }

    setSending(true);
    try {
      let empresaId = empresas.find((e) => e.nome === empresa)?.id || null;

      const listaSolicitantesAtualizada = Array.from(
        new Set([...(listaSolicitantes || []), ...(solicitante ? [solicitante] : [])])
      );
      const listaEmailsAtualizada = Array.from(
        new Set([...(listaEmails || []), ...(emailEmpresa ? [emailEmpresa] : [])])
      );

      const apiUrl = getApiUrl();
      
      // Salvar/atualizar dados da empresa e listas
      const empresaRes = await fetch(`${apiUrl}/api/empresas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: empresa,
          telefone: telefonEmpresa,
          email: emailEmpresa,
          endereco,
          cnpj,
          cep,
          solicitante,
          solicitantes: listaSolicitantesAtualizada,
          emails: listaEmailsAtualizada,
        }),
      });

      if (empresaRes.ok) {
        const empresaData = await empresaRes.json();
        if (empresaData?.id) {
          empresaId = empresaData.id;
        }
        setListaSolicitantes(listaSolicitantesAtualizada);
        setListaEmails(listaEmailsAtualizada);
      }

      const payload = {
        osId: osNumero || null,
        dataEntrada: data || null,
        empresaId: empresaId || null,
        empresaNome: empresa || null,
        solicitante: solicitante || null,
        cnpj: cnpj || null,
        emailEmpresa: emailEmpresa || null,
        endereco: endereco || null,
        telefoneEmpresa: telefonEmpresa || null,
        cep: cep || null,
        tecnico: tecnico || null,
        telefoneTecnico: telefonoTecnico || null,
        emailTecnico: emailTecnico || null,
        clienteTelefone: telefonEmpresa || null,
        equipamento: equipamento || null,
        fabricante: null,
        modelo: null,
        numeroSerie: null,
        observacoes: problema || null,
        imagens: JSON.stringify(servicos || []),
      };

      console.log('[DATA] Payload final antes de enviar:');
      console.log(JSON.stringify(payload, (key, value) => {
        if (value === undefined) return '❌ UNDEFINED';
        if (value === null) return 'NULL';
        return value;
      }, 2));

      // Garantir que nenhum undefined saia do payload
      const payloadFinal = JSON.parse(JSON.stringify(payload, (key, value) => {
        // Substituir undefined por null na serialização
        return value === undefined ? null : value;
      }));

      console.log('[OK] Payload final após JSON.parse/stringify:');
      console.log(JSON.stringify(payloadFinal, null, 2));

      const res = await fetch(`${apiUrl}/api/relatorios/entrada`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadFinal),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Erro ao salvar');
      }

      console.log('[OK] Salvando relatório de entrada:', payload);
      alert('[OK] Relatório de Entrada salvo com sucesso!');
      setIsDirty(false);
      // Recarregar empresas para refletir novos dados
      const empresasAtualizadas = await fetch(`${apiUrl}/api/empresas`);
      if (empresasAtualizadas.ok) {
        const dataEmpresas = await empresasAtualizadas.json();
        setEmpresas(dataEmpresas);
      }
    } catch (e) {
      console.error('[ERROR] Erro ao salvar relatório:', e);
      alert('[ERROR] Erro ao salvar relatório');
    } finally {
      setSending(false);
    }
  };

  const handleExportarPDF = async () => {
    setSending(true);
    try {
      const apiUrl = getApiUrl();
      const payload = {
        empresa,
        data,
        tecnico,
        servicos,
      };
      const res = await fetch(`${apiUrl}/api/relatorios-entrada/exportar-fotos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Falha ao exportar PDF');
      }
      alert('[OK] PDF gerado em C:\\Users\\ENGENHARIA\\Documents\\SISTEMA\\RelatórioDeFotos');
    } catch (e) {
      console.error('[ERROR] Erro ao exportar PDF:', e);
      alert('[ERROR] Erro ao exportar PDF');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relatorios-page relatorio-cilindro" style={{ background: '#000', color: '#fff' }}>
      {acessoNegado ? (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center', 
          minHeight: '100vh',
          padding: '20px',
          textAlign: 'center'
        }}>
          <div style={{ 
            background: '#1a1a1a', 
            border: `3px solid ${yellow}`, 
            borderRadius: 12, 
            padding: '40px',
            maxWidth: '500px'
          }}>
            <h1 style={{ color: yellow, marginBottom: '20px' }}>🔒 Acesso Restrito</h1>
            <p style={{ fontSize: '18px', marginBottom: '10px' }}>
              Esta página está disponível apenas para <strong style={{ color: yellow }}>Castellani</strong>.
            </p>
            <p style={{ color: '#999', marginBottom: '30px' }}>
              Usuário atual: <strong>{usuarioLogado || 'Não identificado'}</strong>
            </p>
            <button
              onClick={() => router.push('/')}
              style={{
                background: yellow,
                color: black,
                border: 'none',
                borderRadius: 8,
                padding: '12px 24px',
                fontSize: '16px',
                fontWeight: 900,
                cursor: 'pointer'
              }}
            >
              ← Voltar para Home
            </button>
          </div>
        </div>
      ) : (
        <>
        {/* ===== SEÇÃO DE BUSCA DE RELATÓRIO ===== */}
        <section style={{ 
          background: '#1a1a1a', 
          border: `2px solid ${yellow}`, 
          borderRadius: 12, 
          padding: '16px',
          marginTop: '20px',
          marginLeft: '15px',
          marginRight: '15px'
        }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 700, color: yellow }}>
                🔍 Buscar Relatório por Código da OS
              </label>
              <input
                type="text"
                value={buscaOsCodigo}
                onChange={(e) => handleBuscaOsChange(e.target.value)}
                onFocus={() => {
                  const filtradas = buscaOsCodigo.length > 0
                    ? osRelatoriosLista.filter((os) => os.os_id.toLowerCase().includes(buscaOsCodigo.toLowerCase()))
                    : osRelatoriosLista;
                  setOsRelatoriosFiltradas(filtradas);
                  setShowOsRelatoriosDropdown(true);
                }}
                onBlur={() => setTimeout(() => setShowOsRelatoriosDropdown(false), 200)}
                onKeyPress={(e) => e.key === 'Enter' && buscarRelatorioPorOs(buscaOsCodigo)}
                placeholder="Ex: 74/75/76 ou OS 74/75/76 - Cilindro..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  background: '#111',
                  border: showOsRelatoriosDropdown && osRelatoriosFiltradas.length > 0 ? `2px solid ${yellow}` : `1px solid ${yellow}`,
                  borderRadius: 6,
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 600
                }}
              />
              
              {showOsRelatoriosDropdown && osRelatoriosFiltradas.length > 0 && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  right: 0,
                  background: '#1f2937',
                  border: `2px solid ${yellow}`,
                  borderRadius: 8,
                  maxHeight: 280,
                  overflowY: 'auto',
                  zIndex: 100,
                  boxShadow: '0 8px 16px rgba(0,0,0,0.3)'
                }}>
                  {osRelatoriosFiltradas.map((os, index) => (
                    <div
                      key={os.id}
                      onClick={() => handleSelectOsRelatorio(os.os_id)}
                      style={{
                        padding: '12px 14px',
                        cursor: 'pointer',
                        borderBottom: index !== osRelatoriosFiltradas.length - 1 ? '1px solid #374151' : 'none',
                        color: '#fff',
                        fontSize: '13px',
                        fontWeight: 600,
                        transition: 'all 0.15s',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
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
                      <div style={{ fontWeight: 700 }}>📋 {os.os_id}</div>
                      <div style={{ fontSize: '11px', opacity: 0.8 }}>🏢 {os.empresa_nome}</div>
                    </div>
                  ))}
                </div>
              )}
              
              {showOsRelatoriosDropdown && osRelatoriosFiltradas.length === 0 && buscaOsCodigo.length > 0 && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  right: 0,
                  background: '#1f2937',
                  border: `2px solid ${yellow}`,
                  borderRadius: 8,
                  padding: '12px',
                  fontSize: '12px',
                  color: '#9ca3af',
                  zIndex: 100
                }}>
                  Nenhum relatório encontrado
                </div>
              )}
            </div>
            <button
              onClick={() => buscarRelatorioPorOs(buscaOsCodigo)}
              disabled={carregandoBusca}
              style={{
                background: yellow,
                color: black,
                border: 'none',
                borderRadius: 6,
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: carregandoBusca ? 'not-allowed' : 'pointer',
                opacity: carregandoBusca ? 0.6 : 1
              }}
            >
              {carregandoBusca ? '⏳ Buscando...' : '🔍 Buscar'}
            </button>
            {relatorioBuscado && (
              <div style={{ color: '#10b981', fontSize: '13px', fontWeight: 600 }}>
                ✅ Relatório carregado
              </div>
            )}
          </div>
        </section>

        <main className="a4-infinite" style={{ marginTop: '20px' }} onChangeCapture={markDirty}>
        <section className="a4-header os-info-card">
          <div className="os-info-title">Relatório de Entrada - Avaliação de Equipamento</div>

          {/* ===== SEÇÃO 1: INFORMAÇÕES DA EMPRESA SOLICITANTE ===== */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: '12px', fontSize: '14px' }}>
              🏢 INFORMAÇÕES DA EMPRESA SOLICITANTE
            </div>
            <div className="os-info-grid">
              <label className="os-field">
                <span>EMPRESA</span>
                <div style={{ position: 'relative' }}>
                  <input
                    value={empresa}
                    onChange={(e) => handleEmpresaChange(e.target.value)}
                    onFocus={() => {
                      const filtradas = empresa.length > 0
                        ? empresas.filter((emp) => emp.nome.toLowerCase().includes(empresa.toLowerCase()))
                        : empresas;
                      setEmpresasFiltradas(filtradas);
                      setShowEmpresasDropdown(true);
                    }}
                    onBlur={() => setTimeout(() => setShowEmpresasDropdown(false), 200)}
                    placeholder="Digite o nome da empresa"
                    style={{
                      background:'#111',
                      border: showEmpresasDropdown && empresasFiltradas.length > 0 ? `2px solid ${yellow}` : `1px solid ${yellow}`,
                      color:'#fff',
                      borderRadius:6,
                      padding:'8px 10px',
                      width: '100%'
                    }}
                  />

                  {showEmpresasDropdown && empresasFiltradas.length > 0 && (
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
                      {empresasFiltradas.map((em, index) => (
                        <div
                          key={em.id}
                          onClick={() => handleSelectEmpresa(em.nome)}
                          style={{
                            padding: '10px 12px',
                            cursor: 'pointer',
                            borderBottom: index !== empresasFiltradas.length - 1 ? '1px solid #374151' : 'none',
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
                          ✓ {em.nome}
                        </div>
                      ))}
                    </div>
                  )}

                  {showEmpresasDropdown && empresasFiltradas.length === 0 && empresa.length > 0 && (
                    <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '6px' }}>
                      Nenhuma empresa encontrada. Você pode cadastrar digitando.
                    </div>
                  )}
                </div>
              </label>
              <label className="os-field">
                <span>SOLICITANTE</span>
                <input
                  value={tempSolicitante}
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempSolicitante(value);
                    debouncedUpdate('solicitante', setSolicitante, value);
                  }}
                  list="lista-solicitantes"
                  placeholder="Selecione ou digite..."
                />
                <datalist id="lista-solicitantes">
                  {listaSolicitantes.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </label>
              <label className="os-field">
                <span>CNPJ</span>
                <input 
                  value={tempCnpj} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempCnpj(value);
                    debouncedUpdate('cnpj', setCnpj, value);
                  }}
                  placeholder="XX.XXX.XXX/XXXX-XX" 
                />
              </label>
              <label className="os-field">
                <span>EMAIL</span>
                <input
                  value={tempEmailEmpresa}
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempEmailEmpresa(value);
                    debouncedUpdate('emailEmpresa', setEmailEmpresa, value);
                  }}
                  type="email"
                  list="lista-emails"
                  placeholder="Selecione ou digite..."
                />
                <datalist id="lista-emails">
                  {listaEmails.map((e) => (
                    <option key={e} value={e} />
                  ))}
                </datalist>
              </label>
              <label className="os-field">
                <span>ENDEREÇO</span>
                <input 
                  value={tempEndereco} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempEndereco(value);
                    debouncedUpdate('endereco', setEndereco, value);
                  }}
                />
              </label>
              <label className="os-field">
                <span>TELEFONE</span>
                <input 
                  value={tempTelefonEmpresa} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempTelefonEmpresa(value);
                    debouncedUpdate('telefonEmpresa', setTelefoneEmpresa, value);
                  }}
                  placeholder="(XX) XXXXX-XXXX" 
                />
              </label>
              <label className="os-field">
                <span>CEP</span>
                <input 
                  value={tempCep} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempCep(value);
                    debouncedUpdate('cep', setCep, value);
                  }}
                  placeholder="XXXXX-XXX" 
                />
              </label>
            </div>
          </div>

          {/* Linha separadora amarela */}
          <div style={{ borderBottom: `3px solid ${yellow}`, margin: '20px 0' }}></div>

          {/* ===== SEÇÃO 2: INFORMAÇÕES DO TÉCNICO ===== */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: '12px', fontSize: '14px' }}>
              👤 TÉCNICO AMPARO SERVICE
            </div>
            <div className="os-info-grid">
              <label className="os-field">
                <span>TÉCNICO RESPONSÁVEL</span>
                <input 
                  value={tempTecnico} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempTecnico(value);
                    debouncedUpdate('tecnico', setTecnico, value);
                  }}
                />
              </label>
              <label className="os-field">
                <span>DATA DA AVALIAÇÃO</span>
                <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
              </label>
              <label className="os-field">
                <span>TELEFONE</span>
                <input 
                  value={tempTelefonoTecnico} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempTelefonoTecnico(value);
                    debouncedUpdate('telefonoTecnico', setTelefonoTecnico, value);
                  }}
                  placeholder="(XX) XXXXX-XXXX" 
                />
              </label>
              <label className="os-field">
                <span>EMAIL</span>
                <input 
                  value={tempEmailTecnico} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempEmailTecnico(value);
                    debouncedUpdate('emailTecnico', setEmailTecnico, value);
                  }}
                  type="email" 
                />
              </label>
            </div>
          </div>

          {/* Linha separadora amarela */}
          <div style={{ borderBottom: `3px solid ${yellow}`, margin: '20px 0' }}></div>

          {/* ===== SEÇÃO 3: INFORMAÇÕES DO EQUIPAMENTO ===== */}
          <div>
            <div style={{ color: yellow, fontWeight: 900, marginBottom: '12px', fontSize: '14px' }}>
              ⚙️ EQUIPAMENTO A AVALIAR
            </div>
            <div className="os-info-grid">
              <label className="os-field">
                <span>EQUIPAMENTO</span>
                <input 
                  value={tempEquipamento} 
                  onChange={(e) => {
                    const value = e.target.value;
                    setTempEquipamento(value);
                    debouncedUpdate('equipamento', setEquipamento, value);
                  }}
                />
              </label>
              <label className="os-field">
                <span>MÁQUINA</span>
                <input value={maquina} onChange={(e) => setMaquina(e.target.value)} />
              </label>
              <label className="os-field">
                <span>OS *</span>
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
            </div>
          </div>
        </section>

        {/* Seção de Upload e Edição de Imagens */}
        <section style={{ background: '#000', border: `3px solid ${yellow}`, borderRadius: 12, padding: 12, marginTop: 16 }}>
          <div style={{ color: yellow, fontWeight: 900, marginBottom: 12, fontSize: 16 }}>📸 Fotos e Apontamentos por Serviço</div>
          
          <GerenciadorServicos
            servicosProp={servicos}
            onServicosSave={setServicos}
            yellow={yellow}
            black={black}
            onEditarFoto={(servicoId, fotoId) => {
              setEditandoFoto({ servicoId, fotoId });
            }}
          />
        </section>

        <section className="a4-body">
          <div className="paper-space" style={{ padding: '20px', textAlign: 'center', color: yellow }}>
            {/* Conteúdo do relatório de entrada será adicionado aqui */}
            <h2>Relatório de Entrada em Construção</h2>
            <p>As seções específicas do relatório de entrada serão adicionadas a seguir.</p>
          </div>
        </section>

        <footer className="a4-footer">
          <div className="footer-actions">
            <button className="btn-action" style={{ background: black, color: yellow, border: `2px solid ${yellow}` }} type="button" onClick={handleSalvar} disabled={sending}>
              {sending ? 'Salvando...' : 'Salvar'}
            </button>
            <button className="btn-action" style={{ background: yellow, color: black, border: `2px solid ${yellow}` }} type="button" onClick={handleExportarPDF} disabled={sending}>
              {sending ? 'Gerando PDF...' : 'Exportar PDF (Relatório de Fotos)'}
            </button>
          </div>
        </footer>
      </main>
      </>
      )}

      {/* Editor de Imagem Modal */}
      {editandoFoto && (
        <ImageEditor
          imageUrl={
            (() => {
              const foto = servicos
                .find(s => s.id === editandoFoto.servicoId)
                ?.fotos.find(f => f.id === editandoFoto.fotoId);
              // Usar a imagem anotada se existir, senão usar a original
              const url = foto?.annotated || foto?.url || '';
              console.log('ImageEditor recebendo imageUrl:', url ? url.substring(0, 50) + '...' : 'VAZIO', 'annotated:', foto?.annotated ? 'SIM' : 'NÃO');
              return url;
            })()
          }
          onSave={(annotatedUrl) => {
            console.log('✅ Salvando anotações da imagem');
            setServicos(prev => {
              const novosServicos = prev.map(s =>
                s.id === editandoFoto.servicoId
                  ? {
                      ...s,
                      fotos: s.fotos.map(f =>
                        f.id === editandoFoto.fotoId
                          ? { ...f, annotated: annotatedUrl }
                          : f
                      )
                    }
                  : s
              );
              console.log('Servicos atualizados:', novosServicos);
              return novosServicos;
            });
            setEditandoFoto(null);
          }}
          onClose={() => setEditandoFoto(null)}
          yellow={yellow}
          black={black}
        />
      )}
    </div>
  );
}
