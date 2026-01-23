'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  ReferenceLine
} from 'recharts';

const MESES = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

const ANO_ATUAL = 2026;

// Função para obter a URL base da API dinamicamente
function getApiUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const port = 5000;
    
    // Se for localhost, usa localhost:5000
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://localhost:5000';
    }
    
    // Se for acessado por IP ou domínio, usa o mesmo host na porta 5000
    return `http://${host}:${port}`;
  }
  
  return 'http://localhost:5000';
}

export default function MetasPage() {
  const router = useRouter();
  const [metas, setMetas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editandoModal, setEditandoModal] = useState(false);
  const [editValues, setEditValues] = useState<any>({});

  // Carregar metas
  useEffect(() => {
    loadMetas();
  }, []);

  const loadMetas = async () => {
    try {
      setLoading(true);
      const apiUrl = getApiUrl();
      const res = await fetch(`${apiUrl}/api/metas/${ANO_ATUAL}`);
      const data = await res.json();
      if (data.success) {
        setMetas(data.metas);
      }
    } catch (error) {
      console.error('Erro ao carregar metas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAbrirModal = () => {
    const valuesMap: any = {};
    metas.forEach(meta => {
      valuesMap[meta.id] = {
        estimado: meta.percentual_estimado,
        atual: meta.percentual_atual
      };
    });
    setEditValues(valuesMap);
    setEditandoModal(true);
  };

  const handleSalvarTodas = async () => {
    try {
      let todasSalvas = true;
      const apiUrl = getApiUrl();
      
      for (const meta of metas) {
        const valores = editValues[meta.id];
        if (valores) {
          const res = await fetch(`${apiUrl}/api/metas/${meta.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              percentual_estimado: valores.estimado,
              percentual_atual: valores.atual
            })
          });
          
          if (!res.ok) {
            todasSalvas = false;
          }
        }
      }

      if (todasSalvas) {
        setEditandoModal(false);
        loadMetas();
        alert('✅ Todas as metas foram atualizadas com sucesso!');
      } else {
        alert('⚠️ Algumas metas não foram salvas corretamente');
      }
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('❌ Erro ao salvar as metas');
    }
  };

  // Preparar dados para gráfico
  const graficoData = metas.map(meta => ({
    mes: MESES[meta.mes - 1],
    Estimado: meta.percentual_estimado,
    Atual: meta.percentual_atual,
    EstimadoRef: meta.percentual_estimado
  }));

  const yellow = '#f0c22b';
  const black = '#000';

  // Função customizada para renderizar a barra Atual com cor dinâmica
  const CustomBar = (props: any) => {
    const { fill, x, y, width, height, payload } = props;
    
    if (!payload || payload.Estimado === 0) {
      return <rect x={x} y={y} width={width} height={height} fill="#4A90E2" />;
    }

    let cor = '#4A90E2';
    const percentagem = (payload.Atual / payload.Estimado) * 100;
    if (payload.Atual > 0) {
      if (percentagem < 50) cor = '#FF6B6B'; // Vermelho
      else if (percentagem < 75) cor = '#FFA500'; // Laranja
      else if (percentagem < 100) cor = '#FFD700'; // Amarelo
      else cor = '#4CAF50'; // Verde
    }

    return <rect x={x} y={y} width={width} height={height} fill={cor} />;
  };

  // Componente customizado para renderizar label da barra Estimado (Verde)
  const CustomLabelEstimado = (props: any) => {
    const { x, y, width, height, value } = props;
    
    const textX = x + width / 2;
    const textY = y - 8;
    
    return (
      <text
        x={textX}
        y={textY}
        textAnchor="middle"
        fill="#4CAF50"
        fontSize={12}
        fontWeight="bold"
      >
        {`${Number(value).toFixed(2)}%`}
      </text>
    );
  };

  // Componente customizado para renderizar label da barra Atual (Cor dinâmica)
  const CustomLabelAtual = (props: any) => {
    const { x, y, width, height, value } = props;
    
    // Determinar cor do valor baseado no valor
    let corValor = '#4A90E2';
    if (value > 0) {
      if (value < 50) corValor = '#FF6B6B';
      else if (value < 75) corValor = '#FFA500';
      else if (value < 100) corValor = '#FFD700';
      else corValor = '#4CAF50';
    }
    
    const textX = x + width / 2;
    const textY = y - 8;
    
    return (
      <text
        x={textX}
        y={textY}
        textAnchor="middle"
        fill={corValor}
        fontSize={12}
        fontWeight="bold"
      >
        {`${Number(value).toFixed(2)}%`}
      </text>
    );
  };

  return (
    <div
      style={{
        background: black,
        color: '#fff',
        minHeight: '100vh',
        maxHeight: '100vh',
        overflow: 'hidden',
        padding: '16px 16px 12px',
        fontFamily: 'Arial, sans-serif',
        boxSizing: 'border-box'
      }}
    >
      {/* HEADER / LOGO */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '12px',
          paddingBottom: '8px',
          borderBottom: `2px solid ${yellow}`,
          flexWrap: 'wrap'
        }}
      >
        <img
          src="/img_base/logo_amparo.png"
          alt="Logo"
          style={{ height: '48px', objectFit: 'contain', display: 'block' }}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
          <h1 style={{ fontSize: '28px', color: yellow, margin: 0, textAlign: 'left', whiteSpace: 'nowrap' }}>📊 ACOMPANHAMENTO DE METAS - {ANO_ATUAL}</h1>
          <p style={{ fontSize: '12px', color: '#ccc', margin: 0, textAlign: 'left' }}>Evolução mensal dos percentuais estimado e atingido</p>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', fontSize: '18px' }}>
          ⏳ Carregando dados...
        </div>
      ) : (
        <>
          {/* GRÁFICO */}
          <div style={{
            background: '#1a1a1a',
            border: `2px solid ${yellow}`,
            borderRadius: '8px',
            padding: '16px 12px',
            marginBottom: '16px',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
            width: '90%',
            height: '80vh',
            margin: '0 auto 16px',
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <h2 style={{ color: yellow, marginTop: 0, marginBottom: '12px', textAlign: 'center', fontSize: '18px', flexShrink: 0 }}>
              📈 Gráfico Comparativo
            </h2>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={graficoData}
                margin={{ top: 20, right: 30, left: 0, bottom: 80 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                <XAxis dataKey="mes" stroke="#999" />
                <YAxis stroke="#999" domain={[0, 150]} ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150]} />
                <Tooltip
                  contentStyle={{
                    background: '#333',
                    border: `1px solid ${yellow}`,
                    borderRadius: '4px',
                    color: '#fff'
                  }}
                  labelStyle={{ color: yellow }}
                />
                {/* Linha de referência em 100% - Amarela sólida */}
                <ReferenceLine 
                  y={100} 
                  stroke={yellow} 
                  strokeWidth={2}
                  label={{ value: '100%', position: 'right', fill: yellow, fontSize: 12 }}
                />
                {/* Barra Estimado - Verde semitransparente */}
                <Bar dataKey="Estimado" fill="#4CAF50" radius={[8, 8, 0, 0]} opacity={0.5} label={<CustomLabelEstimado />} />
                {/* Barra Atual - Cor dinâmica baseada no Estimado */}
                <Bar dataKey="Atual" shape={<CustomBar />} radius={[8, 8, 0, 0]} label={<CustomLabelAtual />} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* TABELA RESUMIDA COM DADOS POR COLUNA (MÊS) */}
          <div style={{
            background: '#1a1a1a',
            border: `2px solid ${yellow}`,
            borderRadius: '8px',
            padding: '16px 12px',
            marginBottom: '8px',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
            overflow: 'hidden'
          }}>
            <h2 style={{ color: yellow, marginTop: 0, marginBottom: '12px', textAlign: 'center', fontSize: '18px' }}>
              📋 Resumo Mensal
            </h2>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              tableLayout: 'fixed'
            }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${yellow}` }}>
                  <th style={{
                    padding: '8px',
                    textAlign: 'left',
                    color: yellow,
                    fontWeight: 'bold',
                    fontSize: '11px',
                    background: '#0d0d0d'
                  }}>
                    MÉTRICA
                  </th>
                  {metas.map((meta, idx) => (
                    <th
                      key={meta.id}
                      style={{
                        padding: '8px',
                        textAlign: 'center',
                        color: yellow,
                        fontWeight: 'bold',
                        fontSize: '11px',
                        background: idx % 2 === 0 ? '#0d0d0d' : '#1a1a1a',
                        borderRight: '1px solid #333'
                      }}
                    >
                      {MESES[meta.mes - 1]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* LINHA: ESTIMADO */}
                <tr style={{ borderBottom: '1px solid #333' }}>
                  <td style={{
                    padding: '8px',
                    color: '#4CAF50',
                    fontWeight: 'bold',
                    fontSize: '11px'
                  }}>
                    📌 Estimado
                  </td>
                  {metas.map((meta, idx) => (
                    <td
                      key={`est-${meta.id}`}
                      style={{
                        padding: '8px',
                        textAlign: 'center',
                        color: '#4CAF50',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        background: idx % 2 === 0 ? '#242424' : '#1a1a1a',
                        borderRight: '1px solid #333'
                      }}
                    >
                      {meta.percentual_estimado}%
                    </td>
                  ))}
                </tr>

                {/* LINHA: ATUAL */}
                <tr>
                  <td style={{
                    padding: '8px',
                    color: '#FFA500',
                    fontWeight: 'bold',
                    fontSize: '11px'
                  }}>
                    📈 Atual
                  </td>
                  {metas.map((meta, idx) => {
                    const percentagem = meta.percentual_estimado > 0
                      ? (meta.percentual_atual / meta.percentual_estimado) * 100
                      : 0;
                    let cor = '#4A90E2';
                    if (meta.percentual_atual > 0) {
                      if (percentagem < 50) cor = '#FF6B6B';
                      else if (percentagem < 75) cor = '#FFA500';
                      else if (percentagem < 100) cor = '#FFD700';
                      else cor = '#4CAF50';
                    }

                    return (
                      <td
                        key={`atual-${meta.id}`}
                        style={{
                          padding: '8px',
                          textAlign: 'center',
                          color: cor,
                          fontSize: '11px',
                          fontWeight: 'bold',
                          background: idx % 2 === 0 ? '#242424' : '#1a1a1a',
                          borderRight: '1px solid #333'
                        }}
                      >
                        {meta.percentual_atual}%
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>

          {/* BOTÃO EDITAR - FIXO NA BASE */}
          <div style={{
            position: 'fixed',
            bottom: '0',
            left: '0',
            right: '0',
            background: black,
            padding: '10px',
            borderTop: `1px solid ${yellow}`,
            textAlign: 'center',
            display: 'flex',
            gap: '10px',
            justifyContent: 'center'
          }}>
            <button
              onClick={handleAbrirModal}
              style={{
                padding: '10px 22px',
                background: yellow,
                color: black,
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 'bold',
                transition: 'opacity 0.3s'
              }}
              onMouseOver={(e) => (e.currentTarget.style.opacity = '0.8')}
              onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
            >
              ✏️ Editar Metas
            </button>
            <button
              onClick={() => router.push('/')}
              style={{
                padding: '10px 22px',
                background: '#666',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 'bold',
                transition: 'opacity 0.3s'
              }}
              onMouseOver={(e) => (e.currentTarget.style.opacity = '0.8')}
              onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
            >
              ← Voltar
            </button>
          </div>
        </>
      )}

      {/* MODAL DE EDIÇÃO */}
      {editandoModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: '#1a1a1a',
            border: `3px solid ${yellow}`,
            borderRadius: '8px',
            padding: '30px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8)'
          }}>
            <h2 style={{ color: yellow, marginTop: 0, marginBottom: '30px', textAlign: 'center' }}>
              ✏️ EDITAR METAS DE {ANO_ATUAL}
            </h2>

            {/* FORMULÁRIO DE EDIÇÃO */}
            <div style={{ display: 'grid', gap: '20px' }}>
              {metas.map((meta) => {
                const mesPorExtenso = MESES[meta.mes - 1];
                const valores = editValues[meta.id] || { estimado: 0, atual: 0 };

                return (
                  <div
                    key={meta.id}
                    style={{
                      background: '#242424',
                      border: `1px solid #444`,
                      borderRadius: '6px',
                      padding: '15px',
                      display: 'grid',
                      gridTemplateColumns: '100px 1fr 1fr',
                      gap: '12px',
                      alignItems: 'center'
                    }}
                  >
                    {/* MÊS */}
                    <div style={{
                      color: yellow,
                      fontWeight: 'bold',
                      fontSize: '14px'
                    }}>
                      {mesPorExtenso.toUpperCase()}
                    </div>

                    {/* INPUT ESTIMADO */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '11px', color: '#999' }}>📌 Estimado %</label>
                      <input
                        type="number"
                        min="0"
                        max="200"
                        value={valores.estimado}
                        onChange={(e) => {
                          setEditValues({
                            ...editValues,
                            [meta.id]: {
                              ...valores,
                              estimado: Number(e.target.value)
                            }
                          });
                        }}
                        style={{
                          padding: '8px 10px',
                          background: '#333',
                          color: '#4CAF50',
                          border: `1px solid #4CAF50`,
                          borderRadius: '4px',
                          fontSize: '13px',
                          fontWeight: 'bold',
                          textAlign: 'center'
                        }}
                      />
                    </div>

                    {/* INPUT ATUAL */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '11px', color: '#999' }}>📈 Atual %</label>
                      <input
                        type="number"
                        min="0"
                        max="200"
                        value={valores.atual}
                        onChange={(e) => {
                          setEditValues({
                            ...editValues,
                            [meta.id]: {
                              ...valores,
                              atual: Number(e.target.value)
                            }
                          });
                        }}
                        style={{
                          padding: '8px 10px',
                          background: '#333',
                          color: '#FFA500',
                          border: `1px solid #FFA500`,
                          borderRadius: '4px',
                          fontSize: '13px',
                          fontWeight: 'bold',
                          textAlign: 'center'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* BOTÕES DO MODAL */}
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center',
              marginTop: '30px'
            }}>
              <button
                onClick={handleSalvarTodas}
                style={{
                  padding: '10px 25px',
                  background: '#4CAF50',
                  color: black,
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  transition: 'opacity 0.3s'
                }}
                onMouseOver={(e) => (e.currentTarget.style.opacity = '0.8')}
                onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
              >
                ✅ Salvar Tudo
              </button>
              <button
                onClick={() => setEditandoModal(false)}
                style={{
                  padding: '10px 25px',
                  background: '#666',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  transition: 'opacity 0.3s'
                }}
                onMouseOver={(e) => (e.currentTarget.style.opacity = '0.8')}
                onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
              >
                ❌ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
