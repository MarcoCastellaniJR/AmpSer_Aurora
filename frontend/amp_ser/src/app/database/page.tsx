"use client";
import React, { useEffect, useMemo, useState } from "react";

const yellow = "#f0c22b";
const black = "#000";
const grayBorder = "#333";

async function fetchJson(url: string, opts: RequestInit = {}) {
  const res = await fetch(url, opts);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || res.statusText);
  }
  return res.json();
}

export default function DatabasePage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tables, setTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [columns, setColumns] = useState<any[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [limit, setLimit] = useState(100);
  const [offset, setOffset] = useState(0);
  const [insertJson, setInsertJson] = useState("{\n  \"campo\": \"valor\"\n}");
  const [deleteKey, setDeleteKey] = useState("id");
  const [deleteValue, setDeleteValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insertFields, setInsertFields] = useState<Record<string, string>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  const authHeaders = useMemo(() => ({ "x-db-pass": password }), [password]);

  const handleAuth = async () => {
    setError(null);
    try {
      const data = await fetchJson("/api/database", { headers: authHeaders });
      setTables(data.tables || []);
      setAuthed(true);
    } catch (e: any) {
      setAuthed(false);
      setError("Senha incorreta ou acesso negado.");
    }
  };

  const loadTable = async (table: string) => {
    if (!table) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ table, limit: String(limit), offset: String(offset) });
      const data = await fetchJson(`/api/database?${params.toString()}`, { headers: authHeaders });
      setColumns(data.columns || []);
      setRows(data.rows || []);
      setSelectedTable(table);
      // initialize insert fields for editable columns
      const editable = getEditableColumns(data.columns || []);
      const nextFields: Record<string, string> = {};
      editable.forEach((c: any) => { nextFields[c.Field] = ""; });
      setInsertFields(nextFields);
    } catch (e: any) {
      setError(e.message || "Erro ao carregar tabela");
    } finally {
      setLoading(false);
    }
  };

  const handleInsert = async () => {
    if (!selectedTable) return setError("Selecione uma tabela.");
    setError(null);
    try {
      const editable = getEditableColumns(columns);
      const hasNome = editable.some((c) => (c.Field || '').toLowerCase() === 'nome');
      const nomeVal = insertFields['nome']?.trim();
      if (hasNome && !nomeVal) {
        return setError("Informe o nome do item.");
      }

      const row: Record<string, any> = {};
      editable.forEach((c) => {
        const key = c.Field as string;
        const raw = (insertFields[key] ?? '').trim();
        if (raw === '') return; // envia apenas preenchidos
        row[key] = coerceValueByType(raw, c.Type || '');
      });
      if (Object.keys(row).length === 0) return setError("Preencha pelo menos um campo.");

      await fetchJson("/api/database", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ table: selectedTable, row }),
      });
      await loadTable(selectedTable);
    } catch (e: any) {
      setError(e.message || "Erro ao inserir");
    }
  };

  const handleDelete = async () => {
    if (!selectedTable) return setError("Selecione uma tabela.");
    if (!deleteKey || !deleteValue) return setError("Informe chave e valor para deletar.");
    setError(null);
    try {
      await fetchJson("/api/database", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ table: selectedTable, key: deleteKey, value: deleteValue }),
      });
      await loadTable(selectedTable);
    } catch (e: any) {
      setError(e.message || "Erro ao deletar");
    }
  };

  useEffect(() => {
    // if password cached in session storage, try auto auth
    const cached = sessionStorage.getItem("db-pass");
    if (cached) {
      setPassword(cached);
      setAuthed(true);
    }
  }, []);

  useEffect(() => {
    if (authed && password) {
      sessionStorage.setItem("db-pass", password);
      // Auto-carrega lista de tabelas quando autenticado
      (async () => {
        try {
          const data = await fetchJson("/api/database", { headers: authHeaders });
          setTables(data.tables || []);
        } catch (e) {
          // se falhar, volta para tela de login
          setError("Falha ao carregar tabelas. Confirme a senha.");
          setAuthed(false);
        }
      })();
    }
  }, [authed, password]);

  // helpers for columns/inputs
  function isAutoDateColumn(name: string) {
    const n = name.toLowerCase();
    return (
      n.includes('criado') ||
      n.includes('atualizado') ||
      n === 'created_at' ||
      n === 'updated_at' ||
      n === 'timestamp' ||
      n === 'criado_em' ||
      n === 'atualizado_em' ||
      n === 'data_criacao' ||
      n === 'data_atualizacao'
    );
  }

  function getEditableColumns(cols: any[]) {
    return (cols || []).filter((c) => {
      const field = (c.Field || '').toString();
      const extra = (c.Extra || '').toString().toLowerCase();
      const key = (c.Key || '').toString().toLowerCase();
      if (!field) return false;
      if (extra.includes('auto_increment')) return false;
      if (key === 'pri') return false; // não editar chave primária
      if (isAutoDateColumn(field)) return false;
      return true;
    });
  }

  function inputTypeByColumnType(sqlType: string): 'text' | 'number' | 'date' | 'datetime-local' {
    const t = sqlType.toLowerCase();
    if (/(int|decimal|float|double|bigint)/.test(t)) return 'number';
    if (t.startsWith('date') && !t.includes('time')) return 'date';
    if (t.includes('datetime') || t.includes('timestamp')) return 'datetime-local';
    return 'text';
  }

  function coerceValueByType(val: string, sqlType: string) {
    const t = sqlType.toLowerCase();
    if (/(int|decimal|float|double|bigint)/.test(t)) {
      const num = Number(val);
      return isNaN(num) ? null : num;
    }
    return val;
  }

  const renderTable = () => {
    if (!selectedTable) return <div style={{ color: "#aaa" }}>Selecione uma tabela para visualizar.</div>;
    if (rows.length === 0) return <div style={{ color: "#aaa" }}>Nenhum registro.</div>;

    // Ocultar datas automáticas (criado/atualizado) e timestamps técnicos
    const isAutoDateColumn = (name: string) => {
      const n = name.toLowerCase();
      return (
        n.includes('criado') ||
        n.includes('atualizado') ||
        n === 'created_at' ||
        n === 'updated_at' ||
        n === 'timestamp' ||
        n === 'criado_em' ||
        n === 'atualizado_em' ||
        n === 'data_criacao' ||
        n === 'data_atualizacao'
      );
    };

    const visibleColumns = columns.filter((c) => !isAutoDateColumn(c.Field || c.column_name || ''));
    const colCount = visibleColumns.length || 1;
    // Aumentar largura mínima de colunas para melhor visibilidade
    const gridTemplate = `repeat(${colCount}, minmax(200px, 1fr))`;

    return (
      <div className="data-table-wrapper" style={{ 
        overflowX: 'auto',
        overflowY: 'auto',
        maxHeight: '600px',
        border: `2px solid ${yellow}`,
        borderRadius: '8px',
        background: '#0a0a0a'
      }}>
        <div style={{ minWidth: 'min-content' }}>
          <div
            className="table-head"
            style={{
              display: 'grid',
              gridTemplateColumns: gridTemplate,
              gap: 8,
              borderBottom: `2px solid ${yellow}`,
              padding: '12px 8px',
              position: 'sticky',
              top: 0,
              background: '#0a0a0a',
              zIndex: 2,
            }}
          >
            {visibleColumns.map((c) => (
              <div
                key={c.Field}
                className="cell head"
                style={{ 
                  fontWeight: 800, 
                  color: yellow, 
                  whiteSpace: 'nowrap',
                  padding: '8px 12px',
                  textAlign: 'left'
                }}
              >
                {c.Field}
              </div>
            ))}
          </div>
          <div className="table-body" style={{ display: 'grid', gap: 0 }}>
            {rows.length === 0 ? (
              <div style={{ padding: '20px', color: '#888', textAlign: 'center' }}>
                Nenhum registro encontrado
              </div>
            ) : (
              rows.map((r, idx) => (
                <div
                  key={idx}
                  className="table-row"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: gridTemplate,
                    gap: 8,
                    alignItems: 'start',
                    padding: '12px 8px',
                    borderBottom: `1px solid #333`,
                    background: idx % 2 === 0 ? '#0a0a0a' : '#111111'
                  }}
                >
                  {visibleColumns.map((c) => (
                    <div
                      key={c.Field}
                      className="cell"
                      style={{ 
                        fontWeight: 500, 
                        color: '#fff', 
                        wordBreak: 'break-word',
                        padding: '8px 12px',
                        fontSize: '13px',
                        whiteSpace: 'pre-wrap'
                      }}
                    >
                      {formatCell(r[c.Field])}
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: black, color: "#fff", padding: "20px" }}>
      <h1 style={{ color: yellow, marginBottom: 16 }}>Console do Banco de Dados</h1>

      {!authed && (
        <div className="card" style={{ border: `2px solid ${yellow}`, padding: 16, borderRadius: 10, maxWidth: 420 }}>
          <div style={{ marginBottom: 8, fontWeight: 700 }}>Acesso restrito</div>
          <input
            type="password"
            placeholder="Digite a senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
          <button style={buttonPrimary} onClick={handleAuth}>Entrar</button>
          {error && <div style={{ color: "#ff8080", marginTop: 8 }}>{error}</div>}
        </div>
      )}

      {authed && (
        <div className="grid" style={{ display: "grid", gap: 16, gridTemplateColumns: "320px 1fr" }}>
          <div className="sidebar" style={{ border: `2px solid ${yellow}`, borderRadius: 10, padding: 12 }}>
            <div style={{ fontWeight: 800, color: yellow, marginBottom: 8 }}>Tabelas</div>
            <div className="table-list" style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 420, overflow: "auto" }}>
              {tables.map((t) => (
                <button
                  key={t}
                  onClick={() => loadTable(t)}
                  style={{
                    ...buttonGhost,
                    borderColor: selectedTable === t ? yellow : grayBorder,
                    color: selectedTable === t ? yellow : "#fff",
                    textAlign: "left",
                  }}
                >
                  {t}
                </button>
              ))}
              {tables.length === 0 && <div style={{ color: "#aaa" }}>Nenhuma tabela encontrada</div>}
            </div>
          </div>

          <div className="main" style={{ display: "grid", gap: 16 }}>
            <div className="actions" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <label style={{ fontWeight: 700 }}>Limite</label>
                <input type="number" value={limit} min={1} max={1000} onChange={(e) => setLimit(Number(e.target.value))} style={{ ...inputStyle, width: 90 }} />
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <label style={{ fontWeight: 700 }}>Offset</label>
                <input type="number" value={offset} min={0} onChange={(e) => setOffset(Number(e.target.value))} style={{ ...inputStyle, width: 90 }} />
              </div>
              <button style={buttonPrimary} onClick={() => loadTable(selectedTable)} disabled={!selectedTable || loading}>
                {loading ? "Carregando..." : "Recarregar"}
              </button>
            </div>

            <div className="data-card" style={{ border: `2px solid ${yellow}`, borderRadius: 10, padding: 12, minHeight: 260, overflow: 'hidden' }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ fontWeight: 800, color: yellow }}>
                  Dados da tabela: <span style={{ color: '#fff' }}>{selectedTable || "-"}</span> ({rows.length} registros)
                </div>
                {error && <div style={{ color: "#ff8080", fontSize: 12 }}>{error}</div>}
              </div>
              {!selectedTable ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#888' }}>
                  👈 Selecione uma tabela para visualizar dados
                </div>
              ) : (
                renderTable()
              )}
            </div>

            <div className="forms" style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
              <div className="card" style={{ border: `2px solid ${yellow}`, borderRadius: 10, padding: 12 }}>
                <div style={{ fontWeight: 800, color: yellow, marginBottom: 8 }}>Inserir Registro</div>
                {/* Campo principal: nome (se existir) */}
                {getEditableColumns(columns).some((c) => (c.Field || '').toLowerCase() === 'nome') && (
                  <div style={{ marginBottom: 8 }}>
                    <label style={{ fontWeight: 800 }}>Nome do item</label>
                    <input
                      placeholder="Digite o nome"
                      value={insertFields['nome'] || ''}
                      onChange={(e) => setInsertFields((s) => ({ ...s, nome: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                )}
                {/* Botão para alternar campos avançados */}
                <button
                  style={{ ...buttonGhost, borderColor: yellow, color: yellow, marginBottom: 8 }}
                  onClick={() => setShowAdvanced((v) => !v)}
                >
                  {showAdvanced ? 'Esconder campos avançados' : 'Mostrar mais campos'}
                </button>

                {showAdvanced && (
                  <div style={{ display: 'grid', gap: 8 }}>
                    {getEditableColumns(columns).map((c) => {
                      const field = c.Field as string;
                      // já renderizado acima se for nome
                      if ((field || '').toLowerCase() === 'nome') return null;
                      const type = inputTypeByColumnType(c.Type || '');
                      return (
                        <div key={field}>
                          <label style={{ fontWeight: 800 }}>{field}</label>
                          <input
                            type={type}
                            placeholder={field}
                            value={insertFields[field] || ''}
                            onChange={(e) => setInsertFields((s) => ({ ...s, [field]: e.target.value }))}
                            style={inputStyle}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                <button style={buttonPrimary} onClick={handleInsert} disabled={!selectedTable}>Inserir</button>
              </div>

              <div className="card" style={{ border: `2px solid ${yellow}`, borderRadius: 10, padding: 12 }}>
                <div style={{ fontWeight: 800, color: yellow, marginBottom: 8 }}>Delete</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    placeholder="Chave (ex: id)"
                    value={deleteKey}
                    onChange={(e) => setDeleteKey(e.target.value)}
                    style={{ ...inputStyle, width: "40%" }}
                  />
                  <input
                    placeholder="Valor"
                    value={deleteValue}
                    onChange={(e) => setDeleteValue(e.target.value)}
                    style={{ ...inputStyle, width: "60%" }}
                  />
                </div>
                <button style={buttonDanger} onClick={handleDelete} disabled={!selectedTable}>Deletar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatCell(value: any) {
  if (value === null || typeof value === "undefined") return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

const inputStyle: React.CSSProperties = {
  background: "#111",
  border: `1px solid ${yellow}`,
  color: "#fff",
  borderRadius: 6,
  padding: "8px 10px",
  fontSize: 14,
  width: "100%",
  outline: "none",
};

const buttonPrimary: React.CSSProperties = {
  background: yellow,
  color: black,
  border: `2px solid ${black}`,
  borderRadius: 8,
  padding: "10px 14px",
  fontWeight: 800,
  cursor: "pointer",
  textTransform: "uppercase",
  letterSpacing: 0.3,
  marginTop: 8,
};

const buttonDanger: React.CSSProperties = {
  background: "#900",
  color: "#fff",
  border: `2px solid ${yellow}`,
  borderRadius: 8,
  padding: "10px 14px",
  fontWeight: 800,
  cursor: "pointer",
  textTransform: "uppercase",
  letterSpacing: 0.3,
  marginTop: 10,
};

const buttonGhost: React.CSSProperties = {
  background: "#0b0b0b",
  border: `2px solid ${grayBorder}`,
  color: "#fff",
  borderRadius: 8,
  padding: "10px 12px",
  fontWeight: 700,
  cursor: "pointer",
};
