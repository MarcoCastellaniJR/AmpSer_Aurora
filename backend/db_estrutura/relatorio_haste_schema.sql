-- Tabela para armazenar serviços de haste do relatório
CREATE TABLE IF NOT EXISTS relatorio_haste_servicos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  relatorio_id INT NOT NULL,
  servico VARCHAR(255) NOT NULL,
  sim BOOLEAN DEFAULT FALSE,
  nao BOOLEAN DEFAULT FALSE,
  dimensao VARCHAR(255),
  motivo LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE,
  INDEX idx_relatorio_id (relatorio_id)
);
