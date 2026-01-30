"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

type Orcamento = {
  id: number;
  numero: string;
  cliente: string;
  descricao: string;
  valor: number;
  percentual?: number;
  status: "entrada_orcamento" | "relatorio_tecnico" | "cotacao" | "enviado" | "recusado" | "finalizado";
  data_criacao: string;
  data_atualizacao?: string;
  data_enviar?: string;
  data_fechamento?: string;
  os_codigo?: string;
  os_nome?: string;
};

type ResumoMes = {
  mes: string;
  orcamentos_recebidos: number;
  orcamentos_enviados: number;
  orcamentos_fechado: number;
};

const STATUS_CONFIG = {
  entrada_orcamento: { bg: "#1f2937", text: "#fbbf24", borderColor: "#fbbf24", label: "Entrada de Orçamento", order: 1 },
  relatorio_tecnico: { bg: "#1f2937", text: "#3b82f6", borderColor: "#3b82f6", label: "Relatório Técnico", order: 2 },
  cotacao: { bg: "#1f2937", text: "#10b981", borderColor: "#10b981", label: "Cotação", order: 3 },
  enviado: { bg: "#1f2937", text: "#8b5cf6", borderColor: "#8b5cf6", label: "Enviado", order: 4 },
  recusado: { bg: "#1f2937", text: "#ef4444", borderColor: "#ef4444", label: "Recusado", order: 5 },
  finalizado: { bg: "#1f2937", text: "#06b6d4", borderColor: "#06b6d4", label: "Finalizado", order: 6 },
};

// Helper para retornar label estendido no Kanban
const getColumnLabel = (status: string): string => {
  if (status === "cotacao") return "Cotação/Negociação";
  return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG].label;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export default function OrcamentosPage() {
  const router = useRouter();
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
  const [resumoMeses, setResumoMeses] = useState<ResumoMes[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");
  const [selectedOrc, setSelectedOrc] = useState<Orcamento | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingOrc, setEditingOrc] = useState<Orcamento | null>(null);
  const [expandedRecusado, setExpandedRecusado] = useState(false);
  const [expandedFinalizado, setExpandedFinalizado] = useState(false);
  const [expandedGrafico, setExpandedGrafico] = useState(false);
  const [empresas, setEmpresas] = useState<Array<{ id: number; nome: string }>>([]);
  const [empresasFiltradas, setEmpresasFiltradas] = useState<Array<{ id: number; nome: string }>>([]);
  const [showEmpresasDropdown, setShowEmpresasDropdown] = useState(false);
  const [comentarios, setComentarios] = useState<Array<{ id: number; usuario_nome: string; comentario: string; data_criacao: string }>>([]);
  const [novoComentario, setNovoComentario] = useState("");
  const [loadingComentarios, setLoadingComentarios] = useState(false);
  const [usuarioNome, setUsuarioNome] = useState("");
    const [logs, setLogs] = useState<Array<{ id: number; status_anterior: string; status_novo: string; usuario_nome: string; observacao: string; data_criacao: string }>>([]);
    const [showLogsModal, setShowLogsModal] = useState(false);
    const [loadingLogs, setLoadingLogs] = useState(false);
    const [logsError, setLogsError] = useState("");
    const [orcamentoLogsId, setOrcamentoLogsId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    numero: "",
    cliente: "",
    descricao: "",
    valor: "",
    percentual: "",
    status: "entrada_orcamento" as Orcamento["status"],
    data_enviar: "",
    data_fechamento: "",
    os_codigo: "",
    os_nome: "",
  });

  useEffect(() => {
    console.log('🚀 Componente montado - Iniciando carregamentos...');
    const nome = localStorage.getItem("chatNome") || localStorage.getItem("usuario_nome") || "";
    setUsuarioNome(nome);
    loadOrcamentos();
    loadResumoMeses();
    loadEmpresas();
  }, []);

  // Auto-gerar nome do orçamento a partir de os_codigo e os_nome
  useEffect(() => {
    if (formData.os_codigo && formData.os_nome) {
      const nomeGerado = `OS ${formData.os_codigo} - ${formData.os_nome}`;
      setFormData(prev => ({ ...prev, numero: nomeGerado }));
    } else if (formData.os_codigo) {
      setFormData(prev => ({ ...prev, numero: `OS ${formData.os_codigo}` }));
    } else if (formData.os_nome) {
      setFormData(prev => ({ ...prev, numero: formData.os_nome }));
    } else {
      setFormData(prev => ({ ...prev, numero: "" }));
    }
  }, [formData.os_codigo, formData.os_nome]);

  const getUsuarioNome = () => {
    if (typeof window === 'undefined') return "";
    return localStorage.getItem("chatNome") || localStorage.getItem("usuario_nome") || "";
  };

  const isCastellani = (getUsuarioNome() || usuarioNome).toLowerCase() === "castellani";

  const loadEmpresas = async () => {
    try {
      console.log('📥 Carregando empresas...');
      // Usar o endpoint da própria aplicação Next.js
      const res = await fetch('/api/empresas');
      console.log('📦 Response status:', res.status);
      if (res.ok) {
        const data = await res.json();
        console.log('✅ Empresas carregadas:', data);
        setEmpresas(data);
      } else {
        console.error('❌ Erro na resposta:', res.statusText);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar empresas:', error);
    }
  };

  const handleClienteChange = (valor: string) => {
    setFormData({ ...formData, cliente: valor });
    
    // Sempre mostrar dropdown se houver valor ou ao focar vazio
    if (valor.length >= 0) {
      const filtrados = valor.length > 0 
        ? empresas.filter(emp => 
            emp.nome.toLowerCase().includes(valor.toLowerCase())
          )
        : empresas; // Mostrar todas se vazio
      setEmpresasFiltradas(filtrados);
      setShowEmpresasDropdown(true);
    }
  };

  const handleSelectEmpresa = (nome: string) => {
    setFormData({ ...formData, cliente: nome });
    setShowEmpresasDropdown(false);
    setEmpresasFiltradas([]);
  };

  const loadOrcamentos = async () => {
    try {
      setLoading(true);
      setErro("");
      const res = await fetch(`${API_BASE}/api/orcamentos`);
      
      if (res.ok) {
        const data = await res.json();
        console.log('📋 Orçamentos carregados:', data);
        console.log('📊 Status dos orçamentos:', data?.map((o: any) => ({ id: o.id, numero: o.numero, status: o.status })));
        setOrcamentos(data || []);
      } else {
        const errorText = await res.text();
        setErro(`Erro ${res.status}: ${errorText}`);
      }
    } catch (error) {
      setErro(`Erro de conexão: ${error instanceof Error ? error.message : "Desconhecido"}`);
    } finally {
      setLoading(false);
    }
  };

  const loadResumoMeses = async () => {
    try {
      console.log('🔄 Iniciando carregamento do resumo de meses...');
      const url = `${API_BASE}/api/orcamentos-resumo`;
      console.log('🔄 URL:', url);
      const res = await fetch(url);
      console.log('🔄 Status da resposta:', res.status);
      if (res.ok) {
        const data = await res.json();
        console.log('📊 Dados do resumo recebidos:', data);
        console.log('📊 Total de meses:', data?.length);
        setResumoMeses(data || []);
      } else {
        console.error('❌ Erro na resposta:', res.status, res.statusText);
      }
    } catch (error) {
      console.error("❌ Erro ao carregar resumo:", error);
    }
  };

  const formatarData = (data: string) => {
    try {
      return new Date(data).toLocaleDateString("pt-BR");
    } catch {
      return data;
    }
  };

  const formatarValor = (valor: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);
  };

  // Carregar comentários de um orçamento
  const loadComentarios = async (orcamentoId: number) => {
    try {
      setLoadingComentarios(true);
      const res = await fetch(`${API_BASE}/api/orcamentos/${orcamentoId}/comentarios`);
      if (res.ok) {
        const data = await res.json();
        setComentarios(data);
      }
    } catch (error) {
      console.error("Erro ao carregar comentários:", error);
    } finally {
      setLoadingComentarios(false);
    }
  };

  // Adicionar novo comentário
  const handleAdicionarComentario = async (orcamentoId: number) => {
    if (!novoComentario.trim()) return;
    
    try {
      // Pegar nome do usuário do localStorage
      const usuarioNome = getUsuarioNome() || "Usuário Desconhecido";
      
      const res = await fetch(`${API_BASE}/api/orcamentos/${orcamentoId}/comentarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario_nome: usuarioNome,
          comentario: novoComentario
        })
      });

      if (res.ok) {
        setNovoComentario("");
        await loadComentarios(orcamentoId);
      }
    } catch (error) {
      console.error("Erro ao adicionar comentário:", error);
    }
  };

  // Quando seleciona um orçamento, carrega os comentários
  const handleSelectOrc = (orc: Orcamento) => {
    setSelectedOrc(orc);
    loadComentarios(orc.id);
  };

  // Carregar logs de um orçamento
  const loadLogs = async (orcamentoId: number) => {
    try {
      setLoadingLogs(true);
      setLogsError("");
      const res = await fetch(`${API_BASE}/api/orcamentos/${orcamentoId}/logs`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      } else {
        setLogsError(`Erro ao carregar logs (${res.status})`);
      }
    } catch (error) {
      console.error("Erro ao carregar logs:", error);
      setLogsError("Erro ao carregar logs");
    } finally {
      setLoadingLogs(false);
    }
  };

  // Abrir modal de logs
  const handleOpenLogs = (orcamentoId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setOrcamentoLogsId(orcamentoId);
    setShowLogsModal(true);
    loadLogs(orcamentoId);
  };

  const handleChangeStatusInline = async (orcamentoId: number, newStatus: Orcamento["status"]) => {
    try {
      const usuarioNomeAtual = getUsuarioNome() || "Usuário Desconhecido";
      const res = await fetch(`${API_BASE}/api/orcamentos/${orcamentoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, usuario_nome: usuarioNomeAtual })
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedOrc((prev) => prev ? { ...prev, status: updated.status } : prev);
        loadOrcamentos();
        if (showLogsModal) {
          loadLogs(orcamentoId);
        }
      } else {
        alert("Erro ao atualizar status");
      }
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
    }
  };

  // Agrupar por status
  const orcamentosPorStatus = Object.keys(STATUS_CONFIG).reduce((acc, status) => {
    acc[status] = orcamentos
      .filter((orc) => orc.status === status)
      .filter((orc) =>
        orc.numero.toLowerCase().includes(busca.toLowerCase()) ||
        orc.cliente.toLowerCase().includes(busca.toLowerCase()) ||
        orc.descricao.toLowerCase().includes(busca.toLowerCase())
      );
    return acc;
  }, {} as Record<string, Orcamento[]>);

  const handleExcluir = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este orçamento?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/orcamentos/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSelectedOrc(null);
        loadOrcamentos();
      } else {
        alert("Erro ao excluir orçamento");
      }
    } catch (error) {
      console.error("Erro ao excluir:", error);
    }
  };

  const handleFinalizar = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Deseja marcar este orçamento como finalizado?")) return;

    const usuarioNome = getUsuarioNome() || "Usuário Desconhecido";

    try {
      const res = await fetch(`${API_BASE}/api/orcamentos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "finalizado", usuario_nome: usuarioNome })
      });
      if (res.ok) {
        loadOrcamentos();
      } else {
        alert("Erro ao finalizar orçamento");
      }
    } catch (error) {
      console.error("Erro ao finalizar:", error);
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar se os campos de OS estão preenchidos
    if (!formData.os_codigo || !formData.os_nome) {
      alert('Por favor, preencha o Código e Nome da OS para gerar o nome do orçamento');
      return;
    }
    
    try {
      const numeroFinal = formData.numero;
      const usuarioNome = getUsuarioNome() || "Usuário Desconhecido";
      
      const payload = {
        numero: numeroFinal,
        cliente: formData.cliente,
        descricao: formData.descricao,
        valor: converterValorParaNumero(formData.valor),
        percentual: parseFloat(formData.percentual) || 0,
        status: formData.status,
        usuario_nome: usuarioNome,
        os_codigo: formData.os_codigo || null,
        os_nome: formData.os_nome || null,
      };

      console.log('📤 Enviando orçamento com dados:', payload);

      const url = editingOrc 
        ? `${API_BASE}/api/orcamentos/${editingOrc.id}`
        : `${API_BASE}/api/orcamentos`;
      
      const method = editingOrc ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        console.log('✅ Orçamento salvo com sucesso!');
        setShowFormModal(false);
        loadOrcamentos();
        setFormData({
          numero: "",
          cliente: "",
          descricao: "",
          valor: "",
          percentual: "",
          status: "entrada_orcamento",
          data_enviar: "",
          data_fechamento: "",
          os_codigo: "",
          os_nome: "",
        });
      } else {
        const error = await res.json();
        alert(error.error || "Erro ao salvar orçamento");
      }
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Erro ao salvar orçamento");
    }
  };

  const handleEditClick = (orc: Orcamento) => {
    setEditingOrc(orc);
    setFormData({
      numero: orc.numero,
      cliente: orc.cliente,
      descricao: orc.descricao,
      valor: orc.valor.toString(),
      percentual: (orc.percentual || 0).toString(),
      status: orc.status,
      data_enviar: orc.data_enviar?.split('T')[0] || "",
      data_fechamento: orc.data_fechamento?.split('T')[0] || "",
      os_codigo: orc.os_codigo || "",
      os_nome: orc.os_nome || "",
    });
    setShowFormModal(true);
    setSelectedOrc(null);
  };

  const formatarDataCurta = (data: string | undefined) => {
    if (!data) return "N/A";
    try {
      const date = new Date(data);
      return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    } catch {
      return "N/A";
    }
  };

  const isDataVencida = (data: string | undefined) => {
    if (!data) return false;
    try {
      const date = new Date(data);
      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);
      return date < hoje;
    } catch {
      return false;
    }
  };

  // Converter valor de texto (formato BR: 1.234,56) para número
  const converterValorParaNumero = (valorTexto: string): number => {
    if (!valorTexto) return 0;
    // Remove espaços
    let valor = valorTexto.trim();
    // Substitui ponto (mil) por nada
    valor = valor.replace(/\./g, '');
    // Substitui vírgula (decimal) por ponto
    valor = valor.replace(',', '.');
    const numero = parseFloat(valor);
    return isNaN(numero) ? 0 : numero;
  };

  const renderCard = (orc: Orcamento) => {
    const statusConfig = STATUS_CONFIG[orc.status];
    
    // Verificar se data passou (em TODOS os status, não apenas rascunho/enviado)
    const dataVencida = isDataVencida(orc.data_enviar);
    
    // Cor da borda: vermelha se data vencida, senão usa cor do status
    const corBorda = dataVencida ? "#ff6b6b" : statusConfig.borderColor;
    
    return (
      <div
        key={orc.id}
        onClick={() => handleSelectOrc(orc)}
        style={{
          background: "#000000",
          border: `2px solid ${corBorda}`,
          borderRadius: "8px",
          padding: "12px",
          cursor: "pointer",
          transition: "all 0.2s",
          minHeight: "90px",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          overflow: "hidden",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 12px ${statusConfig.borderColor}40`;
          (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.boxShadow = "none";
          (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        }}
      >
        {/* Header com OS e Data */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
          <div style={{ flex: 1 }}>
            {/* Código da OS */}
            {orc.os_codigo && (
              <div style={{ fontSize: "12px", fontWeight: 700, color: statusConfig.text }}>
                🔹 {orc.os_codigo}
              </div>
            )}
            {/* Nome da OS */}
            {orc.os_nome && (
              <div style={{ fontSize: "11px", fontWeight: 600, color: statusConfig.text, marginTop: "2px" }}>
                {orc.os_nome}
              </div>
            )}
            {/* Fallback se não tiver OS */}
            {!orc.os_codigo && !orc.os_nome && (
              <div style={{ fontSize: "13px", fontWeight: 700, color: statusConfig.text }}>
                {orc.numero || `Orçamento #${orc.id}`}
              </div>
            )}
          </div>
          
          {/* Data no canto superior direito - mostrar em TODOS os status */}
          {orc.data_enviar && (
            <div style={{ fontSize: "10px", color: dataVencida ? "#ff6b6b" : "#3b82f6", fontWeight: 700, whiteSpace: "nowrap" }}>
              📅 {formatarDataCurta(orc.data_enviar)}
            </div>
          )}
        </div>
        
        {/* Nome do Cliente */}
        <div style={{ fontSize: "12px", color: "#ffffff", fontWeight: 700 }}>
          {orc.cliente}
        </div>
        
        {/* Nome da Fábrica/Descrição */}
        <div style={{ fontSize: "11px", color: "#cccccc", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {orc.descricao}
        </div>

        {/* Botão Finalizar para status Cotação */}
        {orc.status === "cotacao" && (
          <button
            onClick={(e) => handleFinalizar(orc.id, e)}
            style={{
              marginTop: "8px",
              padding: "6px 12px",
              background: "#10b981",
              color: "#000000",
              border: "none",
              borderRadius: "4px",
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.2s",
              alignSelf: "flex-start",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#059669";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#10b981";
            }}
          >
            ✓ Finalizar
          </button>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        padding: "20px 40px",
        background: "#000000",
        minHeight: "100vh",
        fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
        maxWidth: "1800px",
        margin: "0 auto",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 700, color: "#ffffff" }}>
            � Orçamentos - Kanban
          </h1>
          <button
            onClick={() => {
              setEditingOrc(null);
              const novoFormData = {
                numero: "",
                cliente: "",
                descricao: "",
                valor: "",
                percentual: "",
                status: "entrada_orcamento" as Orcamento["status"],
                data_enviar: "",
                data_fechamento: "",
                os_codigo: "",
                os_nome: "",
              };
              console.log('🆕 Novo formulário aberto com status:', novoFormData.status);
              setFormData(novoFormData);
              setShowFormModal(true);
            }}
            style={{
              padding: "10px 16px",
              background: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "14px",
            }}
          >
            ➕ Novo Orçamento
          </button>
        </div>

        {/* Erro */}
        {erro && (
          <div style={{ padding: "12px", background: "#7f1d1d", color: "#fca5a5", borderRadius: "6px", marginBottom: "16px", fontSize: "14px" }}>
            ⚠️ {erro}
          </div>
        )}

        {/* Busca */}
        <input
          type="text"
          placeholder="🔍 Buscar por número, cliente ou descrição..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 12px",
            background: "#000000",
            border: "1px solid #374151",
            borderRadius: "6px",
            fontSize: "14px",
            fontFamily: "inherit",
            color: "#ffffff",
            fontWeight: 700,
          }}
        />
      </div>

      {/* Gráfico de Resumo Mensal - Colapsável */}
      <div style={{
          background: "#000000",
          borderRadius: "8px",
          border: "1px solid #374151",
          marginBottom: "24px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
          overflow: "hidden"
        }}>
          {/* Cabeçalho Colapsável */}
          <button
            onClick={() => setExpandedGrafico(!expandedGrafico)}
            style={{
              width: "100%",
              padding: "16px 20px",
              background: "#000000",
              border: "none",
              borderBottom: expandedGrafico ? "1px solid #374151" : "none",
              color: "#ffffff",
              fontSize: "16px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#1f2937";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#000000";
            }}
          >
            <span>📊 Estatísticas</span>
            <span style={{ fontSize: "14px" }}>{expandedGrafico ? "▼" : "▶"}</span>
          </button>

          {/* Gráfico - Mostrar apenas quando expandido */}
          {expandedGrafico && (
            <div style={{ padding: "20px", width: "100%" }}>
              {resumoMeses.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}>
                  <p>⏳ Carregando estatísticas...</p>
                  <p style={{ fontSize: "12px", marginTop: "8px" }}>Se os dados não aparecerem, verifique o console</p>
                </div>
              ) : (() => {
                // Calcular valor máximo para determinar se usa escala fixa ou dinâmica
                const maxValor = Math.max(
                  ...resumoMeses.map(item => 
                    Math.max(item.orcamentos_recebidos || 0, item.orcamentos_enviados || 0, item.orcamentos_fechado || 0)
                  )
                );
                const usarEscalaFixa = maxValor <= 100;
                const domain: [number, number | 'auto'] = usarEscalaFixa ? [0, 100] : [0, 'auto' as any];
                const ticks = usarEscalaFixa ? [0, 20, 40, 60, 80, 100] : undefined;

                const dadosFormatados = resumoMeses.map((item, index) => {
                  if (index === 0) console.log('📊 Primeiro item do gráfico:', item);
                  const [ano, mes] = item.mes.split('-');
                  const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
                  return {
                    ...item,
                    mesFormatado: `${meses[parseInt(mes) - 1]}`
                  };
                });

                const renderLabel = (props: any) => {
                  const { x, y, width, value } = props;
                  if (!value || value === 0) return null;
                  return (
                    <text 
                      x={x + width / 2} 
                      y={y - 5} 
                      fill={props.fill} 
                      textAnchor="middle" 
                      fontSize="10"
                    >
                      {`${Number(value).toFixed(1)}%`}
                    </text>
                  );
                };

                return (
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={dadosFormatados}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="mesFormatado" stroke="#9ca3af" style={{ fontSize: "11px" }} angle={-45} textAnchor="end" height={80} />
                      <YAxis 
                        stroke="#9ca3af" 
                        style={{ fontSize: "12px" }} 
                        label={{ value: "% do Orçamento", angle: -90, position: "insideLeft", fill: "#9ca3af" }}
                        domain={domain as any}
                        ticks={ticks}
                      />
                      <Tooltip 
                        formatter={(value) => `${(value as number).toFixed(2)}%`}
                        contentStyle={{ background: "#000000", border: "1px solid #4b5563", borderRadius: "6px", color: "#ffffff", fontWeight: 700 }}
                      />
                      <Legend />
                      <Bar dataKey="orcamentos_recebidos" fill="#fbbf24" name="Recebidos" label={(props) => renderLabel({...props, fill: '#fbbf24'})} />
                      <Bar dataKey="orcamentos_enviados" fill="#3b82f6" name="Enviados" label={(props) => renderLabel({...props, fill: '#3b82f6'})} />
                      <Bar dataKey="orcamentos_fechado" fill="#10b981" name="Fechado" label={(props) => renderLabel({...props, fill: '#10b981'})} />
                    </BarChart>
                  </ResponsiveContainer>
                );
              })()}
            </div>
          )}
      </div>

      {/* Kanban Board - Principais */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#ffffff", fontWeight: 700 }}>
          ⏳ Carregando orçamentos...
        </div>
      ) : (
        <>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
            marginBottom: "20px"
          }}>
            {(["entrada_orcamento", "relatorio_tecnico", "cotacao", "enviado"] as Array<keyof typeof STATUS_CONFIG>).map((status) => {
              const config = STATUS_CONFIG[status];
              const items = orcamentosPorStatus[status] || [];

              return (
                <div
                  key={status}
                  style={{
                    background: "#000000",
                    borderRadius: "8px",
                    border: `2px solid ${config.borderColor}`,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    maxHeight: "calc(100vh - 200px)",
                  }}
                >
                  {/* Cabeçalho da Coluna */}
                  <div
                    style={{
                      background: "#000000",
                      color: config.text,
                      padding: "12px 16px",
                      borderBottom: `2px solid ${config.borderColor}`,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ fontSize: "14px", fontWeight: 700 }}>
                      {getColumnLabel(status)}
                    </div>
                    <div
                      style={{
                        background: config.borderColor,
                        color: "#000000",
                        padding: "2px 8px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: 700,
                      }}
                    >
                      {items.length}
                    </div>
                  </div>

                  {/* Cards da Coluna */}
                  <div
                    style={{
                      padding: "12px",
                      overflowY: "auto",
                      flex: 1,
                      display: "grid",
                      gap: "10px",
                      alignContent: "start",
                      background: "#000000",
                    }}
                  >
                    {items.length === 0 ? (
                      <div style={{ textAlign: "center", color: "#ffffff", fontWeight: 700, padding: "20px 10px", fontSize: "13px" }}>
                        Sem orçamentos
                      </div>
                    ) : (
                      items.map((orc) => renderCard(orc))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Kanban Board - Secundários (Footer) */}
          <div style={{
            marginTop: "40px",
            paddingTop: "20px",
            borderTop: "2px solid #374151"
          }}>
            <h3 style={{ margin: "0 0 16px 0", fontSize: "14px", fontWeight: 700, color: "#ffffff" }}>
              📦 Orçamentos Arquivados
            </h3>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "16px",
            }}>
              {(["recusado", "finalizado"] as Array<keyof typeof STATUS_CONFIG>).map((status) => {
                const config = STATUS_CONFIG[status];
                const items = orcamentosPorStatus[status] || [];
                const isExpanded = status === "recusado" ? expandedRecusado : expandedFinalizado;
                const toggleExpand = () => {
                  if (status === "recusado") {
                    setExpandedRecusado(!expandedRecusado);
                  } else {
                    setExpandedFinalizado(!expandedFinalizado);
                  }
                };

                return (
                  <div
                    key={status}
                    style={{
                      background: "#000000",
                      borderRadius: "8px",
                      border: `1px solid ${config.borderColor}`,
                      overflow: "hidden",
                    }}
                  >
                    {/* Cabeçalho Compacto - Clicável */}
                    <div
                      onClick={toggleExpand}
                      style={{
                        background: "#000000",
                        color: config.text,
                        padding: "8px 12px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: isExpanded ? `1px solid ${config.borderColor}` : "none",
                        cursor: "pointer",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background = "#1a1a1a";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background = "#000000";
                      }}
                    >
                      <div style={{ fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "10px" }}>{isExpanded ? "▼" : "▶"}</span>
                        {config.label}
                      </div>
                      <div
                        style={{
                          background: config.borderColor,
                          color: "#000000",
                          padding: "2px 6px",
                          borderRadius: "10px",
                          fontSize: "11px",
                          fontWeight: 700,
                        }}
                      >
                        {items.length}
                      </div>
                    </div>

                    {/* Cards Compactos - Expansível */}
                    {isExpanded && (
                      <div
                        style={{
                          padding: "8px",
                          maxHeight: "200px",
                          overflowY: "auto",
                        display: "grid",
                        gap: "6px",
                        background: "#000000",
                      }}
                    >
                      {items.length === 0 ? (
                        <div style={{ textAlign: "center", color: "#ffffff", fontWeight: 700, padding: "12px 8px", fontSize: "11px" }}>
                          Sem orçamentos
                        </div>
                      ) : (
                        items.map((orc) => (
                          <div
                            key={orc.id}
                            onClick={() => handleSelectOrc(orc)}
                            style={{
                              background: "#000000",
                              border: `1px solid ${config.borderColor}`,
                              borderRadius: "6px",
                              padding: "8px",
                              cursor: "pointer",
                              transition: "all 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              (e.currentTarget as HTMLElement).style.background = "#1a1a1a";
                            }}
                            onMouseLeave={(e) => {
                              (e.currentTarget as HTMLElement).style.background = "#000000";
                            }}
                          >
                            <div style={{ fontSize: "11px", fontWeight: 700, color: config.text, marginBottom: "2px" }}>
                              {orc.numero}
                            </div>
                            <div style={{ fontSize: "10px", color: "#ffffff", fontWeight: 600 }}>
                              {orc.cliente}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Modal de Detalhes */}
      {selectedOrc && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
          onClick={() => setSelectedOrc(null)}
        >
          <div
            style={{
              background: "white",
              borderRadius: "12px",
              padding: "24px",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 25px rgba(0,0,0,0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabeçalho Modal */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "20px" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#111827" }}>
                  {selectedOrc.numero}
                </h2>
                <p style={{ margin: "4px 0 0 0", fontSize: "14px", color: "#6b7280" }}>
                  {selectedOrc.cliente}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrc(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  padding: "0",
                  color: "#6b7280",
                }}
              >
                ✕
              </button>
            </div>

            {/* Conteúdo Modal */}
            <div style={{ marginBottom: "20px" }}>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                  DESCRIÇÃO
                </label>
                <p style={{ margin: 0, fontSize: "14px", color: "#374151", lineHeight: 1.5 }}>
                  {selectedOrc.descricao}
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div>
                  <label style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                    VALOR
                  </label>
                  <p style={{ margin: 0, fontSize: "14px", fontWeight: 600, color: "#111827" }}>
                    {formatarValor(selectedOrc.valor)}
                  </p>
                </div>
                <div>
                  <label style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                    % DO ORÇAMENTO
                  </label>
                  <p style={{ margin: 0, fontSize: "14px", fontWeight: 600, color: "#111827" }}>
                    {selectedOrc.percentual || 0}%
                  </p>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <div>
                  <label style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                    DATA DE ENTRADA
                  </label>
                  <p style={{ margin: 0, fontSize: "14px", color: "#111827" }}>
                    {formatarData(selectedOrc.data_criacao)}
                  </p>
                </div>
              </div>

              <div>
                <label style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                  STATUS
                </label>
                <select
                  value={selectedOrc.status}
                  onChange={(e) => handleChangeStatusInline(selectedOrc.id, e.target.value as Orcamento["status"])}
                  style={{
                    padding: "6px 10px",
                    background: "#ffffff",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#111827",
                  }}
                >
                  {Object.entries(STATUS_CONFIG)
                    .sort((a, b) => a[1].order - b[1].order)
                    .map(([key, cfg]) => (
                      <option key={key} value={key}>
                        {cfg.label}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Seção de Comentários */}
            <div style={{ marginTop: "20px", borderTop: "1px solid #e5e7eb", paddingTop: "20px" }}>
              <h3 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 700, color: "#111827", display: "flex", alignItems: "center", gap: "8px" }}>
                💬 Comentários
              </h3>
              
              {/* Lista de Comentários */}
              <div style={{ 
                maxHeight: "200px", 
                overflowY: "auto", 
                marginBottom: "12px",
                background: "#f9fafb",
                borderRadius: "6px",
                padding: comentarios.length > 0 ? "8px" : "0"
              }}>
                {loadingComentarios ? (
                  <p style={{ textAlign: "center", color: "#6b7280", fontSize: "12px", padding: "12px" }}>
                    Carregando comentários...
                  </p>
                ) : comentarios.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#9ca3af", fontSize: "12px", padding: "12px" }}>
                    Nenhum comentário ainda
                  </p>
                ) : (
                  comentarios.map((com) => (
                    <div key={com.id} style={{ 
                      background: "#ffffff",
                      borderRadius: "6px",
                      padding: "8px 10px",
                      marginBottom: "8px",
                      border: "1px solid #e5e7eb"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "#3b82f6" }}>
                          {com.usuario_nome}
                        </span>
                        <span style={{ fontSize: "10px", color: "#9ca3af" }}>
                          {new Date(com.data_criacao).toLocaleString("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: "12px", color: "#374151", lineHeight: 1.4 }}>
                        {com.comentario}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Campo para novo comentário */}
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  value={novoComentario}
                  onChange={(e) => setNovoComentario(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleAdicionarComentario(selectedOrc.id);
                    }
                  }}
                  placeholder="Adicionar comentário..."
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "13px",
                    outline: "none"
                  }}
                />
                <button
                  onClick={() => handleAdicionarComentario(selectedOrc.id)}
                  disabled={!novoComentario.trim()}
                  style={{
                    padding: "8px 16px",
                    background: novoComentario.trim() ? "#3b82f6" : "#e5e7eb",
                    color: novoComentario.trim() ? "white" : "#9ca3af",
                    border: "none",
                    borderRadius: "6px",
                    cursor: novoComentario.trim() ? "pointer" : "not-allowed",
                    fontSize: "13px",
                    fontWeight: 600
                  }}
                >
                  Enviar
                </button>
              </div>
            </div>

            {/* Botões de Ação */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", borderTop: "1px solid #e5e7eb", paddingTop: "20px", marginTop: "20px" }}>
              <button
                onClick={() => handleEditClick(selectedOrc)}
                style={{
                  padding: "10px 16px",
                  background: "#3b82f6",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "14px",
                }}
              >
                ✏️ Editar
              </button>
              <button
                onClick={() => {
                  handleExcluir(selectedOrc.id);
                }}
                style={{
                  padding: "10px 16px",
                  background: "#ef4444",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "14px",
                }}
              >
                🗑️ Deletar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Logs */}
      {showLogsModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1100,
            padding: "20px",
          }}
          onClick={() => setShowLogsModal(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              padding: "20px",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 25px rgba(0,0,0,0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#111827" }}>📋 Logs do Orçamento {orcamentoLogsId ? `#${orcamentoLogsId}` : ""}</h3>
              <button
                onClick={() => setShowLogsModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "22px",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
              <button
                onClick={() => orcamentoLogsId && loadLogs(orcamentoLogsId)}
                style={{
                  padding: "6px 10px",
                  background: "#f3f4f6",
                  color: "#111827",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                Recarregar
              </button>
            </div>

            {loadingLogs ? (
              <p style={{ textAlign: "center", color: "#6b7280", fontSize: "13px", padding: "12px" }}>
                Carregando logs...
              </p>
            ) : logsError ? (
              <p style={{ textAlign: "center", color: "#ef4444", fontSize: "13px", padding: "12px" }}>
                {logsError}
              </p>
            ) : logs.length === 0 ? (
              <p style={{ textAlign: "center", color: "#9ca3af", fontSize: "13px", padding: "12px" }}>
                Nenhum log encontrado
              </p>
            ) : (
              <div style={{ display: "grid", gap: "8px" }}>
                {logs.map((log) => {
                  const dataFmt = new Date(log.data_criacao).toLocaleString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  const statusAnterior = log.status_anterior || "-";
                  const statusNovo = log.status_novo || "-";
                  const isComentario = (log.observacao || "").toLowerCase().startsWith("comentário:");
                  const comentarioTexto = isComentario ? (log.observacao || "").replace(/^Comentário:\s*/i, "") : "";

                  const statusAnteriorCfg = STATUS_CONFIG[statusAnterior as keyof typeof STATUS_CONFIG];
                  const statusNovoCfg = STATUS_CONFIG[statusNovo as keyof typeof STATUS_CONFIG];

                  return (
                    <div key={log.id} style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ fontSize: "12px", fontWeight: 700, color: "#111827" }}>{log.usuario_nome}</span>
                        <span style={{ fontSize: "11px", color: "#9ca3af" }}>{dataFmt}</span>
                      </div>
                      {isComentario ? (
                        <div style={{ fontSize: "12px", color: "#374151", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{
                            padding: "2px 6px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 700,
                            background: statusNovoCfg?.bg || statusAnteriorCfg?.bg || "#f3f4f6",
                            color: statusNovoCfg?.text || statusAnteriorCfg?.text || "#111827",
                            border: `1px solid ${statusNovoCfg?.borderColor || statusAnteriorCfg?.borderColor || "#e5e7eb"}`
                          }}>
                            {statusNovoCfg?.label || statusAnteriorCfg?.label || statusNovo || statusAnterior}
                          </span>
                          <span style={{ color: "#9ca3af" }}>|</span>
                          <span style={{ fontSize: "11px", color: "#6b7280" }}>{dataFmt}</span>
                        </div>
                      ) : (
                        <div style={{ fontSize: "12px", color: "#374151", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{
                            padding: "2px 6px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 700,
                            background: statusAnteriorCfg?.bg || "#f3f4f6",
                            color: statusAnteriorCfg?.text || "#111827",
                            border: `1px solid ${statusAnteriorCfg?.borderColor || "#e5e7eb"}`
                          }}>
                            {statusAnteriorCfg?.label || statusAnterior}
                          </span>
                          <span style={{ color: "#9ca3af" }}>&gt;</span>
                          <span style={{ fontSize: "11px", color: "#6b7280" }}>{dataFmt}</span>
                          <span style={{ color: "#9ca3af" }}>&gt;</span>
                          <span style={{
                            padding: "2px 6px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 700,
                            background: statusNovoCfg?.bg || "#f3f4f6",
                            color: statusNovoCfg?.text || "#111827",
                            border: `1px solid ${statusNovoCfg?.borderColor || "#e5e7eb"}`
                          }}>
                            {statusNovoCfg?.label || statusNovo}
                          </span>
                        </div>
                      )}
                      {isComentario && (
                        <div style={{ fontSize: "12px", color: "#111827", marginTop: "6px", fontWeight: 700 }}>
                          Comentário: {comentarioTexto}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Formulário */}
      {showFormModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
          onClick={() => setShowFormModal(false)}
        >
          <div
            style={{
              background: "#1f2937",
              borderRadius: "12px",
              padding: "24px",
              maxWidth: "800px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 20px 25px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabeçalho */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={{ margin: 0, fontSize: "22px", fontWeight: 700, color: "#ffffff" }}>
                {editingOrc ? "✏️ Editar Orçamento" : "➕ Novo Orçamento"}
              </h2>
              <button
                onClick={() => setShowFormModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "28px",
                  cursor: "pointer",
                  padding: "0",
                  color: "#9ca3af",
                }}
              >
                ✕
              </button>
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmitForm}>
              <div style={{ display: "grid", gap: "16px" }}>
                {/* Nome do Orçamento - Gerado Automaticamente */}
                <div>
                  <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    📋 NOME DO ORÇAMENTO (Gerado automaticamente)
                  </label>
                  <div
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      background: "#000000",
                      border: "2px solid #3b82f6",
                      borderRadius: "6px",
                      fontSize: "14px",
                      color: formData.numero ? "#3b82f6" : "#6b7280",
                      fontWeight: 700,
                      minHeight: "42px",
                      display: "flex",
                      alignItems: "center",
                      cursor: "not-allowed",
                    }}
                    title="Este campo é gerado automaticamente a partir do Código e Nome da OS"
                  >
                    {formData.numero || "Preencha o Código e Nome da OS para gerar o nome do orçamento"}
                  </div>
                </div>

                {/* Grid 2 colunas para OS */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "16px" }}>
                  {/* Código da OS */}
                  <div>
                    <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                      CÓDIGO DA OS *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.os_codigo}
                      onChange={(e) => setFormData({ ...formData, os_codigo: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        background: "#000000",
                        border: "1px solid #374151",
                        borderRadius: "6px",
                        fontSize: "14px",
                        color: "#ffffff",
                        fontWeight: 600,
                      }}
                      placeholder="Ex: 12345 ou 74/75/76"
                    />
                    <div style={{ fontSize: "10px", color: "#6b7280", fontStyle: "italic", marginTop: "4px" }}>
                      💡 Pode usar / para múltiplas OS (ex: 74/75/76)
                    </div>
                  </div>

                  {/* Nome da OS */}
                  <div>
                    <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                      NOME DA OS *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.os_nome}
                      onChange={(e) => setFormData({ ...formData, os_nome: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        background: "#000000",
                        border: "1px solid #374151",
                        borderRadius: "6px",
                        fontSize: "14px",
                        color: "#ffffff",
                        fontWeight: 600,
                      }}
                      placeholder="Ex: Manutenção Equipamento X"
                    />
                  </div>
                </div>

                {/* Cliente com Autocomplete */}
                <div style={{ position: "relative" }}>
                  <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    🏢 CLIENTE *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.cliente}
                    onChange={(e) => handleClienteChange(e.target.value)}
                    onFocus={() => {
                      setEmpresasFiltradas(formData.cliente.length > 0 
                        ? empresas.filter(emp => emp.nome.toLowerCase().includes(formData.cliente.toLowerCase()))
                        : empresas
                      );
                      setShowEmpresasDropdown(true);
                    }}
                    onBlur={() => setTimeout(() => setShowEmpresasDropdown(false), 200)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      background: "#000000",
                      border: showEmpresasDropdown && empresasFiltradas.length > 0 ? "2px solid #3b82f6" : "1px solid #374151",
                      borderRadius: "6px",
                      fontSize: "14px",
                      color: "#ffffff",
                      fontWeight: 600,
                      transition: "border 0.2s",
                    }}
                    placeholder="🔍 Selecione ou digite o nome da empresa"
                  />
                  
                  {/* Contador de resultados */}
                  {showEmpresasDropdown && empresasFiltradas.length > 0 && (
                    <div style={{ fontSize: "10px", color: "#9ca3af", marginTop: "4px" }}>
                      {empresasFiltradas.length} empresa{empresasFiltradas.length !== 1 ? 's' : ''} encontrada{empresasFiltradas.length !== 1 ? 's' : ''}
                    </div>
                  )}
                  
                  {/* Dropdown de Sugestões */}
                  {showEmpresasDropdown && empresasFiltradas.length > 0 && (
                    <div
                      style={{
                        position: "absolute",
                        top: "calc(100% + 8px)",
                        left: 0,
                        right: 0,
                        background: "#1f2937",
                        border: "2px solid #3b82f6",
                        borderRadius: "8px",
                        maxHeight: "300px",
                        overflowY: "auto",
                        zIndex: 100,
                        boxShadow: "0 8px 16px rgba(59, 130, 246, 0.2)",
                      }}
                    >
                      {empresasFiltradas.map((empresa, index) => (
                        <div
                          key={empresa.id}
                          onClick={() => handleSelectEmpresa(empresa.nome)}
                          style={{
                            padding: "12px 14px",
                            cursor: "pointer",
                            borderBottom: index !== empresasFiltradas.length - 1 ? "1px solid #374151" : "none",
                            color: "#ffffff",
                            fontSize: "14px",
                            fontWeight: 500,
                            transition: "all 0.15s",
                            background: "transparent",
                          }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.background = "#3b82f6";
                            (e.currentTarget as HTMLElement).style.color = "#000000";
                            (e.currentTarget as HTMLElement).style.fontWeight = "700";
                            (e.currentTarget as HTMLElement).style.paddingLeft = "18px";
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.background = "transparent";
                            (e.currentTarget as HTMLElement).style.color = "#ffffff";
                            (e.currentTarget as HTMLElement).style.fontWeight = "500";
                            (e.currentTarget as HTMLElement).style.paddingLeft = "14px";
                          }}
                        >
                          ✓ {empresa.nome}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Mensagem quando não há resultados */}
                  {showEmpresasDropdown && empresasFiltradas.length === 0 && formData.cliente.length > 0 && (
                    <div
                      style={{
                        position: "absolute",
                        top: "calc(100% + 8px)",
                        left: 0,
                        right: 0,
                        background: "#1f2937",
                        border: "2px solid #ef4444",
                        borderRadius: "8px",
                        padding: "12px 14px",
                        color: "#fca5a5",
                        fontSize: "13px",
                        zIndex: 100,
                      }}
                    >
                      ❌ Nenhuma empresa encontrada com "{formData.cliente}"
                    </div>
                  )}
                </div>

                {/* Descrição */}
                <div>
                  <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    DESCRIÇÃO *
                  </label>
                  <textarea
                    required
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      background: "#000000",
                      border: "1px solid #374151",
                      borderRadius: "6px",
                      fontSize: "14px",
                      color: "#ffffff",
                      fontWeight: 600,
                      minHeight: "80px",
                      resize: "vertical",
                    }}
                    placeholder="Descrição do orçamento"
                  />
                </div>

                {/* Grid 2 colunas */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  {/* Valor */}
                  <div>
                    <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                      VALOR (R$) *
                    </label>
                    <div style={{ fontSize: "10px", color: "#6b7280", fontStyle: "italic", marginBottom: "6px" }}>
                      Use ponto (.) para mil e vírgula (,) para centavos • Ex: 1.234,56
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.valor}
                      onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        background: "#000000",
                        border: "1px solid #374151",
                        borderRadius: "6px",
                        fontSize: "14px",
                        color: "#ffffff",
                        fontWeight: 600,
                      }}
                      placeholder="1.234,56"
                    />
                  </div>

                  {/* Percentual */}
                  <div>
                    <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                      % DO ORÇAMENTO
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.percentual}
                      onChange={(e) => setFormData({ ...formData, percentual: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        background: "#000000",
                        border: "1px solid #374151",
                        borderRadius: "6px",
                        fontSize: "14px",
                        color: "#ffffff",
                        fontWeight: 600,
                      }}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Grid 3 colunas */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
                  {/* Status */}
                  <div>
                    <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                      STATUS *
                    </label>
                    <select
                      required
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as Orcamento["status"] })}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        background: "#000000",
                        border: "1px solid #374151",
                        borderRadius: "6px",
                        fontSize: "14px",
                        color: "#ffffff",
                        fontWeight: 600,
                      }}
                    >
                      <option value="entrada_orcamento">Entrada de Orçamento</option>
                      <option value="relatorio_tecnico">Relatório Técnico</option>
                      <option value="cotacao">Cotação</option>
                      <option value="enviado">Enviado</option>
                      <option value="recusado">Recusado</option>
                      <option value="finalizado">Finalizado</option>
                    </select>
                  </div>

                  {/* Data para Enviar - Preenchida Automaticamente - NÃO EDITÁVEL */}
                  <div style={{ gridColumn: "span 2" }}>
                    <label style={{ fontSize: "12px", color: "#9ca3af", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                      📅 DATA PARA ENVIAR (Automática: 7 dias - ⛔ Não pode ser alterada)
                    </label>
                    <div
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        background: "#000000",
                        border: "2px solid #3b82f6",
                        borderRadius: "6px",
                        fontSize: "14px",
                        color: "#3b82f6",
                        fontWeight: 700,
                        minHeight: "42px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "not-allowed",
                      }}
                      title="Este campo é gerado automaticamente e não pode ser alterado"
                    >
                      {formData.data_enviar ? formatarDataCurta(formData.data_enviar) : "Será preenchida automaticamente em breve"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Botões */}
              <div style={{ display: "grid", gridTemplateColumns: editingOrc && isCastellani ? "1fr 1fr 1fr" : "1fr 1fr", gap: "12px", marginTop: "24px", borderTop: "1px solid #374151", paddingTop: "20px" }}>
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  style={{
                    padding: "12px 16px",
                    background: "#374151",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: "14px",
                  }}
                >
                  Cancelar
                </button>
                {editingOrc && isCastellani && (
                  <button
                    type="button"
                    onClick={(e) => handleOpenLogs(editingOrc.id, e)}
                    style={{
                      padding: "12px 16px",
                      background: "#111827",
                      color: "#fbbf24",
                      border: "1px solid #fbbf24",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontWeight: 700,
                      fontSize: "14px",
                    }}
                  >
                    LOGS
                  </button>
                )}
                <button
                  type="submit"
                  style={{
                    padding: "12px 16px",
                    background: "#10b981",
                    color: "#000000",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: "14px",
                  }}
                >
                  {editingOrc ? "💾 Salvar Alterações" : "✓ Criar Orçamento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
