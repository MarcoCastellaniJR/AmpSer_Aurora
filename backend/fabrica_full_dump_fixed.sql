-- Full DB dump for 'fabrica' (schema + data)
-- Generated from project db_estrutura on local workspace
-- Import on destination with: mysql -u root -p < fabrica_full_dump_fixed.sql

DROP DATABASE IF EXISTS fabrica;
CREATE DATABASE fabrica CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE fabrica;

-- =========================
-- Chat table
-- =========================
CREATE TABLE IF NOT EXISTS chat_message (
  id INT AUTO_INCREMENT PRIMARY KEY,
  os_id INT NOT NULL,
  autor VARCHAR(100) NOT NULL,
  texto TEXT NULL,
  imagem VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_chat_os (os_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================
-- Pedido compra and items
-- =========================
CREATE TABLE IF NOT EXISTS pedido_compra (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(100) NULL,
  os_id INT NULL,
  fornecedor VARCHAR(200) NULL,
  observacoes TEXT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pedido_os (os_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS pedido_item (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  nome VARCHAR(255) NULL,
  descricao VARCHAR(500) NOT NULL,
  medida_final VARCHAR(100) NULL,
  medida_sobremetal VARCHAR(100) NULL,
  material VARCHAR(200) NULL,
  observacao TEXT NULL,
  processo_link VARCHAR(500) NULL,
  imagem VARCHAR(500) NULL,
  quantidade DECIMAL(10,2) DEFAULT 1,
  preco DECIMAL(12,2) NULL,
  status ENUM('aguardando','cotado','pedido','entregue','nao tem') NOT NULL DEFAULT 'aguardando',
  ativo TINYINT(1) DEFAULT 1,
  data_prevista_compra DATE NULL,
  data_compra_efetivada DATE NULL,
  data_prevista_entrega DATE NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_item_pedido (pedido_id),
  CONSTRAINT fk_item_pedido FOREIGN KEY (pedido_id) REFERENCES pedido_compra(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================
-- OS table (placeholder - assumes table exists in main DB)
-- =========================
-- Creating minimal os table for demo purposes
CREATE TABLE IF NOT EXISTS os (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(100) NULL,
  descricao VARCHAR(500) NULL,
  status VARCHAR(50) NULL,
  data_inicio DATE NULL,
  data_fim DATE NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_os_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================
-- Processo table (placeholder)
-- =========================
CREATE TABLE IF NOT EXISTS processo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  prioridade ENUM('baixa','media','alta','critica') NOT NULL DEFAULT 'media',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================
-- Peca table (placeholder)
-- =========================
CREATE TABLE IF NOT EXISTS peca (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  pedido_item_id INT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY fk_peca_pedido_item (pedido_item_id),
  CONSTRAINT fk_peca_pedido_item FOREIGN KEY (pedido_item_id) REFERENCES pedido_item(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================
-- Test / sample data
-- =========================
-- Employees
CREATE TABLE IF NOT EXISTS funcionarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO funcionarios (nome) VALUES
('João Silva'),
('Maria Oliveira'),
('Carlos Santos'),
('Ana Costa'),
('Pedro Lima');

-- Sample OS rows
INSERT IGNORE INTO os (codigo, descricao, status, data_inicio, data_fim) VALUES
('OS-2026-001', 'Manutenção preventiva', 'ativa', '2026-01-01', NULL),
('OS-2026-002', 'Reparo hidráulico', 'ativa', '2026-01-05', NULL),
('OS-2026-003', 'Instalação elétrica', 'ativa', '2026-01-10', '2026-01-15'),
('OS-2026-004', 'Revisão mecânica', 'ativa', '2026-01-15', NULL),
('OS-2026-005', 'Calibração equipamentos', 'ativa', '2026-01-20', NULL);

-- Sample pedido_compra
INSERT INTO pedido_compra (codigo, os_id, fornecedor, observacoes) VALUES
('PC-001', 1, 'Fornecedor A', 'Peças para manutenção'),
('PC-002', 2, 'Fornecedor B', 'Materiais hidráulicos'),
('PC-003', 4, 'Fornecedor C', 'Componentes mecânicos');

-- Sample pedido_item
INSERT INTO pedido_item (pedido_id, nome, descricao, medida_final, medida_sobremetal, material, observacao, quantidade, preco, status, data_prevista_compra, data_compra_efetivada) VALUES
(1, 'Parafuso M10', 'Parafuso para fixação', '10mm', '12mm', 'Aço', 'Urgente', 50, 0.50, 'entregue', NULL, '2026-01-03'),
(1, 'Óleo lubrificante', 'Óleo para motores', NULL, NULL, 'Óleo sintético', NULL, 10, 20.00, 'pedido', '2026-01-02', NULL),
(2, 'Mangueira hidráulica', 'Mangueira 1/2"', '500mm', '520mm', 'Borracha', 'Verificar pressão', 2, 15.00, 'cotado', NULL, NULL),
(3, 'Rolamento 6205', 'Rolamento para eixo', '25mm', '26mm', 'Aço', NULL, 4, 5.00, 'aguardando', NULL, NULL);

-- =========================
-- End of dump
-- =========================
