-- Alterar colunas de metas_mensais de INT para DECIMAL(10,2) para suportar casas decimais
ALTER TABLE metas_mensais 
MODIFY COLUMN percentual_estimado DECIMAL(10, 2) DEFAULT 0,
MODIFY COLUMN percentual_atual DECIMAL(10, 2) DEFAULT 0;

-- Confirmação
SELECT 'Colunas alteradas com sucesso para suportar casas decimais!' AS status;
