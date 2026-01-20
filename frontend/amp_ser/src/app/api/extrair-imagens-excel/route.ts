import { NextRequest, NextResponse } from 'next/server';

// POST: Proxy para extrair imagens do Excel
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    console.log('📥 Frontend recebeu arquivo, enviando para backend...');

    // Forward para o backend sem CORS
    const backendUrl = 'http://localhost:5000/api/extrair-imagens-excel';
    
    const response = await fetch(backendUrl, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      console.log(`✅ Backend: ${data.mensagem}`, data.imagens);
      return NextResponse.json(data);
    } else {
      console.warn(`⚠️ Backend retornou erro:`, data);
      return NextResponse.json(data, { status: response.status });
    }
  } catch (error) {
    console.error('❌ Erro ao extrair imagens:', error);
    return NextResponse.json(
      { sucesso: false, mensagem: 'Erro ao extrair imagens', erro: String(error) },
      { status: 500 }
    );
  }
}
