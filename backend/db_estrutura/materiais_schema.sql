-- Criar tabela de materiais
CREATE TABLE IF NOT EXISTS `materiais` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(255) NOT NULL UNIQUE,
  `descricao` TEXT,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir materiais padrão
INSERT IGNORE INTO `materiais` (nome, descricao) VALUES
('Aço carbono', 'Aço carbono comum - Resistência média'),
('Aço inoxidável', 'Aço inoxidável 304/316 - Alta resistência à corrosão'),
('Alumínio', 'Alumínio 6061 - Leve e resistente'),
('Bronze', 'Bronze fosforoso - Alta rigidez'),
('Cobre', 'Cobre puro - Excelente condução térmica'),
('Latão', 'Latão 60/40 - Boa usinabilidade'),
('Ferro fundido', 'Ferro fundido cinzento - Fácil moldagem'),
('Teflon (PTFE)', 'Politetrafluoretileno - Baixo atrito'),
('Nylon', 'Poliamida 6 - Resistente ao desgaste'),
('Borracha NBR', 'Borracha nitrílica - Boa elasticidade'),
('Aço galvanizado', 'Aço com revestimento de zinco'),
('Titânio', 'Titânio puro - Resistência à corrosão'),
('Silicone', 'Silicone de alta temperatura'),
('Poliuretano', 'Poliuretano elastômero'),
('Vidro', 'Vidro comum/temperado');
