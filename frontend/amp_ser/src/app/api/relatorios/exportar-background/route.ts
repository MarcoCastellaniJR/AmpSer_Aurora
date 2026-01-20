import { NextRequest, NextResponse } from 'next/server';

// Usa backend local padrão na porta 5000 caso a env não esteja setada
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
const DOCUMENTS_PATH = 'C:\\Users\\ENGENHARIA\\Documents\\SISTEMA';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { dados } = body;

    if (!dados) {
      return NextResponse.json({ error: 'Dados não fornecidos' }, { status: 400 });
    }

    const {
      osNumero,
      empresa,
      data,
    } = dados;

    const dataFormatada = new Date(data).toLocaleDateString('pt-BR').replace(/\//g, '-');
    const nomeArquivo = `OS-${osNumero} - ${empresa} - ${dataFormatada}.pdf`;

    // Chamar backend em background (não esperar resposta)
    salvarPDFEmBackground(dados, nomeArquivo).catch(e => {
      console.error('⚠️ Erro ao salvar PDF em background:', e);
    });

    return NextResponse.json({
      success: true,
      message: 'PDF será salvo automaticamente em C:\\Users\\ENGENHARIA\\Documents\\SISTEMA',
      nomeArquivo,
    });
  } catch (error) {
    console.error('❌ Erro ao processar requisição:', error);
    return NextResponse.json(
      { error: 'Erro ao processar PDF', details: (error as Error).message },
      { status: 500 }
    );
  }
}

async function salvarPDFEmBackground(dados: any, nomeArquivo: string) {
  try {
    console.log('🚀 Iniciando salva de PDF em background...');
    console.log('   Arquivo:', nomeArquivo);
    console.log('   Destino:', DOCUMENTS_PATH);

    // Chamar backend para gerar PDF
    const response = await fetch(`${BACKEND_URL}/api/relatorios/exportar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ dados }),
    });

    if (!response.ok) {
      console.error('❌ Erro ao chamar backend:', response.status, response.statusText);
      return;
    }

    const result = await response.json() as any;
    console.log('✅ PDF salvo em background');
    console.log('   Local:', result.path);
    console.log('   Tamanho:', result.size);
  } catch (error) {
    console.error('❌ Erro ao salvar PDF:', (error as Error).message);
  }
}
