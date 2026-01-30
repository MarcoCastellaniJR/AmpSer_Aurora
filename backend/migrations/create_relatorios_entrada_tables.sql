-- Tabela principal do relatório de entrada
CREATE TABLE relatorios_entrada (
  id INT PRIMARY KEY AUTO_INCREMENT,
  os_id INT NOT NULL,
  empresa_id INT,
  solicitante VARCHAR(255),
  cnpj VARCHAR(20),
  email_empresa VARCHAR(255),
  endereco VARCHAR(255),
  telefone_empresa VARCHAR(20),
  cep VARCHAR(10),
  tecnico VARCHAR(255),
  data_avaliacao DATE,
  telefone_tecnico VARCHAR(20),
  email_tecnico VARCHAR(255),
  equipamento VARCHAR(255),
  maquina VARCHAR(255),
  status ENUM('rascunho', 'finalizado', 'enviado') DEFAULT 'rascunho',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (os_id) REFERENCES ordens_servico(id),
  FOREIGN KEY (empresa_id) REFERENCES empresas(id),
  INDEX idx_os (os_id),
  INDEX idx_empresa (empresa_id),
  INDEX idx_status (status)
);

-- Tabela de serviços dentro de cada relatório
CREATE TABLE relatorios_entrada_servicos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  relatorio_entrada_id INT NOT NULL,
  nome VARCHAR(255) NOT NULL,
  ordem INT DEFAULT 0,
  observacoes LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (relatorio_entrada_id) REFERENCES relatorios_entrada(id) ON DELETE CASCADE,
  INDEX idx_relatorio (relatorio_entrada_id),
  INDEX idx_ordem (ordem)
);

-- Tabela de fotos dos serviços
CREATE TABLE relatorios_entrada_servicos_fotos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  servico_id INT NOT NULL,
  titulo VARCHAR(255),
  arquivo_original VARCHAR(500),
  arquivo_anotado VARCHAR(500),
  anotacoes_json LONGTEXT,
  ordem INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (servico_id) REFERENCES relatorios_entrada_servicos(id) ON DELETE CASCADE,
  INDEX idx_servico (servico_id),
  INDEX idx_ordem (ordem)
);
