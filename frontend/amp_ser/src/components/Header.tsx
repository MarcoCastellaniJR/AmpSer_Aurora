"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export default function Header() {
  const yellow = "#f0c22b";
  const black = "#000";
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [relatoriosLista, setRelatoriosLista] = useState<Array<any>>([]);
  const [carregandoRelatorios, setCarregandoRelatorios] = useState(false);
  const [usuarioLogado, setUsuarioLogado] = useState<string>("");
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [showRelatorioMenu, setShowRelatorioMenu] = useState(false);

  // Flag para ocultar header nas telas de metas (visualização)
  const hideHeader = pathname?.startsWith('/META');

  const isActive = (path: string) => pathname === path || pathname.startsWith(path);
  const isRelatoriosPage = pathname === "/RELATORIOS" || pathname?.startsWith("/RELATORIOS?");
  const currentRelatorioId = isRelatoriosPage ? (searchParams?.get("id") || "") : "";

  useEffect(() => {
    // Obter nome do usuário logado do localStorage
    if (typeof window !== 'undefined') {
      const nome = localStorage.getItem('chatNome') || '';
      setUsuarioLogado(nome);
      // Verificar se é usuário admin (Matheus ou Castellani)
      setIsAdminUser(nome.toLowerCase() === 'matheus' || nome.toLowerCase() === 'castellani');
    }
  }, []);

  useEffect(() => {
    if (!isRelatoriosPage) {
      setRelatoriosLista([]);
      return;
    }

    const loadRelatoriosAtivos = async () => {
      setCarregandoRelatorios(true);
      try {
        const res = await fetch("/api/relatorios");
        if (!res.ok) return;
        const data = await res.json();
        const arr = Array.isArray(data) ? data : [];
        const ativos = arr.filter((r: any) => {
          const statusOs = (r.os_status || r.status || "").toString().toLowerCase();
          const ativo = r.relatorio_ativo ?? r.ativo ?? 1;
          return statusOs === "ativa" && ativo !== 0;
        });
        setRelatoriosLista(ativos);
      } catch (e) {
        console.error("Erro ao carregar relatórios", e);
      } finally {
        setCarregandoRelatorios(false);
      }
    };

    loadRelatoriosAtivos();
  }, [isRelatoriosPage]);

  const relatorioTypes = [
    { label: "📋 Técnico", href: "/RELATORIOS", active: true },
    { label: "📸 Entrada", href: "/RelatorioIMG", active: true },
    { label: "📊 Geral", href: "/RelatorioGeral", active: false },
  ];

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Chat", href: "/CHAT" },
    { label: "Pedidos", href: "/PEDIDOS_COMPRA" },
    { label: "ERP", href: "/ERP" },
    { label: "OS", href: "/ADD_OS" },
    { label: "Orçamentos", href: "/ORCAMENTOS" },
    ...(isAdminUser ? [{ label: "🔧 POP", href: "/POP" }] : []),
  ];

  if (hideHeader) {
    return null;
  }

  return (
    <div style={{ background: black, width: "100%", position: "sticky", top: 0, zIndex: 1000 }}>
      {/* Logo Centralizada */}
      <div style={{ display: "flex", justifyContent: "center", padding: "15px", background: black }}>
        <Link href="/">
          <img 
            src="/img_base/logo_amparo.png" 
            alt="Amparo Service" 
            style={{ maxHeight: "80px", width: "auto", cursor: "pointer" }}
          />
        </Link>
      </div>

      {/* Barra de Navegação */}
      <nav
        style={{
          display: "flex",
          gap: 10,
          padding: "12px 16px",
          background: yellow,
          justifyContent: "center",
          flexWrap: "wrap",
          marginBottom: 0,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          {/* Botão de Relatórios com Dropdown */}
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setShowRelatorioMenu(!showRelatorioMenu)}
              style={{
                padding: "10px 18px",
                background: isRelatoriosPage ? black : yellow,
                color: isRelatoriosPage ? yellow : black,
                border: `2px solid ${black}`,
                borderRadius: 8,
                fontWeight: 900,
                cursor: "pointer",
                fontSize: "13px",
                transition: "all 0.3s ease",
              }}
            >
              📑 Relatórios ▼
            </button>

            {/* Menu Dropdown */}
            {showRelatorioMenu && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  background: yellow,
                  border: `2px solid ${black}`,
                  borderRadius: 8,
                  marginTop: 4,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                  zIndex: 1001,
                  minWidth: 180,
                  overflow: "hidden",
                }}
              >
                {relatorioTypes.map((tipo) => (
                  <button
                    key={tipo.href}
                    onClick={() => {
                      if (tipo.active) {
                        window.location.href = tipo.href;
                        setShowRelatorioMenu(false);
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 16px",
                      background: tipo.active ? black : "#e8b820",
                      color: tipo.active ? yellow : black,
                      border: "none",
                      borderBottom: tipo.href !== relatorioTypes[relatorioTypes.length - 1].href ? `1px solid ${black}` : "none",
                      cursor: tipo.active ? "pointer" : "not-allowed",
                      fontSize: "12px",
                      fontWeight: 600,
                      textAlign: "left",
                      opacity: tipo.active ? 1 : 0.5,
                      transition: "all 0.2s ease",
                    }}
                    disabled={!tipo.active}
                  >
                    {tipo.label}
                    {!tipo.active && " (em breve)"}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Outros botões de navegação */}
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>
              <button
                type="button"
                style={{
                  padding: "10px 18px",
                  background: isActive(item.href) ? black : yellow,
                  color: isActive(item.href) ? yellow : black,
                  border: `2px solid ${black}`,
                  borderRadius: 8,
                  fontWeight: 900,
                  cursor: "pointer",
                  fontSize: "13px",
                  transition: "all 0.3s ease",
                }}
              >
                {item.label}
              </button>
            </Link>
          ))}
        </div>

        {isRelatoriosPage && (
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: black,
              border: `2px solid ${black}`,
              borderRadius: 10,
              padding: "8px 10px",
              minWidth: 260,
              maxWidth: "40vw",
              boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
            }}
          >
            <span style={{ color: yellow, fontWeight: 900, whiteSpace: "nowrap" }}>Relatórios (OS ativa)</span>
            <select
              style={{
                background: "#161616",
                color: "#fff",
                border: `1px solid ${yellow}`,
                borderRadius: 6,
                padding: "6px 10px",
                maxWidth: "22vw",
                minWidth: 160,
              }}
              onChange={(e) => {
                const id = e.target.value;
                if (id) {
                  window.location.href = `/RELATORIOS?id=${id}`;
                }
              }}
              value={currentRelatorioId || ""}
            >
              <option value="" disabled>
                {carregandoRelatorios ? "Carregando..." : "Selecione"}
              </option>
              {!carregandoRelatorios && relatoriosLista.length === 0 && (
                <option value="" disabled>Nenhum relatório ativo</option>
              )}
              {!carregandoRelatorios &&
                relatoriosLista.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.os_nome || r.codigo_os || `Relatório #${r.id}`}
                  </option>
                ))}
            </select>
          </div>
        )}
      </nav>
    </div>
  );
}
