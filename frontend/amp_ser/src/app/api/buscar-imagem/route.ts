import { NextRequest, NextResponse } from 'next/server';

// GET: Buscar imagem pelo nome da peça (chama o backend sem CORS)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const nomePeca = searchParams.get('nome');

    if (!nomePeca) {
      return NextResponse.json(
        { message: 'Nome da peça é obrigatório' },
        { status: 400 }
      );
    }

    // Chamar o backend sem problema de CORS
    const backendUrl = `http://localhost:5000/api/buscar-imagem?nome=${encodeURIComponent(nomePeca)}`;
    
    console.log(`🔍 Frontend: buscando imagem para "${nomePeca}" no backend...`);
    
    const response = await fetch(backendUrl);
    const data = await response.json();

    if (response.ok && data.sucesso) {
      console.log(`✅ Frontend: imagem encontrada: ${data.imagem}`);
      return NextResponse.json(data);
    } else {
      console.log(`❌ Frontend: imagem não encontrada para "${nomePeca}"`);
      return NextResponse.json(data, { status: 404 });
    }
  } catch (error) {
    console.error('❌ Erro ao buscar imagem no frontend:', error);
    return NextResponse.json(
      { message: 'Erro ao buscar imagem', sucesso: false },
      { status: 500 }
    );
  }
}
