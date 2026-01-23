-- Tabela de Metas Mensais
CREATE TABLE IF NOT EXISTS metas_mensais (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mes INT NOT NULL,
  ano INT NOT NULL,
  percentual_estimado DECIMAL(10, 2) DEFAULT 0,
  percentual_atual DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_mes_ano (mes, ano)
);

-- Inserir dados iniciais para todos os meses do ano atual (2026)
INSERT IGNORE INTO metas_mensais (mes, ano, percentual_estimado, percentual_atual) VALUES
(1, 2026, 0, 0),
(2, 2026, 0, 0),
(3, 2026, 0, 0),
(4, 2026, 0, 0),
(5, 2026, 0, 0),
(6, 2026, 0, 0),
(7, 2026, 0, 0),
(8, 2026, 0, 0),
(9, 2026, 0, 0),
(10, 2026, 0, 0),
(11, 2026, 0, 0),
(12, 2026, 0, 0);
