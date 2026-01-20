import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'root',
  database: process.env.DATABASE_NAME || 'fabrica',
};

export async function up() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);

    // Renomear colunas nas 6 novas tabelas de serviços
    const tables = [
      'relatorio_embolo_servicos',
      'relatorio_bucha_guia_servicos',
      'relatorio_amortecimento_servicos',
      'relatorio_tirante_servicos',
      'relatorio_munhao_servicos',
      'relatorio_mancal_servicos',
    ];

    for (const table of tables) {
      console.log(`Renomeando colunas em ${table}...`);
      
      // Renomear feito_feito para dimensoes
      try {
        await connection.execute(
          `ALTER TABLE ${table} CHANGE COLUMN feito_feito dimensoes VARCHAR(255) NULL DEFAULT NULL`
        );
        console.log(`  ✓ Renomeado feito_feito → dimensoes em ${table}`);
      } catch (err) {
        console.log(`  ! Coluna feito_feito não encontrada ou erro ao renomear em ${table}: ${err.message}`);
      }

      // Renomear motivo para observacao
      try {
        await connection.execute(
          `ALTER TABLE ${table} CHANGE COLUMN motivo observacao TEXT NULL DEFAULT NULL`
        );
        console.log(`  ✓ Renomeado motivo → observacao em ${table}`);
      } catch (err) {
        console.log(`  ! Coluna motivo não encontrada ou erro ao renomear em ${table}: ${err.message}`);
      }
    }

    console.log('✓ Todas as migrações de renomeação concluídas!');
    await connection.end();
  } catch (error) {
    console.error('Erro ao executar migração:', error);
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  up();
}
