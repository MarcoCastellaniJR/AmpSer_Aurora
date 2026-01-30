-- Script para adicionar colunas de OS (Ordem de Serviço) à tabela orcamentos
-- Execute este script no MySQL para adicionar as colunas necessárias

USE fabrica;

-- Adicionar coluna os_codigo (código da OS)
ALTER TABLE orcamentos 
ADD COLUMN IF NOT EXISTS os_codigo VARCHAR(50) NULL 
COMMENT 'Código da Ordem de Serviço';

-- Adicionar coluna os_nome (nome/descrição da OS)
ALTER TABLE orcamentos 
ADD COLUMN IF NOT EXISTS os_nome VARCHAR(255) NULL 
COMMENT 'Nome ou descrição da Ordem de Serviço';

-- Criar índice para facilitar buscas por código da OS
CREATE INDEX IF NOT EXISTS idx_os_codigo ON orcamentos(os_codigo);

-- Verificar se as colunas foram criadas corretamente
SHOW COLUMNS FROM orcamentos LIKE 'os_%';

SELECT 'Colunas de OS adicionadas com sucesso!' AS status;
