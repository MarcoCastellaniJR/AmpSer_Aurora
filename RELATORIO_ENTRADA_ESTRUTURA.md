# Estrutura de Relatório de Entrada (RelatorioIMG)

## 📋 Visão Geral

O Relatório de Entrada é um sistema completo para documentar avaliações de equipamentos com:
- Múltiplos serviços por relatório
- Fotos anotadas com Fabric.js (setas, círculos, retângulos)
- Observações por serviço
- Armazenamento otimizado em backend

---

## 🗄️ Estrutura do Banco de Dados

### Tabela: `relatorios_entrada`
Armazena as informações principais do relatório de entrada.

```sql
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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Campos:**
- `os_id`: Referência para a Ordem de Serviço
- `empresa_id`: Referência para a empresa cliente
- `status`: Controla o estado do relatório (rascunho, finalizado ou enviado)

---

### Tabela: `relatorios_entrada_servicos`
Armazena os serviços dentro de cada relatório.

```sql
CREATE TABLE relatorios_entrada_servicos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  relatorio_entrada_id INT NOT NULL,
  nome VARCHAR(255) NOT NULL,
  ordem INT DEFAULT 0,
  observacoes LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (relatorio_entrada_id) REFERENCES relatorios_entrada(id) ON DELETE CASCADE
);
```

**Campos:**
- `nome`: Descrição do serviço (ex: "Desmontagem do Cilindro")
- `ordem`: Ordem de exibição dos serviços
- `observacoes`: Observações gerais do serviço

---

### Tabela: `relatorios_entrada_servicos_fotos`
Armazena as fotos e anotações de cada serviço.

```sql
CREATE TABLE relatorios_entrada_servicos_fotos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  servico_id INT NOT NULL,
  titulo VARCHAR(255),
  arquivo_original VARCHAR(500),
  arquivo_anotado VARCHAR(500),
  anotacoes_json LONGTEXT,
  ordem INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (servico_id) REFERENCES relatorios_entrada_servicos(id) ON DELETE CASCADE
);
```

**Campos:**
- `titulo`: Título/descrição da foto
- `arquivo_original`: Caminho relativo da imagem original (ex: `OS_9595/servico_1/foto_1.jpg`)
- `arquivo_anotado`: Caminho relativo da imagem com anotações (ex: `OS_9595/servico_1/foto_1_anotada.png`)
- `anotacoes_json`: JSON exportado do Fabric.js com todas as anotações (setas, círculos, etc)
- `ordem`: Ordem das fotos dentro do serviço

---

## 📁 Estrutura de Pastas

```
uploads/relatorios_entrada/
├── OS_9595/
│   ├── servico_1_desmontagem/
│   │   ├── foto_1.jpg (imagem original)
│   │   ├── foto_1_anotada.png (com setas/círculos)
│   │   ├── foto_2.jpg
│   │   └── foto_2_anotada.png
│   ├── servico_2_limpeza/
│   │   ├── foto_1.jpg
│   │   └── foto_1_anotada.png
│   └── relatorio.json (metadados)
├── OS_9596/
│   └── ...
```

**Vantagens:**
- Fácil localizar relatórios por OS
- Organização por serviço dentro de cada OS
- Imagens originais separadas das anotadas
- Permite reconstruir o estado completo

---

## 🎨 Anotações (Fabric.js)

As anotações são salvas como JSON usando o método `canvas.toJSON()` do Fabric.js:

```json
{
  "version": "6.0.0",
  "objects": [
    {
      "type": "line",
      "left": 100,
      "top": 100,
      "x1": 0,
      "y1": 0,
      "x2": 100,
      "y2": 100,
      "stroke": "#ff0000",
      "strokeWidth": 4
    },
    {
      "type": "circle",
      "left": 150,
      "top": 150,
      "radius": 50,
      "fill": "transparent",
      "stroke": "#ff0000",
      "strokeWidth": 4
    }
  ]
}
```

**Para carregar novamente:**
```javascript
canvas.loadFromJSON(anotacoes_json, () => {
  canvas.renderAll();
});
```

---

## 🔄 Fluxo de Dados

### 1. **Adicionar Serviço**
```
[Clique em "+ Novo Serviço"]
  → Cria novo objeto Serviço na memória
  → Gera abas de navegação
  → Pronto para adicionar fotos
```

### 2. **Adicionar Fotos**
```
[Seleciona arquivo]
  → FileReader converte para base64
  → Armazena em estado React (mem ória)
  → Exibe preview
  → Pronto para anotar
```

### 3. **Anotar Foto**
```
[Clica em "Anotar"]
  → Abre ImageEditor (Fabric.js)
  → Usuário desenha setas/círculos
  → Clica "Salvar Anotações"
  → Canvas.toDataURL() → imagem anotada
  → Canvas.toJSON() → anotações em JSON
  → Armazena ambos em estado
```

### 4. **Salvar Relatório**
```
[Clica em "Salvar"]
  → Envia dados para backend:
    {
      relatorio: { os_id, empresa_id, ... },
      servicos: [
        {
          nome: "Desmontagem",
          observacoes: "...",
          fotos: [
            {
              titulo: "Vista geral",
              arquivo_original: base64,
              arquivo_anotado: base64,
              anotacoes_json: {...}
            }
          ]
        }
      ]
    }
  → Backend cria pastas e salva:
    - relatorios_entrada (BD)
    - relatorios_entrada_servicos (BD + arquivos)
    - relatorios_entrada_servicos_fotos (BD + arquivos)
  → Imagens salvas em /uploads/relatorios_entrada/OS_XXXX/
```

---

## 🔌 Endpoints da API (a implementar)

### POST `/api/relatorios-entrada`
Cria novo relatório de entrada

**Payload:**
```json
{
  "relatorio": {
    "os_id": 123,
    "empresa_id": 45,
    "solicitante": "João Silva",
    ...
  },
  "servicos": [
    {
      "nome": "Desmontagem",
      "observacoes": "...",
      "fotos": [...]
    }
  ]
}
```

### GET `/api/relatorios-entrada/:id`
Recupera relatório completo com fotos e anotações

### PUT `/api/relatorios-entrada/:id`
Atualiza relatório existente

### DELETE `/api/relatorios-entrada/:id`
Deleta relatório (cascata: serviços → fotos → arquivos)

---

## 💾 Salvar/Carregar Estado

### Estado do Componente (React)
```typescript
interface Servico {
  id: string;
  nome: string;
  fotos: Array<{
    id: string;
    titulo: string;
    url: string; // base64 ou caminho
    annotated?: string; // imagem anotada
    anotacoes?: any; // JSON do Fabric.js
  }>;
  observacoes: string;
}
```

### Persistência
1. **Local (memória)**: Estado React durante edição
2. **Banco de Dados**: Quando salva
3. **Sistema de Arquivos**: Imagens em `/uploads/relatorios_entrada/`

---

## 🎯 Otimizações Implementadas

1. **Imagens Comprimidas**
   - Detecta formato automaticamente
   - Converte PNG para JPG quando possível
   - Redimensiona se necessário (future: TinyPNG API)

2. **Estrutura de Pastas**
   - Por OS: rápido buscar todos relatórios de uma OS
   - Por Serviço: organização lógica
   - Original + Anotada: não perder dados

3. **JSON de Anotações**
   - Restaurável completamente
   - Ocupa pouca memória
   - Versão do Fabric.js salva

4. **Banco Normalizado**
   - Sem redundância
   - Índices em os_id, empresa_id, status
   - ON DELETE CASCADE para integridade

---

## 📝 Exemplos de Uso

### Criar novo relatório de entrada

```typescript
const servicos = [
  {
    id: 'servico_1',
    nome: 'Desmontagem do Cilindro',
    fotos: [
      {
        id: 'foto_1',
        titulo: 'Vista Geral',
        url: 'data:image/jpeg;base64,...',
        annotated: 'data:image/png;base64,...',
        anotacoes: { /* JSON do Fabric.js */ }
      }
    ],
    observacoes: 'Cilindro em bom estado'
  }
];

// Salvar
await fetch('/api/relatorios-entrada', {
  method: 'POST',
  body: JSON.stringify({ relatorio: {...}, servicos })
});
```

---

## 🚀 Próximos Passos

1. Implementar endpoints da API
2. Criar rota `/api/relatorios-entrada/upload` para imagens
3. Gerar PDF com fotos anotadas
4. Enviar relatório por email
5. Dashboard de histórico de relatórios
