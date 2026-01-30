"use client";
import React, { useState, useEffect } from 'react';

interface Foto {
  id: string;
  titulo: string;
  url: string;
  annotated?: string;
  anotacoes?: any; // JSON das anotações do Fabric.js
}

interface Servico {
  id: string;
  nome: string;
  fotos: Foto[];
  observacoes: string;
}

interface GerenciadorServicosProps {
  servicosProp?: Servico[];
  onServicosSave?: (servicos: Servico[]) => void;
  yellow: string;
  black: string;
  onEditarFoto?: (servicoId: string, fotoId: string) => void;
}

export default function GerenciadorServicos({
  servicosProp = [],
  onServicosSave,
  yellow,
  black,
  onEditarFoto
}: GerenciadorServicosProps) {
  const [servicos, setServicos] = useState<Servico[]>(servicosProp);
  const [servicoAtivo, setServicoAtivo] = useState<string>(servicos[0]?.id || '');
  const [editandoNome, setEditandoNome] = useState<string | null>(null);

  // Sincronizar com as mudanças do prop (quando anotações são salvas)
  useEffect(() => {
    console.log('📦 GerenciadorServicos recebeu novo servicosProp');
    
    // Garantir que cada serviço tem um ID único
    const servicosComId = servicosProp.map((s, idx) => ({
      ...s,
      id: s.id || `servico_${Date.now()}_${idx}`
    }));
    
    setServicos(servicosComId);
    if (!servicoAtivo && servicosComId.length > 0) {
      setServicoAtivo(servicosComId[0].id);
    }
  }, [servicosProp]);

  const adicionarServico = () => {
    const novoId = `servico_${Date.now()}`;
    const novoServico: Servico = {
      id: novoId,
      nome: `Serviço ${servicos.length + 1}`,
      fotos: [],
      observacoes: ''
    };
    
    const novosServicos = [...servicos, novoServico];
    setServicos(novosServicos);
    setServicoAtivo(novoId);
    onServicosSave?.(novosServicos);
  };

  const atualizarNomeServico = (servicoId: string, novoNome: string) => {
    const novosServicos = servicos.map(s =>
      s.id === servicoId ? { ...s, nome: novoNome } : s
    );
    setServicos(novosServicos);
    setEditandoNome(null);
    onServicosSave?.(novosServicos);
  };

  const atualizarObservacoes = (servicoId: string, observacoes: string) => {
    const novosServicos = servicos.map(s =>
      s.id === servicoId ? { ...s, observacoes } : s
    );
    setServicos(novosServicos);
    onServicosSave?.(novosServicos);
  };

  const adicionarFoto = (servicoId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const fotoId = `foto_${Date.now()}_${Math.random()}`;
        const base64 = event.target?.result as string;
        const novaFoto: Foto = {
          id: fotoId,
          titulo: file.name,
          url: base64,
          original: base64 // <- garantir que o backend sempre recebe 'original'
        };

        const novosServicos = servicos.map(s =>
          s.id === servicoId
            ? { ...s, fotos: [...s.fotos, novaFoto] }
            : s
        );
        setServicos(novosServicos);
        onServicosSave?.(novosServicos);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const deletarFoto = (servicoId: string, fotoId: string) => {
    const novosServicos = servicos.map(s =>
      s.id === servicoId
        ? { ...s, fotos: s.fotos.filter(f => f.id !== fotoId) }
        : s
    );
    setServicos(novosServicos);
    onServicosSave?.(novosServicos);
  };

  const deletarServico = (servicoId: string) => {
    if (!confirm('Deletar este serviço e todas suas fotos?')) return;
    
    const novosServicos = servicos.filter(s => s.id !== servicoId);
    setServicos(novosServicos);
    
    if (servicoAtivo === servicoId) {
      setServicoAtivo(novosServicos[0]?.id || '');
    }
    
    onServicosSave?.(novosServicos);
  };

  const servicoAtualSelecionado = servicos.find(s => s.id === servicoAtivo);

  return (
    <div>
      {/* Abas/Índice de Serviços */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 20,
        borderBottom: `3px solid ${yellow}`,
        paddingBottom: 12,
      }}>
        {servicos.map((servico, idx) => (
          <div
            key={servico.id}
            onClick={() => setServicoAtivo(servico.id)}
            style={{
              background: servicoAtivo === servico.id ? yellow : '#333',
              color: servicoAtivo === servico.id ? black : '#fff',
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span>{idx + 1}. {servico.nome}</span>
            {servicoAtivo === servico.id && servico.fotos && servico.fotos.length > 0 && (
              <span style={{ fontSize: '12px' }}>({servico.fotos.length} fotos)</span>
            )}
          </div>
        ))}

        <button
          onClick={adicionarServico}
          style={{
            background: yellow,
            color: black,
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          ➕ Novo Serviço
        </button>
      </div>

      {/* Conteúdo do Serviço Ativo */}
      {servicoAtualSelecionado && (
        <div style={{
          background: '#1a1a1a',
          border: `2px solid ${yellow}`,
          borderRadius: 12,
          padding: 20,
        }}>
          {/* Editar Nome do Serviço */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: yellow, fontWeight: 'bold', marginBottom: 8, display: 'block' }}>
              Nome do Serviço
            </label>
            {editandoNome === servicoAtualSelecionado.id ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  autoFocus
                  type="text"
                  value={servicoAtualSelecionado.nome || ''}
                  onChange={(e) => {
                    const novosServicos = servicos.map(s =>
                      s.id === servicoAtualSelecionado.id
                        ? { ...s, nome: e.target.value }
                        : s
                    );
                    setServicos(novosServicos);
                  }}
                  style={{
                    flex: 1,
                    background: '#111',
                    border: `2px solid ${yellow}`,
                    color: '#fff',
                    borderRadius: 6,
                    padding: '10px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                  }}
                />
                <button
                  onClick={() => {
                    atualizarNomeServico(servicoAtualSelecionado.id, servicoAtualSelecionado.nome);
                  }}
                  style={{
                    background: yellow,
                    color: black,
                    border: 'none',
                    borderRadius: 6,
                    padding: '10px 16px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  ✓ Confirmar
                </button>
                <button
                  onClick={() => setEditandoNome(null)}
                  style={{
                    background: '#666',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    padding: '10px 16px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  ✕ Cancelar
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold' }}>
                  {servicoAtualSelecionado.nome}
                </span>
                <button
                  onClick={() => setEditandoNome(servicoAtualSelecionado.id)}
                  style={{
                    background: '#666',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    padding: '6px 12px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => deletarServico(servicoAtualSelecionado.id)}
                  style={{
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    padding: '6px 12px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                >
                  🗑️ Deletar
                </button>
              </div>
            )}
          </div>

          {/* Upload de Fotos */}
          <div style={{ marginBottom: 20 }}>
            <label style={{
              display: 'inline-block',
              background: yellow,
              color: black,
              padding: '10px 20px',
              borderRadius: 8,
              fontWeight: 'bold',
              cursor: 'pointer',
              marginBottom: 12,
            }}>
              📤 Adicionar Fotos
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => adicionarFoto(servicoAtualSelecionado.id, e)}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          {/* Grid de Fotos */}
          {servicoAtualSelecionado.fotos.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '30px',
              color: '#999',
              border: `2px dashed ${yellow}`,
              borderRadius: 8,
              marginBottom: 20,
            }}>
              Nenhuma foto adicionada. Clique em "Adicionar Fotos" para começar.
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: 16,
              marginBottom: 20,
            }}>
              {servicoAtualSelecionado.fotos.map((foto, fIdx) => (
                <div key={foto.id || `foto-${fIdx}`} style={{
                  background: '#111',
                  border: `2px solid ${yellow}`,
                  borderRadius: 8,
                  overflow: 'hidden',
                }}>
                  {/* Preview */}
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    height: 150,
                    overflow: 'hidden',
                    background: '#000',
                  }}>
                    <img
                      src={foto.annotated || foto.original || foto.url}
                      alt={foto.titulo}x
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                    {foto.annotated && (
                      <div style={{
                        position: 'absolute',
                        top: 5,
                        right: 5,
                        background: yellow,
                        color: black,
                        padding: '4px 8px',
                        borderRadius: 4,
                        fontSize: '11px',
                        fontWeight: 'bold',
                      }}>
                        ✓ Anotada
                      </div>
                    )}
                  </div>

                  {/* Título */}
                  <div style={{ padding: '10px' }}>
                    <input
                      type="text"
                      value={foto.titulo}
                      onChange={(e) => {
                        const novosServicos = servicos.map(s =>
                          s.id === servicoAtualSelecionado.id
                            ? {
                                ...s,
                                fotos: s.fotos.map(f =>
                                  f.id === foto.id ? { ...f, titulo: e.target.value } : f
                                )
                              }
                            : s
                        );
                        setServicos(novosServicos);
                      }}
                      placeholder="Título da foto..."
                      style={{
                        width: '100%',
                        background: '#222',
                        border: `1px solid ${yellow}`,
                        color: '#fff',
                        borderRadius: 4,
                        padding: '6px',
                        marginBottom: 8,
                        fontWeight: 'bold',
                        fontSize: '12px',
                      }}
                    />

                    {/* Botões */}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => {
                          console.log('Clicou em Anotar:', {
                            servicoId: servicoAtualSelecionado.id,
                            fotoId: foto.id,
                            url: foto.url ? foto.url.substring(0, 50) + '...' : 'SEM URL',
                          });
                          onEditarFoto?.(servicoAtualSelecionado.id, foto.id);
                        }}
                        style={{
                          flex: 1,
                          background: yellow,
                          color: black,
                          border: 'none',
                          borderRadius: 4,
                          padding: '6px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        ✏️ Anotar
                      </button>
                      <button
                        onClick={() => deletarFoto(servicoAtualSelecionado.id, foto.id)}
                        style={{
                          background: '#ef4444',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 4,
                          padding: '6px 8px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Observações */}
          <div>
            <label style={{ color: yellow, fontWeight: 'bold', marginBottom: 8, display: 'block' }}>
              Observações do Serviço
            </label>
            <textarea
              value={servicoAtualSelecionado.observacoes}
              onChange={(e) => atualizarObservacoes(servicoAtualSelecionado.id, e.target.value)}
              placeholder="Adicione observações sobre este serviço..."
              rows={4}
              style={{
                width: '100%',
                background: '#111',
                border: `1px solid ${yellow}`,
                color: '#fff',
                borderRadius: 6,
                padding: '10px',
                fontFamily: 'inherit',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
