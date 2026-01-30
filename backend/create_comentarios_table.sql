-- Tabela para comentários dos orçamentos
CREATE TABLE IF NOT EXISTS orcamento_comentarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orcamento_id INT NOT NULL,
  usuario_nome VARCHAR(255) NOT NULL,
  comentario TEXT NOT NULL,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orcamento_id) REFERENCES orcamentos(id) ON DELETE CASCADE,
  INDEX idx_orcamento (orcamento_id),
  INDEX idx_data (data_criacao)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
