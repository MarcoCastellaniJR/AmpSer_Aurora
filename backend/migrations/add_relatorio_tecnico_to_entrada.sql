-- Migration: Adicionar associação entre Relatório de Entrada e Relatório Técnico
-- Data: 2026-01-26
-- Descrição: Permite que um Relatório de Entrada seja associado a um Relatório Técnico já existente

-- Adicionar coluna relatorio_tecnico_id (FK para relatórios na tabela relatorios)
ALTER TABLE relatorio_entrada
ADD COLUMN relatorio_tecnico_id INT NULL,
ADD CONSTRAINT fk_relatorio_tecnico 
  FOREIGN KEY (relatorio_tecnico_id) 
  REFERENCES relatorios(id) 
  ON DELETE SET NULL 
  ON UPDATE CASCADE;

-- Adicionar índice para melhorar performance de queries
CREATE INDEX idx_relatorio_tecnico_id ON relatorio_entrada(relatorio_tecnico_id);

-- Confirmar que a migração foi executada
SELECT 'Migração executada com sucesso!' as status;
