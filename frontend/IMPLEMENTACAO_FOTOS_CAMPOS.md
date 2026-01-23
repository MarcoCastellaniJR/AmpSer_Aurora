// FRONTEND - Mudanças a adicionar em PecaCard

// Adicionar ao state do PecaCard:
const [fotoCampoAssociações, setFotoCampoAssociações] = useState<Record<string, any[]>>({});
const [campoSelecionado, setCampoSelecionado] = useState<string | null>(null);
const [statusSelecionado, setStatusSelecionado] = useState<'ok' | 'analisar' | 'recusado'>('analisar');

// Adicionar função para carregar associações:
const loadFotoCampoAssociações = async () => {
  try {
    const camposDinamicos = Object.keys(dadosJSON).filter(k => !k.endsWith('_status'));
    const asociações: Record<string, any[]> = {};
    
    for (const campo of camposDinamicos) {
      const r = await fetch(apiUrl(`/api/pop/fotos/campo?pecaId=${peca.id}&campoNome=${encodeURIComponent(campo)}`));
      if (r.ok) {
        const data = await parseResponseSafe(r);
        asociações[campo] = data || [];
      }
    }
    setFotoCampoAssociações(asociações);
  } catch (e) {
    console.error('Erro ao carregar associações:', e);
  }
};

// Adicionar função para associar foto a campo:
const associarFotoACampo = async (fotoId: number) => {
  if (!campoSelecionado) return alert('Selecione um campo');
  
  try {
    const r = await fetch(apiUrl('/api/pop/fotos/campo'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fotoId,
        pecaId: peca.id,
        campoNome: campoSelecionado,
        statusCampo: statusSelecionado
      })
    });
    
    if (r.ok) {
      alert('Foto associada com sucesso!');
      setCampoSelecionado(null);
      await loadFotoCampoAssociações();
    } else {
      alert('Erro ao associar foto');
    }
  } catch (err) {
    console.error('Erro ao associar foto:', err);
    alert('Erro ao associar foto');
  }
};

// Adicionar função para remover associação:
const removerAssociação = async (fotoCampoId: number) => {
  if (!confirm('Remover esta imagem de exemplo?')) return;
  
  try {
    const r = await fetch(apiUrl(`/api/pop/fotos/campo?fotoCampoId=${fotoCampoId}`), {
      method: 'DELETE'
    });
    
    if (r.ok) {
      alert('Associação removida');
      await loadFotoCampoAssociações();
    } else {
      alert('Erro ao remover');
    }
  } catch (err) {
    console.error('Erro:', err);
    alert('Erro ao remover');
  }
};

// Adicionar ao useEffect de carregar fotos:
useEffect(() => {
  loadFotoCampoAssociações();
}, [peca.id]);

// ============ MUDANÇAS NO JSX ============

// Na seção de Campos dinâmicos, adicionar esta seção após os radio buttons:
// (depois da div com grid de radio buttons)

{/* Seção de imagens de exemplo para este campo */}
{fotoCampoAssociações[chave]?.length > 0 && (
  <div style={{
    marginTop: 12,
    padding: 8,
    background: '#111827',
    borderRadius: 6,
    border: `1px solid ${accent}33`
  }}>
    <div style={{ fontSize: 11, fontWeight: 700, color: accent, marginBottom: 8 }}>
      📷 Imagens de exemplo:
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 6 }}>
      {fotoCampoAssociações[chave].map((img: any, idx: number) => {
        const imgStatusColor = img.status_campo === 'ok' ? '#27ae60' : img.status_campo === 'analisar' ? '#f0c22b' : '#ef4444';
        return (
          <div
            key={idx}
            style={{
              position: 'relative',
              border: `2px solid ${imgStatusColor}`,
              borderRadius: 4,
              overflow: 'hidden',
              background: '#0b0f15'
            }}
          >
            <img
              src={img.url?.startsWith('http') ? img.url : `${API_BASE}${img.url || ''}`}
              alt={`${chave}-${img.status_campo}`}
              style={{
                width: '100%',
                height: 80,
                objectFit: 'cover'
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                background: 'rgba(0,0,0,0.7)',
                padding: '2px 4px',
                fontSize: 10,
                color: imgStatusColor,
                fontWeight: 700
              }}
            >
              {img.status_campo === 'ok' ? '✓' : img.status_campo === 'analisar' ? '?' : '✕'}
            </div>
          </div>
        );
      })}
    </div>
  </div>
)}

// Na seção de Fotos, adicionar este formulário para associar:
{fotos.length > 0 && (
  <div style={{
    marginTop: 12,
    padding: 12,
    background: '#0f172a',
    borderRadius: 8,
    border: `1px dashed ${accent}55`
  }}>
    <div style={{ fontWeight: 700, marginBottom: 8, color: accent, fontSize: 12 }}>
      🔗 Associar fotos a campos dinâmicos
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <select
          value={campoSelecionado || ''}
          onChange={(e) => setCampoSelecionado(e.target.value || null)}
          style={{
            padding: 8,
            border: '1px solid #1f2937',
            borderRadius: 6,
            background: '#0b0f15',
            color: '#f8fafc'
          }}
        >
          <option value="">Selecione um campo</option>
          {Object.keys(dadosJSON)
            .filter(k => !k.endsWith('_status'))
            .map(k => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
        </select>
        
        <select
          value={statusSelecionado}
          onChange={(e) => setStatusSelecionado(e.target.value as 'ok' | 'analisar' | 'recusado')}
          style={{
            padding: 8,
            border: '1px solid #1f2937',
            borderRadius: 6,
            background: '#0b0f15',
            color: '#f8fafc'
          }}
        >
          <option value="ok">OK (Bom)</option>
          <option value="analisar">Analisar (Talvez)</option>
          <option value="recusado">Recusado (Ruim)</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 6 }}>
        {fotos.map((foto) => (
          <button
            key={foto.id}
            onClick={() => {
              if (!campoSelecionado) return alert('Selecione um campo primeiro');
              associarFotoACampo(foto.id);
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 6,
              border: `1px solid ${campoSelecionado ? accent : '#1f2937'}`,
              borderRadius: 6,
              background: campoSelecionado ? `${accent}11` : '#0b0f15',
              cursor: campoSelecionado ? 'pointer' : 'not-allowed',
              opacity: campoSelecionado ? 1 : 0.5,
              color: '#f8fafc',
              fontSize: 11,
              fontWeight: 600
            }}
          >
            <img
              src={foto.url?.startsWith('http') ? foto.url : `${API_BASE}${foto.url || ''}`}
              alt={foto.descricao}
              style={{
                width: 80,
                height: 60,
                objectFit: 'cover',
                borderRadius: 4,
                marginBottom: 4
              }}
            />
            <span style={{ textAlign: 'center', fontSize: 10 }}>
              {foto.descricao?.substring(0, 15)}...
            </span>
          </button>
        ))}
      </div>
    </div>
  </div>
)}
