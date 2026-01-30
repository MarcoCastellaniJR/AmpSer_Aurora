-- Adicionar campos faltantes na tabela relatorio_entrada
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS os_numero VARCHAR(50) NULL AFTER os_id;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS solicitante VARCHAR(150) NULL AFTER empresa_nome;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS cnpj VARCHAR(20) NULL AFTER solicitante;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS email_empresa VARCHAR(150) NULL AFTER cnpj;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS endereco VARCHAR(300) NULL AFTER email_empresa;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS telefone_empresa VARCHAR(20) NULL AFTER endereco;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS cep VARCHAR(10) NULL AFTER telefone_empresa;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS tecnico VARCHAR(150) NULL AFTER cep;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS telefone_tecnico VARCHAR(20) NULL AFTER tecnico;
ALTER TABLE relatorio_entrada ADD COLUMN IF NOT EXISTS email_tecnico VARCHAR(150) NULL AFTER telefone_tecnico;

-- Verificar estrutura
DESCRIBE relatorio_entrada;
