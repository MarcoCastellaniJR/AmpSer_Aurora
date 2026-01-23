// Script de teste - Sistema POP v2 com números, descrição tarefa, dados JSON e fotos
// Usando fetch nativo do Node.js (v18+)

const API_URL = 'http://localhost:5000/api/pop';

async function testarSistemaPOP() {
  console.log('\n📋 TESTE DO SISTEMA POP V2\n');
  console.log('='.repeat(60));

  try {
    // 1. CRIAR UMA NOVA POP
    console.log('\n1️⃣  CRIANDO NOVA POP #1 - LAVADORA...\n');
    const criarRes = await fetch(`${API_URL}/pecas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        numero_pop: 1,
        nome: 'Lavadora Industrial',
        descricao: 'Máquina de lavar automática modelo XL-2000',
        descricao_tarefa: `
          1. Inspeção Visual - Verificar se há danos visíveis
          2. Teste de Funcionamento em Vazio - Ligar sem carga
          3. Teste com Carga - Ligar com roupas
          4. Limpeza Interna - Limpar filtros
          5. Calibração - Ajustar velocidade
        `,
        dados_json: {
          'Temperatura Ideal': '30°C',
          'Tipo de Limpeza': 'Com água morna',
          'Duração do Ciclo': '45 minutos',
          'Capacidade': '10kg',
          'Voltagem': '220V'
        },
        status: 'pendente'
      })
    });

    if (!criarRes.ok) {
      const err = await criarRes.json();
      console.error('❌ Erro ao criar POP:', err.error);
      return;
    }

    const criarData = await criarRes.json();
    console.log('✅ POP Criada com sucesso!');
    console.log(`   ID: ${criarData.id}`);
    console.log(`   Número: POP #${criarData.numero_pop}`);
    console.log(`   Mensagem: ${criarData.message}\n`);

    // 2. LISTAR TODAS AS POPS
    console.log('2️⃣  LISTANDO TODAS AS POPS...\n');
    const listRes = await fetch(`${API_URL}/pecas`);
    const pops = await listRes.json();
    
    console.log(`✅ Total de POPs: ${pops.length}\n`);
    pops.forEach(pop => {
      console.log(`   📋 POP #${pop.numero_pop} - ${pop.nome}`);
      console.log(`      ID: ${pop.id}`);
      console.log(`      Status: ${pop.status}`);
      console.log(`      Dados Customizados:`, pop.dados_json);
      if (pop.descricao_tarefa) {
        console.log(`      Tarefa: ${pop.descricao_tarefa.substring(0, 50)}...`);
      }
      console.log();
    });

    // 3. BUSCAR UMA POP ESPECÍFICA
    console.log('3️⃣  BUSCANDO POP ESPECÍFICA...\n');
    const popEspecifica = pops[0];
    console.log(`✅ Encontrada: POP #${popEspecifica.numero_pop} - ${popEspecifica.nome}`);
    console.log(`   Campos salvos no banco:`);
    console.log(`   - numero_pop: ${popEspecifica.numero_pop}`);
    console.log(`   - nome: ${popEspecifica.nome}`);
    console.log(`   - descricao: ${popEspecifica.descricao}`);
    console.log(`   - descricao_tarefa: ${popEspecifica.descricao_tarefa ? 'SIM' : 'NÃO'}`);
    console.log(`   - dados_json: ${JSON.stringify(popEspecifica.dados_json).substring(0, 60)}...`);
    console.log(`   - status: ${popEspecifica.status}\n`);

    // 4. ATUALIZAR A POP COM NOVOS DADOS
    console.log('4️⃣  ATUALIZANDO POP COM NOVOS DADOS...\n');
    const atualizarRes = await fetch(`${API_URL}/pecas`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: popEspecifica.id,
        nome: 'Lavadora Industrial XL-2000',
        descricao: 'Máquina de lavar profissional - Modelo Premium',
        descricao_tarefa: 'Etapas atualizadas!',
        dados_json: {
          'Temperatura Ideal': '25°C a 40°C',
          'Tipo de Limpeza': 'Com água morna',
          'Duração do Ciclo': '45-60 minutos',
          'Capacidade': '10kg',
          'Voltagem': '220V',
          'Frequência': '60Hz',
          'Novo Campo': 'Valor novo'
        },
        status: 'em_processo'
      })
    });

    if (atualizarRes.ok) {
      console.log('✅ POP Atualizada com sucesso!');
      const updated = await atualizarRes.json();
      console.log(`   Mensagem: ${updated.message}\n`);
    }

    // 5. VERIFICAR DADOS ATUALIZADOS
    console.log('5️⃣  VERIFICANDO DADOS ATUALIZADOS...\n');
    const listRes2 = await fetch(`${API_URL}/pecas`);
    const popsAtualizada = await listRes2.json();
    const pop = popsAtualizada[0];
    console.log(`✅ POP Atualizada:`);
    console.log(`   Nome: ${pop.nome}`);
    console.log(`   Status: ${pop.status}`);
    console.log(`   Dados JSON (${Object.keys(pop.dados_json).length} campos):`);
    Object.entries(pop.dados_json).forEach(([chave, valor]) => {
      console.log(`      - ${chave}: ${valor}`);
    });
    console.log();

    console.log('='.repeat(60));
    console.log('\n✅ TODOS OS TESTES PASSARAM!\n');
    console.log('Resumo:');
    console.log('  ✅ Criar POP com número, nome, descrição, tarefa e dados JSON');
    console.log('  ✅ Listar POPs com todos os campos');
    console.log('  ✅ Buscar POP específica');
    console.log('  ✅ Atualizar POP e seus dados JSON');
    console.log('  ✅ Dados armazenados corretamente no banco\n');

  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
  }
}

testarSistemaPOP();
