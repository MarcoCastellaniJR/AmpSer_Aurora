-- Tabela principal de relatórios de cilindro
CREATE TABLE IF NOT EXISTS relatorio_cilindro (
  id INT AUTO_INCREMENT PRIMARY KEY,
  os_id INT NOT NULL,
  haste_detalhe TEXT,
  haste_medida VARCHAR(255),
  haste_troca VARCHAR(10) DEFAULT 'NAO',
  camisa_detalhe TEXT,
  camisa_medida VARCHAR(255),
  camisa_troca VARCHAR(10) DEFAULT 'NAO',
  portico_detalhe TEXT,
  portico_medida VARCHAR(255),
  portico_troca VARCHAR(10) DEFAULT 'NAO',
  observacoes_vedacoes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (os_id) REFERENCES ordem_servico(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de vedações do relatório
CREATE TABLE IF NOT EXISTS relatorio_vedacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  relatorio_id INT NOT NULL,
  vedacao_id INT NOT NULL,
  quantidade INT DEFAULT 1,
  observacao TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (relatorio_id) REFERENCES relatorio_cilindro(id) ON DELETE CASCADE,
  FOREIGN KEY (vedacao_id) REFERENCES vedacao_opcoes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Verificar se a tabela vedacao_opcoes existe, se não, criar
CREATE TABLE IF NOT EXISTS vedacao_opcoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir algumas vedações de exemplo se a tabela estiver vazia
INSERT IGNORE INTO vedacao_opcoes (id, nome) VALUES
(1, 'Anel O-Ring NBR'),
(2, 'Anel O-Ring Viton'),
(3, 'Retentor Simples'),
(4, 'Retentor Duplo'),
(5, 'Gaxeta de Bronze'),
(6, 'Anel de Vedação PU'),
(7, 'Anel de Desgaste'),
(8, 'Junta Metálica');
