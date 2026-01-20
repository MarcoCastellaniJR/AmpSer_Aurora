"use client";
import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';

const STATUS_OPTIONS = ['aguardando','cotado','pedido','entregue','nao tem'];

export default function PedidosCompraPage(){
  const search = useSearchParams();
  const router = useRouter();
  const osIdParam = search.get('osId');
  const [osId, setOsId] = useState<number | null>(osIdParam ? Number(osIdParam) : null);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [pedidoSelecionado, setPedidoSelecionado] = useState<number | null>(null);

  const loadPedidos = async () => {
    try {
      // Carrega TODOS os pedidos para listar no seletor
      const r = await fetch(`/api/pedidos-compra`);
      if (!r.ok) return;
      const data = await r.json();
      console.log('📦 Pedidos carregados (tabela):');
      console.table(data.map((p: any) => ({ 
        id: p.id, 
        os_id: p.os_id, 
        os_codigo: p.os_codigo,
        'EXIBIÇÃO': p.os_codigo || p.os_id || p.id
      })));
      setPedidos(data || []);
      // Auto-seleciona o primeiro pedido quando a lista é carregada
      if (data && data.length > 0 && pedidoSelecionado === null) {
        setPedidoSelecionado(data[0].id);
      }
    } catch(e){ console.error(e); }
  };

  useEffect(()=>{ loadPedidos(); }, []);

  const handleImportExcel = async (event: React.ChangeEvent<HTMLInputElement>) => {
    alert('Selecione um pedido para importar os itens.');
  };

  // Filtrar para mostrar apenas o pedido selecionado
  const pedidosFiltrados = pedidoSelecionado 
    ? pedidos.filter(p => p.id === pedidoSelecionado)
    : pedidos;

  const yellow = '#f0c22b';

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'grid', gap: 8, maxWidth: 900 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button 
            onClick={() => router.back()}
            style={{
              color: yellow,
              fontWeight: 700,
              padding: '8px 14px',
              border: `3px solid ${yellow}`,
              borderRadius: 8,
              background: '#000',
              cursor: 'pointer',
              fontSize: 14
            }}
          >
            Voltar
          </button>
        </div>

        {/* Seletor de Pedido */}
        {pedidos.length > 0 && (
          <div style={{
            background: '#f0c22b',
            border: '3px solid #f0c22b',
            borderRadius: 8,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 8
          }}>
            <label style={{ fontWeight: 700, fontSize: 16, color: '#000' }}>
              Pedido em Edição:
            </label>
            <select
              value={pedidoSelecionado || ''}
              onChange={(e) => setPedidoSelecionado(Number(e.target.value))}
              style={{
                padding: '8px 12px',
                fontSize: 16,
                fontWeight: 700,
                border: '2px solid #000',
                borderRadius: 6,
                background: '#fff',
                color: '#000',
                cursor: 'pointer',
                minWidth: 150
              }}
            >
              {pedidos.map((p: any) => (
                <option key={p.id} value={p.id}>
                  Pedido {p.os_codigo || p.os_id || p.id}
                </option>
              ))}
            </select>
            <span style={{ fontSize: 14, color: '#000', marginLeft: 8 }}>
              ({pedidos.length} pedido{pedidos.length !== 1 ? 's' : ''} disponível{pedidos.length !== 1 ? 'is' : ''})
            </span>
          </div>
        )}

        <div>
          {pedidos.length === 0 && <div>Nenhum pedido encontrado</div>}
          {pedidosFiltrados.map((p: any) => (
            <PedidoCard key={p.id} pedido={p} osId={osId} onChange={loadPedidos} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PedidoCard({ pedido, osId, onChange }: { pedido:any; osId: number | null; onChange: ()=>void }){
  const [itens, setItens] = useState<any[]>([]);
  const [descricao, setDescricao] = useState('');
  const [nomeItem, setNomeItem] = useState('');
  const [medidaFinal, setMedidaFinal] = useState('');
  const [medidaSobremetal, setMedidaSobremetal] = useState('');
  const [materialItem, setMaterialItem] = useState('');
  const [observacaoItem, setObservacaoItem] = useState('');
  const [processoLink, setProcessoLink] = useState('');
  const [quantidade, setQuantidade] = useState('1');
  const [status, setStatus] = useState('aguardando');
  const [dataPrevistaCompra, setDataPrevistaCompra] = useState('');
  const [dataCompraEfetivada, setDataCompraEfetivada] = useState('');
  const [dataPrevistaEntrega, setDataPrevistaEntrega] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadItens = async () => {
    try{
      const r = await fetch(`/api/pedidos-compra/items?pedidoId=${pedido.id}`);
      if (!r.ok) return;
      const data = await r.json();
      setItens(data || []);
    }catch(e){ console.error(e); }
  };

  useEffect(()=>{ loadItens(); }, []);

  const criarItem = async () => {
    if (!descricao.trim()) return alert('Descrição é obrigatória');
    const payload = {
      pedidoId: pedido.id,
      nome: nomeItem || null,
      descricao,
      medida_final: medidaFinal || null,
      medida_sobremetal: medidaSobremetal || null,
      material: materialItem || null,
      observacao: observacaoItem || null,
      processo_link: processoLink || null,
      quantidade: Number(quantidade),
      status,
      data_prevista_compra: dataPrevistaCompra || null,
      data_compra_efetivada: dataCompraEfetivada || null,
      data_prevista_entrega: dataPrevistaEntrega || null
    };
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/pedidos-compra/items?id=${editingId}` : '/api/pedidos-compra/items';
    const r = await fetch(url, { method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    if (r.ok) { 
      setDescricao(''); 
      setNomeItem(''); 
      setMedidaFinal(''); 
      setMedidaSobremetal(''); 
      setMaterialItem(''); 
      setObservacaoItem(''); 
      setProcessoLink(''); 
      setQuantidade('1'); 
      setStatus('aguardando'); 
      setDataPrevistaCompra('');
      setDataCompraEfetivada('');
      setDataPrevistaEntrega('');
      setEditingId(null);
      loadItens(); 
    }
    else alert('Erro ao salvar item');
  };

  const atualizarItem = async (it:any) => {
    const r = await fetch(`/api/pedidos-compra/items?id=${it.id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(it) });
    if (r.ok) loadItens();
  };

  const editarItem = (it: any) => {
    setNomeItem(it.nome || '');
    setDescricao(it.descricao || '');
    setMedidaFinal(it.medida_final || '');
    setMedidaSobremetal(it.medida_sobremetal || '');
    setMaterialItem(it.material || '');
    setObservacaoItem(it.observacao || '');
    setProcessoLink(it.processo_link || '');
    setQuantidade(String(it.quantidade || 1));
    setStatus(it.status || 'aguardando');
    const fmt = (d:any) => {
      if (!d) return '';
      // transformar formatos do DB para 'YYYY-MM-DD' para o input date
      const s = String(d).replace('T', ' ').trim();
      return s.slice(0,10);
    };
    setDataPrevistaCompra(fmt(it.data_prevista_compra));
    setDataCompraEfetivada(fmt(it.data_compra_efetivada));
    setDataPrevistaEntrega(fmt(it.data_prevista_entrega));
    setEditingId(it.id);
  };

  const cancelarEdicao = () => {
    setDescricao(''); 
    setNomeItem(''); 
    setMedidaFinal(''); 
    setMedidaSobremetal(''); 
    setMaterialItem(''); 
    setObservacaoItem(''); 
    setProcessoLink(''); 
    setQuantidade('1'); 
    setStatus('aguardando'); 
    setEditingId(null);
  };

  const handleImportExcel = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      console.log('📥 Iniciando importação do Excel...');
      
      // Primeiro, extrair imagens do arquivo Excel
      console.log('🖼️ Extraindo imagens do arquivo...');
      const formData = new FormData();
      formData.append('arquivo', file);
      
      let imagensExtraidas: any[] = [];
      const resExtracaoImagens = await fetch('/api/extrair-imagens-excel', {
        method: 'POST',
        body: formData
      });

      console.log(`🔍 Resposta da extração: status=${resExtracaoImagens.status}, ok=${resExtracaoImagens.ok}`);

      if (resExtracaoImagens.ok) {
        const dataExtracao = await resExtracaoImagens.json();
        console.log(`✅ ${dataExtracao.mensagem}`, dataExtracao.imagens);
        imagensExtraidas = dataExtracao.imagens || [];
        console.log(`📊 Total de imagens extraídas: ${imagensExtraidas.length}`);
      } else {
        const errorData = await resExtracaoImagens.json().catch(() => ({}));
        console.warn('⚠️ Não foi possível extrair imagens:', errorData);
        console.warn('Continuando com a importação sem imagens...');
      }

      // Agora fazer a importação normal
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

      console.log('📊 Dados brutos da planilha:', jsonData);

      // Mapear as colunas da planilha real ATUALIZADA:
      // [0]=Caminho Imagem, [1]=Miniatura(vazio), [2]=Peça(nome), [3]=Quantidade, [4]=Dimensão REAL, [5]=Dimensão SOBRE METAL, [6]=Material, [7]=Peso
      const itensProcessados = [];
      
      // Pular header (primeira linha)
      for (let i = 1; i < jsonData.length; i++) {
        const linha = jsonData[i];
        if (!linha || linha.length === 0) continue;

        const caminhoImagemOrigem = linha[0]?.toString() || ''; // Caminho da imagem (coluna 0)
        const nomePeca = linha[2]?.toString() || ''; // Peça (coluna 2)

        let imagemPath = null;
        
        // Se tem caminho de imagem na coluna 0, copia para o pedido
        if (caminhoImagemOrigem.trim() && nomePeca.trim() && nomePeca !== 'TOTAIS →') {
          try {
            // Extrair nome do arquivo do caminho
            const nomeArquivoOrigem = caminhoImagemOrigem.split('\\').pop() || caminhoImagemOrigem.split('/').pop();
            const extensao = nomeArquivoOrigem.includes('.') ? nomeArquivoOrigem.split('.').pop() : 'jpg';
            const nomeDestino = `${nomePeca.replace(/[^a-zA-Z0-9]/g, '_')}.${extensao}`;

            // Chamar backend para copiar a imagem (via proxy Next.js)
            const resCopiaImagem = await fetch('/api/copiar-imagem-pedido', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                pedidoId: pedido.id,
                osId: osId || 0,
                caminhoOrigem: caminhoImagemOrigem,
                nomeDestino: nomeDestino
              })
            });

            if (resCopiaImagem.ok) {
              const dataCopia = await resCopiaImagem.json();
              if (dataCopia.sucesso) {
                imagemPath = `http://localhost:5000${dataCopia.caminhoRelativo}`;
                console.log(`✅ Imagem copiada para "${nomePeca}": ${imagemPath}`);
              }
            } else {
              console.warn(`⚠️ Não foi possível copiar imagem para "${nomePeca}"`);
            }
          } catch (errCopia) {
            console.error(`⚠️ Erro ao copiar imagem para "${nomePeca}":`, errCopia);
          }
        }

        const item = {
          imagem: imagemPath, // Usa a imagem copiada
          nome: nomePeca,
          quantidade: linha[3] ? Number(linha[3]) : 1, // Quantidade (coluna 3)
          medida_final: linha[4]?.toString() || null, // Dimensão Real (coluna 4)
          medida_sobremetal: linha[5]?.toString() || null, // Dimensão Sobre Metal (coluna 5)
          material: linha[6]?.toString() || null, // Material (coluna 6)
          peso: linha[7] ? Number(linha[7]) : null, // Peso (coluna 7)
          descricao: `Importado de ${file.name}`,
        };

        console.log(`📍 Linha ${i}: nome="${item.nome}", qtd=${item.quantidade}, medida="${item.medida_final}", sobremetal="${item.medida_sobremetal}", material="${item.material}", imagem=${imagemPath ? '✓' : '✗'}`);

        if (item.nome.trim() && item.nome !== 'TOTAIS →') {
          itensProcessados.push(item);
        }
      }

      console.log('✅ Itens processados:', itensProcessados);

      if (itensProcessados.length === 0) {
        alert('Nenhum item válido encontrado na planilha.');
        return;
      }

      // Enviar para API
      const response = await fetch('/api/pedidos-compra/importar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pedidoId: pedido.id,
          itens: itensProcessados,
        }),
      });

      const resultado = await response.json();
      console.log('📨 Resposta da importação:', resultado);

      if (response.ok) {
        alert(`✅ ${resultado.message}`);
        loadItens();
        // Limpar input
        if (event.target) event.target.value = '';
      } else {
        alert(`❌ Erro: ${resultado.message}`);
      }
    } catch (error) {
      console.error('❌ Erro ao processar Excel:', error);
      alert('Erro ao processar o arquivo Excel.');
    }
  };

  const excluirItem = async (id:number) => {
    if (!confirm('⚠️ Tem certeza que quer EXCLUIR esse item? Ele será marcado como inativo.')) {
      console.log('❌ Exclusão cancelada pelo usuário');
      return;
    }
    try {
      console.log(`🗑️ Tentando excluir item ID: ${id}`);
      const r = await fetch(`/api/pedidos-compra/items?id=${id}`, { method:'DELETE' });
      if (r.ok) {
        console.log(`✅ Item ${id} excluído com sucesso`);
        alert('✅ Item excluído com sucesso!');
        await loadItens();
      } else {
        const errData = await r.json().catch(() => ({}));
        console.error(`❌ Erro ao excluir item ${id}:`, r.status, errData);
        alert(`❌ Erro ao excluir: ${errData.message || 'Erro desconhecido'}`);
      }
    } catch (error) {
      console.error('❌ Erro de rede ao excluir item:', error);
      alert('❌ Erro de rede ao excluir item. Tente novamente.');
    }
  };

  return (
    <div style={{border:'1px solid #ddd', padding:12, marginBottom:12}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <strong>Pedido {pedido.os_codigo || pedido.os_id || pedido.id}</strong>
        </div>
        <div>
          <input 
            type="file" 
            accept=".xlsx,.xls" 
            onChange={handleImportExcel}
            id={`excel-import-${pedido.id}`}
            style={{ display: 'none' }}
          />
          <button 
            onClick={() => document.getElementById(`excel-import-${pedido.id}`)?.click()}
            style={{padding:'8px 12px', background:'#3498db', color:'white', border:'none', borderRadius:'4px', cursor:'pointer'}}
          >
            📊 Importar Planilha
          </button>
        </div>
      </div>

      <div style={{marginTop:8}}>
        <h4>Itens</h4>
          <div style={{display:'grid', gridTemplateColumns:'1fr 120px 140px', gap:8}}>
          <input placeholder="Nome (opcional)" value={nomeItem} onChange={e=>setNomeItem(e.target.value)} />
          <input placeholder="Quantidade" style={{width:120}} value={quantidade} onChange={e=>setQuantidade(e.target.value)} />
          <select value={status} onChange={e=>setStatus(e.target.value)}>
            {STATUS_OPTIONS.map(s=> <option key={s} value={s}>{s}</option>)}
          </select>
          <input placeholder="Descrição" value={descricao} onChange={e=>setDescricao(e.target.value)} style={{gridColumn:'1 / -1'}} />
          <input placeholder="Medida final" value={medidaFinal} onChange={e=>setMedidaFinal(e.target.value)} />
          <input placeholder="Medida sobremetal" value={medidaSobremetal} onChange={e=>setMedidaSobremetal(e.target.value)} />
          <input placeholder="Material" value={materialItem} onChange={e=>setMaterialItem(e.target.value)} />
          <input placeholder="Link processo (opcional)" value={processoLink} onChange={e=>setProcessoLink(e.target.value)} />
          <input placeholder="Observação" value={observacaoItem} onChange={e=>setObservacaoItem(e.target.value)} style={{gridColumn:'1 / -1'}} />
          <div style={{gridColumn:'1 / -1', display:'flex', gap:8, marginTop:8}}>
            <div style={{flex:1}}>
              <label style={{fontSize:12}}>Data prevista compra</label>
              <input type="date" value={dataPrevistaCompra} onChange={e=>setDataPrevistaCompra(e.target.value)} style={{width:'100%'}} />
            </div>
            <div style={{flex:1}}>
              <label style={{fontSize:12}}>Data compra efetivada</label>
              <input type="date" value={dataCompraEfetivada} onChange={e=>setDataCompraEfetivada(e.target.value)} style={{width:'100%'}} />
            </div>
            <div style={{flex:1}}>
              <label style={{fontSize:12}}>Data prevista entrega</label>
              <input type="date" value={dataPrevistaEntrega} onChange={e=>setDataPrevistaEntrega(e.target.value)} style={{width:'100%'}} />
            </div>
          </div>
          <div />
          <div />
          <div style={{display:'flex', gap:8}}>
            <button onClick={criarItem}>{editingId ? 'Atualizar' : 'Adicionar'}</button>
            {editingId && <button onClick={cancelarEdicao}>Cancelar</button>}
          </div>
        </div>

        <div style={{marginTop:8}}>
          {itens.map(it=> (
            <div key={it.id} style={{display:'flex', gap:8, alignItems:'flex-start', padding:'6px 0', borderBottom:'1px solid #f0f0f0'}}>
              {it.imagem && (
                <div style={{width:60, height:60, flexShrink:0}}>
                  <img 
                    src={it.imagem} 
                    alt={it.nome} 
                    style={{width:'100%', height:'100%', objectFit:'contain', border:'1px solid #ddd'}}
                    onLoad={() => console.log(`✅ Imagem carregada: ${it.imagem}`)}
                    onError={(e) => console.error(`❌ Erro ao carregar imagem:`, it.imagem, e)}
                  />
                </div>
              )}
              {!it.imagem && (
                <div style={{width:60, height:60, flexShrink:0, border:'1px solid #ddd', display:'flex', alignItems:'center', justifyContent:'center', background:'#f5f5f5', fontSize:10}}>
                  Sem imagem
                </div>
              )}
              <div style={{flex:2}}>
                <div><strong>{it.nome || it.descricao}</strong></div>
                <div style={{fontSize:12}}>{it.descricao}</div>
                <div style={{fontSize:12}}>{it.material? `Material: ${it.material}` : ''} {it.medida_final? ` • Medida: ${it.medida_final}` : ''} {it.medida_sobremetal? ` • Sobremetal: ${it.medida_sobremetal}` : ''}</div>
                <div style={{fontSize:10, color:'#999', marginTop:4}}>
                  Imagem DB: <code>{it.imagem || 'null'}</code>
                </div>
                {it.processo_link && <div><a href={it.processo_link} target="_blank" rel="noreferrer">Ver processo</a></div>}
                {it.observacao && <div style={{fontSize:12}}>Obs: {it.observacao}</div>}
              </div>
              <div style={{width:80}}>{it.quantidade}</div>
              <select value={it.status} onChange={async (e) => {
                const novoStatus = e.target.value;
                const copia = { ...it, status: novoStatus };
                try {
                  const r = await fetch(`/api/pedidos-compra/items?id=${it.id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(copia) });
                  let json: any = null;
                  try {
                    if (r && typeof (r as any).json === 'function') json = await r.json();
                  } catch (parseErr) {
                    json = null;
                  }
                  const statusCode = r && typeof (r as any).status !== 'undefined' ? (r as any).status : 'no-response';
                  if (!r || !(r as any).ok) {
                    console.error('Falha ao atualizar item:', statusCode, json);
                    alert('Erro ao atualizar status. Veja console para detalhes.');
                    return;
                  }
                  // recarrega itens do servidor para garantir consistência
                  await loadItens();
                } catch (err) {
                  console.error('Erro de rede ao atualizar item:', err);
                  alert('Erro de rede ao atualizar status. Veja console para detalhes.');
                }
              }}>
                {STATUS_OPTIONS.map(s=> <option key={s} value={s}>{s}</option>)}
              </select>
              <div style={{display:'flex', gap:4}}>
                <button onClick={()=>editarItem(it)}>Editar</button>
                <button onClick={()=>excluirItem(it.id)}>Excluir</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


