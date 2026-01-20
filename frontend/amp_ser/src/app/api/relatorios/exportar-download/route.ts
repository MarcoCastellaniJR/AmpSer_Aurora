import { NextRequest, NextResponse } from 'next/server';

// Usa backend local padrão na porta 5000 caso a env não esteja setada
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { dados } = body;

    if (!dados) {
      return NextResponse.json({ error: 'Dados não fornecidos' }, { status: 400 });
    }

    console.log('📤 Enviando dados para backend gerar e salvar PDF em SISTEMA...');

    // Chamar rota que salva o PDF na pasta SISTEMA (que já funciona 100%)
    const response = await fetch(`${BACKEND_URL}/api/relatorios/exportar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ dados }),
    });

    if (!response.ok) {
      let detalhes = `Backend retornou erro: ${response.status}`;
      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const erroJson = await response.json();
          if (erroJson?.error) detalhes += ` - ${erroJson.error}`;
        } else {
          const texto = await response.text();
          if (texto) detalhes += ` - ${texto.substring(0, 200)}`;
        }
      } catch (e) {
        detalhes += ` (não foi possível ler detalhes do erro)`;
      }
      throw new Error(detalhes);
    }

    // Verificar se resposta é JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const texto = await response.text();
      throw new Error(`Backend não retornou JSON. Content-Type: ${contentType}. Resposta: ${texto.substring(0, 200)}`);
    }

    const result = await response.json();
    
    if (!result.success || !result.sistemaPath) {
      throw new Error('Backend não retornou caminho do PDF salvo em SISTEMA');
    }

    console.log('✅ PDF salvo em SISTEMA:', result.sistemaPath);
    console.log('📥 Lendo arquivo da pasta SISTEMA para enviar ao navegador...');

    // Agora chamar endpoint que lê o arquivo da pasta SISTEMA e retorna
    const downloadResponse = await fetch(`${BACKEND_URL}/api/relatorios/download-from-sistema`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        filePath: result.sistemaPath,
        fileName: result.sistemaFileName 
      }),
    });

    if (!downloadResponse.ok) {
      throw new Error(`Erro ao ler PDF da pasta SISTEMA: ${downloadResponse.status}`);
    }

    const pdfBuffer = Buffer.from(await downloadResponse.arrayBuffer());

    console.log('✅ PDF lido da pasta SISTEMA');
    console.log('   Arquivo:', result.sistemaFileName);
    console.log('   Tamanho (KB):', (pdfBuffer.length / 1024).toFixed(2));

    // Retornar o mesmo PDF que está funcionando na pasta SISTEMA
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(result.sistemaFileName)}"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('❌ Erro ao processar PDF:', error);
    return NextResponse.json(
      { error: 'Erro ao gerar PDF', details: (error as Error).message },
      { status: 500 }
    );
  }
}

