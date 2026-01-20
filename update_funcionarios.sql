-- Script para atualizar a lista de funcionários
-- Limpar funcionários antigos
TRUNCATE TABLE funcionarios;

-- Inserir novos funcionários
INSERT INTO funcionarios (nome) VALUES 
('Leandro'),
('Mateus'),
('Murilo'),
('Andre'),
('Vinicius'),
('Marcos'),
('Marco'),
('Luan'),
('Danilo'),
('Rodrigo');

-- Verificar dados inseridos
SELECT * FROM funcionarios ORDER BY id ASC;
