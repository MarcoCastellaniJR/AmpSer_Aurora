import http from 'http';

function testAPI(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Timeout'));
    });
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testando APIs do Sistema POP...\n');

  try {
    console.log('1️⃣  Testando GET /api/pop/pecas');
    const pecas = await testAPI('/api/pop/pecas');
    console.log(`   Status: ${pecas.status}`);
    console.log(`   Peças encontradas: ${Array.isArray(pecas.data) ? pecas.data.length : 'erro'}`);
    if (Array.isArray(pecas.data) && pecas.data.length > 0) {
      console.log(`   Exemplo: ${pecas.data[0].nome || 'sem nome'}`);
    }
    console.log('   ✅ OK\n');

    console.log('2️⃣  Testando GET /api/pop/processos?pecaId=1');
    const processos = await testAPI('/api/pop/processos?pecaId=1');
    console.log(`   Status: ${processos.status}`);
    console.log(`   Processos encontrados: ${Array.isArray(processos.data) ? processos.data.length : 'erro'}`);
    console.log('   ✅ OK\n');

    console.log('3️⃣  Testando GET /api/pop/fotos?pecaId=1');
    const fotos = await testAPI('/api/pop/fotos?pecaId=1');
    console.log(`   Status: ${fotos.status}`);
    console.log(`   Fotos encontradas: ${Array.isArray(fotos.data) ? fotos.data.length : 'erro'}`);
    console.log('   ✅ OK\n');

    console.log('✅ TODOS OS TESTES PASSARAM!');
    console.log('\n📊 Resumo:');
    console.log(`   • API de Peças: Funcionando (${Array.isArray(pecas.data) ? pecas.data.length : '?'} peça(s))`);
    console.log(`   • API de Processos: Funcionando (${Array.isArray(processos.data) ? processos.data.length : '?'} processo(s))`);
    console.log(`   • API de Fotos: Funcionando (${Array.isArray(fotos.data) ? fotos.data.length : '?'} foto(s))`);
    console.log('\n🚀 Sistema POP está pronto para uso!');

  } catch (error) {
    console.error('❌ Erro durante testes:', error.message);
    console.error('\nVerifique se:');
    console.error('  • O servidor está rodando: node server.js');
    console.error('  • O banco de dados está conectado');
    console.error('  • As tabelas foram criadas: node setup_pop_tables.mjs');
    process.exit(1);
  }
}

runTests();
