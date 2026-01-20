-- Tabela para armazenar relatórios técnicos
CREATE TABLE IF NOT EXISTS relatorios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  os_id INT,
  empresa_id INT,
  os_numero VARCHAR(50),
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  observacoes_gerais LONGTEXT,
  status ENUM('rascunho', 'finalizado', 'enviado') DEFAULT 'rascunho',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (os_id) REFERENCES os(id) ON DELETE SET NULL,
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE SET NULL,
  INDEX idx_os_id (os_id),
  INDEX idx_empresa_id (empresa_id),
  INDEX idx_status (status)
);

-- Tabela para armazenar vedações do relatório
CREATE TABLE IF NOT EXISTS relatorio_vedacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  relatorio_id INT NOT NULL,
  vedacao_id INT,
  medidas VARCHAR(255),
  quantidade INT DEFAULT 1,
  troca BOOLEAN DEFAULT FALSE,
  inclusao BOOLEAN DEFAULT FALSE,
  uso_id INT,
  observacoes LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE,
  FOREIGN KEY (vedacao_id) REFERENCES vedacao_opcoes(id) ON DELETE SET NULL,
  FOREIGN KEY (uso_id) REFERENCES uso_opcoes(id) ON DELETE SET NULL,
  INDEX idx_relatorio_id (relatorio_id),
  INDEX idx_vedacao_id (vedacao_id)
);

-- Tabela para observações/comentários sobre vedações
CREATE TABLE IF NOT EXISTS relatorio_observacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  relatorio_id INT NOT NULL,
  relatorio_vedacao_id INT,
  texto LONGTEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (relatorio_id) REFERENCES relatorios(id) ON DELETE CASCADE,
  FOREIGN KEY (relatorio_vedacao_id) REFERENCES relatorio_vedacoes(id) ON DELETE SET NULL,
  INDEX idx_relatorio_id (relatorio_id),
  INDEX idx_relatorio_vedacao_id (relatorio_vedacao_id)
);
