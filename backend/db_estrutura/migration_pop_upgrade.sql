-- Migration para adicionar novos campos ao POP
-- Executar no MySQL: mysql -u root -p fabrica < migration_pop_upgrade.sql

-- Adicionar coluna para número de POP (único)
ALTER TABLE pop_peca ADD COLUMN numero_pop INT UNIQUE NOT NULL DEFAULT 1 AFTER id;

-- Adicionar coluna para descrição da tarefa
ALTER TABLE pop_peca ADD COLUMN descricao_tarefa TEXT AFTER descricao;

-- Adicionar coluna para dados customizáveis (JSON)
ALTER TABLE pop_peca ADD COLUMN dados_json JSON DEFAULT NULL AFTER descricao_tarefa;

-- Criar índice para número de POP para acesso mais rápido
CREATE INDEX idx_numero_pop ON pop_peca(numero_pop);

-- Verificar estrutura resultante
DESC pop_peca;

-- Exemplo de dados que será armazenado em dados_json:
-- {
--   "temperatura_ideal": "30°C",
--   "tipo_limpeza": "com água",
--   "duracao_ciclo": "45 minutos",
--   "dados_customizados": {...}
-- }
