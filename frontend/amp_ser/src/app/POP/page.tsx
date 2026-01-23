"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const STATUS_PECA = ["pendente", "em_processo", "concluida", "rejeitada"];

type PopContainer = {
  id: number;
  codigo: number;
  nome: string;
  descricao_tarefa?: string | null;
  status: string;
};

type PopPeca = {
  id: number;
  pop_id: number;
  os_id?: number | null;
  nome: string;
  descricao?: string | null;
  dados_json: any;
  status: string;
};

type FotoCampoAssociacao = {
  id: number;
  status_campo: "ok" | "analisar" | "recusado";
  url: string;
  descricao: string;
};

const parseDadosJson = (value: any) => {
  if (!value) return {};
  if (typeof value === "object") return value;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return {};
    }
  }
  return {};
};

const parseResponseSafe = async (res: Response) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
};

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000").replace(/\/$/, "");
const apiUrl = (path: string) => `${API_BASE}${path}`;

export default function POPPage() {
  const router = useRouter();
  const accent = "#f0c22b";

  const [containers, setContainers] = useState<PopContainer[]>([]);
  const [selectedContainerId, setSelectedContainerId] = useState<number | null>(null);
  const [pecas, setPecas] = useState<PopPeca[]>([]);
  const [loadingPecas, setLoadingPecas] = useState(false);

  const [newContainerName, setNewContainerName] = useState("");
  const [newContainerDesc, setNewContainerDesc] = useState("");
  const [containerSaving, setContainerSaving] = useState(false);

  const [editContainerName, setEditContainerName] = useState("");
  const [editContainerDesc, setEditContainerDesc] = useState("");

  const [newPartName, setNewPartName] = useState("");
  const [newPartDesc, setNewPartDesc] = useState("");
  const [newPartFields, setNewPartFields] = useState<Array<{ chave: string; valor: string }>>([]);
  const [newFieldKey, setNewFieldKey] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");
  const [newPartPhoto, setNewPartPhoto] = useState<File | null>(null);
  const [newPartPhotoDesc, setNewPartPhotoDesc] = useState("");
  const [creatingPart, setCreatingPart] = useState(false);

  const selectedContainer = useMemo(
    () => containers.find((c) => c.id === selectedContainerId) || null,
    [containers, selectedContainerId]
  );

  useEffect(() => {
    loadContainers();
  }, []);

  useEffect(() => {
    if (selectedContainerId) {
      loadPecas(selectedContainerId);
    } else {
      setPecas([]);
    }
  }, [selectedContainerId]);

  useEffect(() => {
    if (selectedContainer) {
      setEditContainerName(selectedContainer.nome || "");
      setEditContainerDesc(selectedContainer.descricao_tarefa || "");
    }
  }, [selectedContainerId]);

  const loadContainers = async () => {
    try {
      const url = apiUrl("/api/pop/containers");
      const r = await fetch(url);
      if (!r.ok) {
        console.error("Erro ao carregar POPs");
        return;
      }
      const data = await parseResponseSafe(r);
      setContainers(data || []);
    } catch (e) {
      console.error("Erro ao carregar POPs", e);
    }
  };

  const loadPecas = async (containerId: number) => {
    try {
      setLoadingPecas(true);
      const url = apiUrl(`/api/pop/pecas?popId=${containerId}`);
      const r = await fetch(url);
      if (!r.ok) {
        console.error("Erro ao carregar peças");
        return;
      }
      const data = await parseResponseSafe(r);
      const normalizado = (data || []).map((p: PopPeca) => ({
        ...p,
        dados_json: parseDadosJson(p.dados_json),
      }));
      setPecas(normalizado);
    } catch (e) {
      console.error("Erro ao carregar peças", e);
    } finally {
      setLoadingPecas(false);
    }
  };

  const createContainer = async () => {
    if (!newContainerName.trim()) return alert("Informe um nome para a POP");
    setContainerSaving(true);
    try {
      const r = await fetch(apiUrl("/api/pop/containers"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: newContainerName, descricao_tarefa: newContainerDesc || null }),
      });
      const body = await parseResponseSafe(r);
      if (!r.ok) {
        alert((body as any)?.error || "Erro ao criar POP");
        return;
      }
      const created = body as any;
      setNewContainerName("");
      setNewContainerDesc("");
      await loadContainers();
      setSelectedContainerId(created.id);
    } catch (e) {
      console.error("Erro ao criar POP", e);
      alert("Erro ao criar POP");
    } finally {
      setContainerSaving(false);
    }
  };

  const updateContainer = async () => {
    if (!selectedContainerId) return;
    try {
      const r = await fetch(apiUrl("/api/pop/containers"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedContainerId,
          nome: editContainerName,
          descricao_tarefa: editContainerDesc,
          status: selectedContainer?.status || "pendente",
        }),
      });
      if (!r.ok) {
        alert("Erro ao salvar POP");
        return;
      }
      await loadContainers();
      alert("POP atualizada");
    } catch (e) {
      console.error("Erro ao atualizar POP", e);
      alert("Erro ao atualizar POP");
    }
  };

  const addFieldToNewPart = () => {
    if (!newFieldKey.trim()) return alert("Nome do campo é obrigatório");
    setNewPartFields([...newPartFields, { chave: newFieldKey, valor: newFieldValue }]);
    setNewFieldKey("");
    setNewFieldValue("");
  };

  const removeFieldFromNewPart = (idx: number) => {
    setNewPartFields(newPartFields.filter((_, i) => i !== idx));
  };

  const createPart = async () => {
    if (!selectedContainerId) return alert("Selecione uma POP para adicionar a peça");
    if (!newPartName.trim()) return alert("Informe o nome da peça");
    setCreatingPart(true);
    try {
      const dados = newPartFields.reduce((acc, item) => ({ ...acc, [item.chave]: item.valor }), {} as Record<string, string>);
      const r = await fetch(apiUrl("/api/pop/pecas"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pop_id: selectedContainerId,
          nome: newPartName,
          descricao: newPartDesc || null,
          dados_json: dados,
          status: "pendente",
        }),
      });
      const status = r.status;
      const statusText = r.statusText;
      const body = await parseResponseSafe(r);
      if (!r.ok) {
        console.error("❌ Erro ao criar peça:", { status, statusText, body });
        console.error("❌ Body completo:", JSON.stringify(body, null, 2));
        alert((body as any)?.error || (body as any)?.raw || `Erro ao criar peça (HTTP ${status})`);
        return;
      }
      console.log("✅ Peça criada:", { status, body });
      const result = body as any;
      if (newPartPhoto) {
        const form = new FormData();
        form.append("arquivo", newPartPhoto);
        form.append("pecaId", String(result.id));
        form.append("descricao", newPartPhotoDesc || "Foto da peça");
        await fetch(apiUrl("/api/pop/fotos"), { method: "POST", body: form });
      }
      setNewPartName("");
      setNewPartDesc("");
      setNewPartFields([]);
      setNewPartPhoto(null);
      setNewPartPhotoDesc("");
      await loadPecas(selectedContainerId);
    } catch (e) {
      console.error("Erro ao criar peça", e);
      alert("Erro ao criar peça");
    } finally {
      setCreatingPart(false);
    }
  };

  const handleExportPDF = async () => {
    if (!selectedContainer) {
      alert("Selecione um POP para exportar");
      return;
    }

    if (!pecas || pecas.length === 0) {
      alert("Nenhuma peça configurada neste POP");
      return;
    }

    try {
      const dadosExportacao = {
        pop_id: selectedContainer.id,
        pop_nome: selectedContainer.nome,
        pop_codigo: selectedContainer.codigo,
        pop_descricao: selectedContainer.descricao_tarefa || "Sem descrição",
        pop_status: selectedContainer.status,
        pecas: pecas.map((peca) => ({
          id: peca.id,
          nome: peca.nome,
          descricao: peca.descricao || "",
          status: peca.status,
          dados_json: peca.dados_json || {},
        })),
        data_geracao: new Date().toLocaleDateString("pt-BR"),
        hora_geracao: new Date().toLocaleTimeString("pt-BR"),
      };

      console.log("📤 Dados de exportação preparados:");
      console.log("   POP:", dadosExportacao.pop_nome);
      console.log("   Código:", dadosExportacao.pop_codigo);
      console.log("   Peças:", dadosExportacao.pecas.length);
      console.log("📤 Objeto completo:", dadosExportacao);

      const payload = {
        dados: dadosExportacao
      };

      console.log("📤 Payload sendo enviado:", JSON.stringify(payload, null, 2));

      const res = await fetch(apiUrl("/api/pop/exportar-pdf"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      console.log("📥 Resposta recebida:", res.status, res.statusText);

      if (res.ok) {
        console.log("✅ PDF enviado para download");
        alert("✅ PDF exportado com sucesso para Downloads!");
      } else {
        const errorText = await res.text();
        console.error("❌ Erro na resposta:", errorText);
        alert(`Erro ao gerar PDF: ${errorText || "Desconhecido"}`);
      }
    } catch (error) {
      console.error("❌ Erro ao exportar PDF:", error);
      alert(`Erro ao exportar PDF: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const handleExport = () => window.print();

  return (
    <div style={{ padding: 0, background: "#0d1117", color: "#f5f5f5", minHeight: "100vh", fontFamily: "Poppins, Segoe UI, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px", background: "#0d1117", borderBottom: `1px solid ${accent}44` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => router.back()} style={{ color: accent, fontWeight: 700, padding: "8px 14px", border: `2px solid ${accent}`, borderRadius: 10, background: "transparent", cursor: "pointer", fontSize: 14 }}>
            Voltar
          </button>
          <h1 style={{ margin: 0, color: accent }}>📋 POP - Ponto de Operação</h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={handleExportPDF} style={{ padding: "10px 14px", background: "#f0c22b", color: "#0d1117", fontWeight: 700, border: "none", borderRadius: 10, cursor: "pointer" }}>
            📥 Exportar PDF
          </button>
          <button onClick={handleExport} style={{ padding: "10px 14px", background: "#1abc9c", color: "#0d1117", fontWeight: 700, border: "none", borderRadius: 10, cursor: "pointer" }}>
            🖨️ Imprimir
          </button>
        </div>
      </div>

      <div style={{ padding: "20px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 16 }}>
        <div style={{ background: "#111827", border: `1px solid ${accent}33`, borderRadius: 12, padding: 16 }}>
          {selectedContainer ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: "#9ca3af", textTransform: "uppercase" }}>POP selecionada</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: accent }}>{selectedContainer.nome}</div>
                </div>
                <div style={{ padding: "6px 10px", background: "#1f2937", borderRadius: 8, border: `1px solid ${accent}33`, fontSize: 12 }}>
                  Status: {selectedContainer.status}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                <input value={editContainerName} onChange={(e) => setEditContainerName(e.target.value)} placeholder="Nome da POP" style={{ padding: 10, borderRadius: 8, border: "1px solid #1f2937", background: "#0b0f15", color: "#f8fafc" }} />
                <textarea value={editContainerDesc} onChange={(e) => setEditContainerDesc(e.target.value)} placeholder="Descrição / tarefa desta POP" style={{ padding: 10, borderRadius: 8, border: "1px solid #1f2937", background: "#0b0f15", color: "#f8fafc", minHeight: 46 }} />
              </div>
              <button onClick={updateContainer} style={{ padding: "10px 14px", background: accent, color: "#0d1117", fontWeight: 700, border: "none", borderRadius: 8, cursor: "pointer", marginBottom: 12 }}>
                💾 Salvar POP
              </button>

              <div style={{ margin: "16px 0", padding: 12, borderRadius: 10, border: `1px dashed ${accent}66`, background: "#0b0f15" }}>
                <div style={{ fontWeight: 700, marginBottom: 8, color: accent }}>➕ Adicionar peça a esta POP</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
                  <input value={newPartName} onChange={(e) => setNewPartName(e.target.value)} placeholder="Nome da peça" style={{ padding: 10, borderRadius: 8, border: "1px solid #1f2937", background: "#111827", color: "#f8fafc" }} />
                  <textarea value={newPartDesc} onChange={(e) => setNewPartDesc(e.target.value)} placeholder="Descrição da peça" style={{ padding: 10, borderRadius: 8, border: "1px solid #1f2937", background: "#111827", color: "#f8fafc", minHeight: 60 }} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "end" }}>
                    <input value={newFieldKey} onChange={(e) => setNewFieldKey(e.target.value)} placeholder="Nome do campo (ex: interno)" style={{ padding: 10, borderRadius: 8, border: "1px solid #1f2937", background: "#111827", color: "#f8fafc" }} />
                    <input value={newFieldValue} onChange={(e) => setNewFieldValue(e.target.value)} placeholder="Valor (ex: medida interna)" style={{ padding: 10, borderRadius: 8, border: "1px solid #1f2937", background: "#111827", color: "#f8fafc" }} />
                    <button onClick={addFieldToNewPart} style={{ padding: "10px 12px", background: accent, color: "#0d1117", fontWeight: 700, border: "none", borderRadius: 8, cursor: "pointer" }}>
                      ➕ Campo
                    </button>
                  </div>
                  {newPartFields.length > 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 8 }}>
                      {newPartFields.map((f, idx) => (
                        <div key={idx} style={{ padding: 8, borderRadius: 8, background: "#0f172a", border: "1px solid #1f2937", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div>
                            <div style={{ fontSize: 12, color: "#9ca3af" }}>{f.chave}</div>
                            <div style={{ fontWeight: 700, color: accent }}>{f.valor}</div>
                          </div>
                          <button onClick={() => removeFieldFromNewPart(idx)} style={{ background: "transparent", border: "none", color: "#ef4444", cursor: "pointer", fontWeight: 700 }}>
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, alignItems: "center" }}>
                    <div>
                      <input type="file" accept="image/*" onChange={(e) => setNewPartPhoto(e.target.files?.[0] || null)} style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #1f2937", background: "#111827", color: "#f8fafc" }} />
                    </div>
                    <input value={newPartPhotoDesc} onChange={(e) => setNewPartPhotoDesc(e.target.value)} placeholder="Descrição da foto" style={{ padding: 10, borderRadius: 8, border: "1px solid #1f2937", background: "#111827", color: "#f8fafc" }} />
                  </div>
                  <button onClick={createPart} disabled={creatingPart} style={{ padding: "12px 14px", background: accent, color: "#0d1117", fontWeight: 800, border: "none", borderRadius: 8, cursor: "pointer" }}>
                    {creatingPart ? "Criando..." : "Adicionar peça nesta POP"}
                  </button>
                </div>
              </div>

              <div>
                {loadingPecas ? (
                  <div style={{ padding: 20, textAlign: "center", color: accent }}>Carregando peças...</div>
                ) : pecas.length === 0 ? (
                  <div style={{ padding: 20, textAlign: "center", border: `1px dashed ${accent}`, borderRadius: 10, color: "#9ca3af" }}>
                    Nenhuma peça nesta POP ainda. Use o botão acima para adicionar.
                  </div>
                ) : (
                  pecas.map((p) => (
                    <PecaCard key={p.id} peca={p} onChange={() => { if (selectedContainerId) loadPecas(selectedContainerId); }} />
                  ))
                )}
              </div>
            </>
          ) : (
            <div style={{ padding: 20, textAlign: "center", color: accent }}>Selecione ou crie uma POP ao lado.</div>
          )}
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ background: "#111827", borderRadius: 12, padding: 14, border: `1px solid ${accent}33` }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color: accent }}>Nova POP</div>
            <input value={newContainerName} onChange={(e) => setNewContainerName(e.target.value)} placeholder="Nome da POP" style={{ width: "100%", padding: 10, marginBottom: 8, borderRadius: 8, border: "1px solid #1f2937", background: "#0b0f15", color: "#f8fafc" }} />
            <textarea value={newContainerDesc} onChange={(e) => setNewContainerDesc(e.target.value)} placeholder="Descrição / tarefa" style={{ width: "100%", padding: 10, marginBottom: 8, borderRadius: 8, border: "1px solid #1f2937", background: "#0b0f15", color: "#f8fafc", minHeight: 60 }} />
            <button onClick={createContainer} disabled={containerSaving} style={{ width: "100%", padding: 12, background: accent, color: "#0d1117", fontWeight: 800, border: "none", borderRadius: 8, cursor: "pointer" }}>
              {containerSaving ? "Salvando..." : "Criar POP"}
            </button>
          </div>

          <div style={{ background: "#111827", borderRadius: 12, padding: 14, border: `1px solid ${accent}33`, flex: 1 }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color: accent }}>POPs existentes</div>
            {containers.length === 0 ? (
              <div style={{ color: "#9ca3af", fontSize: 13 }}>Nenhuma POP criada.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, height: "100%" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  {containers.map((c) => (
                    <button key={c.id} onClick={() => setSelectedContainerId(c.id)} style={{ textAlign: "left", padding: 12, borderRadius: 10, border: `1px solid ${selectedContainerId === c.id ? accent : "#1f2937"}`, background: selectedContainerId === c.id ? `${accent}22` : "#0b0f15", color: "#f8fafc", cursor: "pointer" }}>
                      <div style={{ fontWeight: 700 }}>{c.nome}</div>
                      {c.descricao_tarefa && <div style={{ fontSize: 12, color: "#9ca3af" }}>{c.descricao_tarefa}</div>}
                    </button>
                  ))}
                </div>
                {selectedContainerId && (
                  <button onClick={() => setSelectedContainerId(null)} style={{ padding: 10, background: "#ef4444", color: "#fff", fontWeight: 700, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>
                    Deselecionar POP
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
      </div>
    </div>
  );
}

function PecaCard({ peca, onChange }: { peca: PopPeca; onChange: () => void }) {
  const accent = "#f0c22b";
  const [fotos, setFotos] = useState<any[]>([]);
  const [nomePeca, setNomePeca] = useState(peca.nome || "");
  const [descricaoPeca, setDescricaoPeca] = useState(peca.descricao || "");
  const [statusPeca, setStatusPeca] = useState(peca.status || "pendente");
  const [dadosJSON, setDadosJSON] = useState<any>(parseDadosJson(peca.dados_json));
  const [fotaSelecionada, setFotaSelecionada] = useState<File | null>(null);
  const [descricaoFoto, setDescricaoFoto] = useState("");
  
  const [fotoCampoAssociações, setFotoCampoAssociações] = useState<Record<string, FotoCampoAssociacao[]>>({});
  const [campoSelecionado, setCampoSelecionado] = useState<string | null>(null);
  const [statusSelecionado, setStatusSelecionado] = useState<"ok" | "analisar" | "recusado">("analisar");
  
  // Estado para rastrear associações pendentes (foto => campo)
  const [fotosCamposPendentes, setFotosCamposPendentes] = useState<Record<number, string>>({});

  const loadFotos = async () => {
    try {
      const r = await fetch(apiUrl(`/api/pop/fotos?pecaId=${peca.id}`));
      if (!r.ok) return;
      const data = await parseResponseSafe(r);
      setFotos(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const loadFotoCampoAssociações = async () => {
    try {
      const camposDinamicos = Object.keys(dadosJSON).filter((k) => !k.endsWith("_status"));
      const asociações: Record<string, FotoCampoAssociacao[]> = {};

      for (const campo of camposDinamicos) {
        const r = await fetch(apiUrl(`/api/pop/fotos/campo?pecaId=${peca.id}&campoNome=${encodeURIComponent(campo)}`));
        if (r.ok) {
          const data = await parseResponseSafe(r);
          asociações[campo] = data || [];
        }
      }
      setFotoCampoAssociações(asociações);
    } catch (e) {
      console.error("Erro ao carregar associações:", e);
    }
  };

  useEffect(() => {
    loadFotos();
    loadFotoCampoAssociações();
  }, [peca.id]);

  const atualizarDadosPeca = async () => {
    const payload = {
      id: peca.id,
      nome: nomePeca,
      descricao: descricaoPeca,
      dados_json: dadosJSON,
      status: statusPeca,
    };
    const r = await fetch(apiUrl(`/api/pop/pecas`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) {
      onChange();
      alert("Peça atualizada");
    } else {
      alert("Erro ao atualizar peça");
    }
  };

  const salvarCampoEspecifico = async (chave: string) => {
    const payload = {
      id: peca.id,
      nome: nomePeca,
      descricao: descricaoPeca,
      dados_json: dadosJSON,
      status: statusPeca,
    };
    try {
      const r = await fetch(apiUrl(`/api/pop/pecas`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (r.ok) {
        alert(`Campo "${chave}" salvo com sucesso`);
      } else {
        alert("Erro ao salvar campo");
      }
    } catch (err) {
      console.error("Erro ao salvar campo:", err);
      alert("Erro ao salvar campo");
    }
  };

  const removerDado = (chave: string) => {
    const novosDados = { ...dadosJSON };
    delete novosDados[chave];
    setDadosJSON(novosDados);
  };

  const uploadFoto = async () => {
    if (!fotaSelecionada) return alert("Selecione uma foto");
    if (!descricaoFoto.trim()) return alert("Descrição da foto é obrigatória");

    const formData = new FormData();
    formData.append("arquivo", fotaSelecionada);
    formData.append("pecaId", String(peca.id));
    formData.append("descricao", descricaoFoto);

    try {
      const r = await fetch(apiUrl("/api/pop/fotos"), {
        method: "POST",
        body: formData,
      });
      if (r.ok) {
        setFotaSelecionada(null);
        setDescricaoFoto("");
        await loadFotos();
      } else {
        alert("Erro ao enviar foto");
      }
    } catch (error) {
      console.error("Erro ao enviar foto:", error);
      alert("Erro ao enviar foto.");
    }
  };

  const excluirFoto = async (id: number) => {
    if (!confirm("Tem certeza que quer excluir essa foto?")) return;
    try {
      const r = await fetch(apiUrl(`/api/pop/fotos?id=${id}`), { method: "DELETE" });
      if (r.ok) {
        await loadFotos();
      } else {
        alert("Erro ao excluir foto");
      }
    } catch (error) {
      console.error("Erro ao excluir foto:", error);
      alert("Erro ao excluir foto.");
    }
  };

  const associarFotoACampo = async (fotoId: number, campoNome?: string) => {
    const campo = campoNome || campoSelecionado;
    
    if (!campo) {
      alert("Selecione um campo");
      return;
    }

    try {
      console.log(`📤 Associando foto ${fotoId} ao campo: ${campo}`);
      
      const r = await fetch(apiUrl("/api/pop/fotos/campo"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fotoId,
          pecaId: peca.id,
          campoNome: campo,
          statusCampo: statusSelecionado,
        }),
      });

      const responseData = await r.json();
      console.log("📥 Resposta da associação:", responseData);

      if (r.ok) {
        console.log(`✅ Foto ${fotoId} associada ao campo "${campo}" com sucesso!`);
        alert(`✅ Foto associada ao campo "${campo}"!`);
        
        // Remover da lista de pendentes
        setFotosCamposPendentes((prev) => {
          const novo = { ...prev };
          delete novo[fotoId];
          return novo;
        });
        
        await loadFotoCampoAssociações();
      } else {
        console.error("❌ Erro ao associar foto:", responseData);
        alert(`Erro ao associar foto: ${responseData.error || "Desconhecido"}`);
      }
    } catch (err) {
      console.error("❌ Erro ao associar foto:", err);
      alert("Erro ao associar foto");
    }
  };

  const removerAssociação = async (fotoCampoId: number) => {
    if (!confirm("Remover esta imagem de exemplo?")) return;

    try {
      const r = await fetch(apiUrl(`/api/pop/fotos/campo?fotoCampoId=${fotoCampoId}`), {
        method: "DELETE",
      });

      if (r.ok) {
        alert("Associação removida");
        await loadFotoCampoAssociações();
      } else {
        alert("Erro ao remover");
      }
    } catch (err) {
      console.error("Erro:", err);
      alert("Erro ao remover");
    }
  };

  const excluirPeca = async () => {
    if (!confirm("Tem certeza que quer excluir esta peça e todos os dados/fotos?")) return;
    try {
      const r = await fetch(apiUrl(`/api/pop/pecas?id=${peca.id}`), { method: "DELETE" });
      if (r.ok) {
        onChange();
        alert("Peça excluída");
      } else {
        alert("Erro ao excluir peça");
      }
    } catch (err) {
      console.error("Erro ao excluir peça:", err);
      alert("Erro ao excluir peça");
    }
  };

  return (
    <div style={{ border: `3px solid ${accent}`, padding: 16, marginBottom: 16, borderRadius: 12, background: "#0b0f15" }}>
      <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid #1f2937" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, color: "#f0c22b" }}>Parte: {peca.nome}</h2>
            {peca.descricao && <p style={{ margin: "4px 0", color: "#9ca3af", fontSize: 13 }}>{peca.descricao}</p>}
          </div>
          <button onClick={excluirPeca} style={{ padding: "8px 12px", background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 700 }}>
            Excluir peça
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 16, padding: 12, background: "#0f172a", borderRadius: 8, border: "1px solid #1f2937" }}>
        <h3 style={{ margin: "0 0 10px 0", color: "#f0c22b" }}>Dados da peça</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
          <input value={nomePeca} onChange={(e) => setNomePeca(e.target.value)} placeholder="Nome da peça" style={{ width: "100%", padding: "8px", border: "1px solid #1f2937", borderRadius: 6, boxSizing: "border-box", background: "#0b0f15", color: "#f8fafc" }} />
          <select value={statusPeca} onChange={(e) => setStatusPeca(e.target.value)} style={{ width: "100%", padding: "8px", border: "1px solid #1f2937", borderRadius: 6, boxSizing: "border-box", background: "#0b0f15", color: "#f8fafc" }}>
            {STATUS_PECA.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <textarea value={descricaoPeca} onChange={(e) => setDescricaoPeca(e.target.value)} placeholder="Descrição da peça" style={{ gridColumn: "1 / -1", width: "100%", padding: "8px", border: "1px solid #1f2937", borderRadius: 6, boxSizing: "border-box", minHeight: 60, background: "#0b0f15", color: "#f8fafc" }} />
        </div>
        <button onClick={atualizarDadosPeca} style={{ padding: "10px 12px", background: "#f0c22b", color: "#0d1117", fontWeight: 700, border: "none", borderRadius: 6, cursor: "pointer" }}>
          Salvar dados
        </button>
      </div>

      <div style={{ marginBottom: 16, padding: 12, background: "#0f172a", borderRadius: 8, border: "1px solid #1f2937" }}>
        <h3 style={{ margin: "0 0 10px 0", color: "#f0c22b" }}>Campos dinâmicos</h3>
        {Object.keys(dadosJSON)
          .filter((k) => !k.endsWith("_status")).length === 0 ? (
          <div style={{ padding: 12, background: "#0b0f15", borderRadius: 6, textAlign: "center", color: "#9ca3af", fontSize: 12 }}>
            Nenhum dado customizado nesta peça.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
            {Object.entries(dadosJSON)
              .filter(([k]) => !k.endsWith("_status"))
              .map(([chave, valor]: any) => {
                const statusKey = `${chave}_status`;
                const statusAtual = dadosJSON[statusKey] || "analisar";
                const imagensCampo = fotoCampoAssociações[chave] || [];

                return (
                  <div key={chave} style={{ padding: 12, background: "#0b0f15", border: `1px solid ${accent}55`, borderRadius: 8, display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 10, alignItems: "center" }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#f0c22b" }}>{chave}</div>
                      <button onClick={() => salvarCampoEspecifico(chave)} style={{ padding: "6px 12px", background: accent, color: "#0d1117", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 700, fontSize: 12 }}>
                        💾 Salvar
                      </button>
                      <button onClick={() => removerDado(chave)} style={{ padding: "6px 8px", background: "#ef4444", color: "white", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 700, fontSize: 12 }}>
                        Remover
                      </button>
                    </div>

                    <input value={valor ?? ""} onChange={(e) => setDadosJSON({ ...dadosJSON, [chave]: e.target.value })} placeholder="Preencha o valor" style={{ padding: "10px", border: "1px solid #1f2937", borderRadius: 6, background: "#111827", color: "#f8fafc", width: "100%", boxSizing: "border-box" }} />

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, paddingTop: 8, borderTop: "1px solid #1f2937" }}>
                      {["ok", "analisar", "recusado"].map((status) => {
                        const borderColor = status === "ok" ? "#27ae60" : status === "analisar" ? "#f0c22b" : "#ef4444";
                        return (
                          <label key={status} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "8px", background: "#0f172a", borderRadius: 6, border: `2px solid ${borderColor}`, transition: "all 0.2s", opacity: statusAtual === status ? 1 : 0.5 }}>
                            <input type="radio" name={`status_${chave}`} value={status} checked={statusAtual === status} onChange={(e) => setDadosJSON({ ...dadosJSON, [statusKey]: e.target.value })} style={{ cursor: "pointer", width: 16, height: 16 }} />
                            <span style={{ fontSize: 12, fontWeight: 600, color: borderColor, textTransform: "capitalize" }}>
                              {status === "ok" ? "OK" : status === "analisar" ? "Analisar" : "Recusado"}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    {imagensCampo.length > 0 && (
                      <div style={{ marginTop: 12, padding: 8, background: "#111827", borderRadius: 6, border: `1px solid ${accent}33` }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: accent, marginBottom: 8 }}>
                          📷 Imagens de referência:
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))", gap: 6 }}>
                          {imagensCampo.map((img: any, idx: number) => {
                            const imgStatusColor = img.status_campo === "ok" ? "#27ae60" : img.status_campo === "analisar" ? "#f0c22b" : "#ef4444";
                            return (
                              <div key={idx} style={{ position: "relative", border: `2px solid ${imgStatusColor}`, borderRadius: 4, overflow: "hidden", background: "#0b0f15" }}>
                                <img src={img.url?.startsWith("http") ? img.url : `${API_BASE}${img.url || ""}`} alt={`${chave}-${img.status_campo}`} style={{ width: "100%", height: 80, objectFit: "cover" }} />
                                <div style={{ position: "absolute", top: 0, right: 0, background: "rgba(0,0,0,0.8)", padding: "2px 4px", fontSize: 10, color: imgStatusColor, fontWeight: 700, borderRadius: "0 0 0 4px" }}>
                                  {img.status_campo === "ok" ? "✓" : img.status_campo === "analisar" ? "?" : "✕"}
                                </div>
                                <button onClick={() => removerAssociação(img.id)} style={{ position: "absolute", bottom: 0, right: 0, background: "#ef4444", border: "none", color: "#fff", cursor: "pointer", padding: "2px 4px", fontSize: 9, fontWeight: 700, borderRadius: "4px 0 0 0" }}>
                                  ✕
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}
        <div style={{ marginTop: 10, fontSize: 12, color: "#9ca3af" }}>
          * Defina campos na criação, preencha valores e selecione status (OK, Analisar, Recusado).
        </div>
      </div>

      <div style={{ padding: 12, background: "#0f172a", borderRadius: 8, border: "1px solid #1f2937" }}>
        <h3 style={{ margin: "0 0 10px 0", color: "#f0c22b" }}>Fotos & Associações</h3>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: accent, marginBottom: 8 }}>📤 Upload de fotos</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, marginBottom: 10, alignItems: "end" }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4, color: "#9ca3af" }}>Selecione uma foto</label>
              <input type="file" accept="image/*" onChange={(e) => setFotaSelecionada(e.target.files?.[0] || null)} style={{ width: "100%", padding: "8px", border: "1px solid #1f2937", borderRadius: 6, boxSizing: "border-box", background: "#0b0f15", color: "#f8fafc" }} />
            </div>
            <input placeholder="Descrição" value={descricaoFoto} onChange={(e) => setDescricaoFoto(e.target.value)} style={{ padding: "8px", border: "1px solid #1f2937", borderRadius: 6, background: "#0b0f15", color: "#f8fafc" }} />
            <button onClick={uploadFoto} style={{ padding: "8px 12px", background: accent, color: "#0d1117", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 700 }}>
              Upload
            </button>
          </div>
        </div>

        {fotos.length > 0 && (
          <div style={{ marginBottom: 16, padding: 12, background: "#0f172a", borderRadius: 8, border: `1px dashed ${accent}55` }}>
            <div style={{ fontWeight: 700, marginBottom: 12, color: accent, fontSize: 12 }}>
              🔗 Associar fotos a campos dinâmicos
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12 }}>
              {fotos.map((foto) => {
                const campoAssociado = fotosCamposPendentes[foto.id];
                const jáAssociada = Object.values(fotoCampoAssociações).some((imgs) =>
                  imgs.some((img) => img.id === foto.id)
                );

                return (
                  <div
                    key={foto.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      border: `2px solid ${campoAssociado ? accent : jáAssociada ? "#27ae60" : accent}55`,
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "#0b0f15",
                      transition: "all 0.2s",
                      backgroundColor: campoAssociado ? "#0f172a" : jáAssociada ? "#0f172a" : "#0b0f15",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 8, background: "#0f172a", height: 100, position: "relative" }}>
                      <img
                        src={foto.url?.startsWith("http") ? foto.url : `${API_BASE}${foto.url || ""}`}
                        alt={foto.descricao}
                        style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                      />
                      {jáAssociada && (
                        <div style={{ position: "absolute", top: 4, right: 4, background: "#27ae60", color: "white", padding: "2px 6px", borderRadius: 3, fontSize: 10, fontWeight: 700 }}>
                          ✓ Salva
                        </div>
                      )}
                    </div>

                    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#f8fafc", maxHeight: 40, overflow: "hidden", textOverflow: "ellipsis", lineHeight: "1.3" }}>
                        {foto.descricao}
                      </div>

                      <select
                        value={campoAssociado || ""}
                        onChange={(e) => {
                          const campo = e.target.value;
                          if (campo) {
                            setFotosCamposPendentes((prev) => ({
                              ...prev,
                              [foto.id]: campo,
                            }));
                          } else {
                            setFotosCamposPendentes((prev) => {
                              const novo = { ...prev };
                              delete novo[foto.id];
                              return novo;
                            });
                          }
                        }}
                        style={{
                          padding: 6,
                          border: `1px solid ${campoAssociado ? accent : "#1f2937"}`,
                          borderRadius: 4,
                          background: "#111827",
                          color: "#f8fafc",
                          fontSize: 11,
                          fontWeight: 500,
                          cursor: "pointer",
                          backgroundColor: campoAssociado ? `${accent}22` : "#111827",
                        }}
                      >
                        <option value="">Escolher campo...</option>
                        {Object.keys(dadosJSON)
                          .filter((k) => !k.endsWith("_status"))
                          .map((k) => (
                            <option key={k} value={k}>
                              {k}
                            </option>
                          ))}
                      </select>

                      {campoAssociado && (
                        <button
                          onClick={() => associarFotoACampo(foto.id, campoAssociado)}
                          style={{
                            padding: "6px 8px",
                            background: accent,
                            color: "#0d1117",
                            border: "none",
                            borderRadius: 4,
                            cursor: "pointer",
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        >
                          💾 Salvar Associação
                        </button>
                      )}

                      <button
                        onClick={() => excluirFoto(foto.id)}
                        style={{
                          padding: "6px 8px",
                          background: "#ef4444",
                          color: "white",
                          border: "none",
                          borderRadius: 4,
                          cursor: "pointer",
                          fontSize: 10,
                          fontWeight: 600,
                        }}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: accent, marginBottom: 8 }}>📸 Todas as fotos</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
            {fotos.length === 0 ? (
              <div style={{ gridColumn: "1 / -1", padding: 12, background: "#0b0f15", borderRadius: 6, textAlign: "center", color: "#9ca3af", fontSize: 12 }}>
                Nenhuma foto. Adicione fotos para guiar e criar referências.
              </div>
            ) : (
              fotos.map((foto) => (
                <div key={foto.id} style={{ border: "1px solid #1f2937", borderRadius: 6, overflow: "hidden", background: "#0b0f15" }}>
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 8, background: "#0f172a", height: 120 }}>
                    <img src={foto.url?.startsWith("http") ? foto.url : `${API_BASE}${foto.url || ""}`} alt={foto.descricao} style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }} />
                  </div>
                  <div style={{ padding: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4, color: "#f8fafc", maxHeight: 30, overflow: "hidden" }}>
                      {foto.descricao}
                    </div>
                    <button onClick={() => excluirFoto(foto.id)} style={{ padding: "4px 8px", background: "#ef4444", color: "white", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 11, width: "100%" }}>
                      Excluir
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
