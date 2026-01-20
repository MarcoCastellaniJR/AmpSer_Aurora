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

  const isActive = (path: string) => pathname === path || pathname.startsWith(path);
  const isRelatoriosPage = pathname?.startsWith("/RELATORIOS");
  const currentRelatorioId = isRelatoriosPage ? (searchParams?.get("id") || "") : "";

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

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Relatório Técnico", href: "/RELATORIOS" },
    { label: "Chat", href: "/CHAT" },
    { label: "Pedidos", href: "/PEDIDOS_COMPRA" },
    { label: "ERP", href: "/ERP" },
    { label: "OS", href: "/ADD_OS" },
  ];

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
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
