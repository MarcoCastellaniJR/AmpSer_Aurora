import { NextRequest, NextResponse } from 'next/server';

// POST: Proxy para copiar imagem para pasta do pedido
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pedidoId, osId, caminhoOrigem, nomeDestino } = body;

    if (!pedidoId || !osId || !caminhoOrigem || !nomeDestino) {
      return NextResponse.json(
        { sucesso: false, mensagem: 'pedidoId, osId, caminhoOrigem e nomeDestino são obrigatórios' },
        { status: 400 }
      );
    }

    console.log(`📥 Frontend recebeu pedido para copiar imagem: OS=${osId}, pedido=${pedidoId}, destino=${nomeDestino}`);

    // Forward para o backend sem CORS
    const backendUrl = 'http://localhost:5000/api/copiar-imagem-pedido';
    
    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pedidoId, osId, caminhoOrigem, nomeDestino }),
    });

    const data = await response.json();

    if (response.ok && data.sucesso) {
      console.log(`✅ Backend: ${data.mensagem}`, data.caminhoRelativo);
      return NextResponse.json(data);
    } else {
      console.warn(`⚠️ Backend retornou erro:`, data);
      return NextResponse.json(data, { status: response.status });
    }
  } catch (error) {
    console.error('❌ Erro ao copiar imagem:', error);
    return NextResponse.json(
      { sucesso: false, mensagem: 'Erro ao copiar imagem', erro: String(error) },
      { status: 500 }
    );
  }
}
