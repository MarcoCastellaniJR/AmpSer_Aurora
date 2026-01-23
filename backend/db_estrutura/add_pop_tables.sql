USE fabrica;

-- Tabela de peças para POP (Ponto de Operação)
CREATE TABLE IF NOT EXISTS pop_peca (
  id INT AUTO_INCREMENT PRIMARY KEY,
  os_id INT NULL,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT NULL,
  status ENUM('pendente', 'em_processo', 'concluida', 'rejeitada') NOT NULL DEFAULT 'pendente',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_peca_os (os_id),
  FOREIGN KEY (os_id) REFERENCES os(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabela de processos necessários para cada peça
CREATE TABLE IF NOT EXISTS pop_processo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  peca_id INT NOT NULL,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT NULL,
  status ENUM('nao_iniciado', 'em_andamento', 'concluido', 'falha') NOT NULL DEFAULT 'nao_iniciado',
  observacao TEXT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_processo_peca (peca_id),
  FOREIGN KEY (peca_id) REFERENCES pop_peca(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabela de fotos da verificação
CREATE TABLE IF NOT EXISTS pop_foto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  peca_id INT NOT NULL,
  descricao VARCHAR(255) NOT NULL,
  url VARCHAR(500) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_foto_peca (peca_id),
  FOREIGN KEY (peca_id) REFERENCES pop_peca(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
