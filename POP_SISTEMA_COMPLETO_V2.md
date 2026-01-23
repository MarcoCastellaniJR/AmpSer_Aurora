# 📋 Guia Completo - Sistema POP com Números, Dados JSON e Fotos Guia

## ✨ O que mudou?

O sistema POP agora é muito mais poderoso e customizável:

### 1️⃣ **Número de POP**
- Cada POP tem um número único (POP 1, POP 2, etc)
- Auto-incrementa automaticamente
- Permite localizar e acessar POPs facilmente depois

### 2️⃣ **Descrição da Tarefa (O que fazer?)**
- Campo específico para descrever AS ETAPAS a serem executadas
- Orienta a pessoa que vai fazer o checklist
- Exemplo: "1. Inspeção visual; 2. Teste de funcionamento; 3. Limpeza interna"

### 3️⃣ **Dados Customizados (JSON)**
- Adicione DADOS ESPECÍFICOS de cada máquina/peça
- Varia completamente de máquina para máquina
- Exemplos:
  - **Lavadora:** Temperatura ideal, Tipo de limpeza, Duração do ciclo, Capacidade
  - **Eixo Principal:** Velocidade máxima, Material, Diâmetro, Peso máximo
  - **Qualquer equipamento:** Voltagem, Peso, Dimensões, Marca, Modelo

### 4️⃣ **Fotos Guia**
- Adicione fotos DURANTE A CRIAÇÃO da POP
- Também pode adicionar fotos APÓS criação
- Orientam visualmente quem vai fazer o checklist
- Exemplos: foto do equipamento, diagrama, manual visual

---

## 🚀 Como Usar

### Passo 1: Criar uma Nova POP

```
1. Clique em "➕ Criar Nova POP"
2. Número POP: Deixar auto-incrementar (começa em 1)
3. Nome: "Lavadora" ou "Eixo Principal" ou "MÁQUINA 01"
4. Descrição: "Máquina de lavar automática modelo XL"
5. O que fazer: Descreva as etapas/processos
   Exemplo:
   - 1. Inspeção visual da máquina
   - 2. Teste de funcionamento em vazio
   - 3. Limpeza interna dos filtros
   - 4. Teste com carga normal
6. Fotos Guia: (Opcional) Selecione imagens
7. Clique: "✅ Criar POP #1"
```

### Passo 2: Adicionar Dados Customizados

```
Na seção "⚙️ Dados Customizados":

1. Nome do dado: "Temperatura Ideal"
   Valor: "30°C"
   → Clique "➕ Adicionar"

2. Nome do dado: "Tipo de Limpeza"
   Valor: "Com água morna"
   → Clique "➕ Adicionar"

3. Nome do dado: "Duração do Ciclo"
   Valor: "45 minutos"
   → Clique "➕ Adicionar"

Etc... adicione quantos forem necessários!
```

### Passo 3: Adicionar Processos (Etapas)

```
Na seção "🔧 Processos Necessários":

1. Nome do processo: "Inspeção Visual"
   Descrição: "Verificar se há danos visíveis"
   Status: "não_iniciado"
   Observação: "Prestar atenção em rachaduras"
   → Clique "➕ Adicionar Processo"

2. Nome do processo: "Teste de Funcionamento"
   Descrição: "Ligar a máquina e testar"
   Status: "não_iniciado"
   → Clique "➕ Adicionar Processo"

Etc... adicione todos os processos necessários!
```

### Passo 4: Adicionar Fotos de Guia Visual

```
Na seção "📸 Fotos da Verificação":

1. Clique em "Selecione uma foto"
2. Escolha uma imagem do seu computador
3. Preencha: "Descrição da foto"
   Exemplo: "Vista frontal do equipamento"
4. Clique "Upload"

Repita para adicionar múltiplas fotos!
```

### Passo 5: Finalizar e Acessar Depois

```
Depois que criar a POP:

1. O sistema salva tudo no banco de dados
2. Você pode FECHAR a página
3. Qualquer hora que voltar:
   - A POP estará lá
   - Selecione no dropdown: "POP #1 - Lavadora"
   - Continue editando quando quiser
```

---

## 📊 Estrutura de Dados (Banco de Dados)

A tabela `pop_peca` agora armazena:

```sql
CREATE TABLE pop_peca (
  id INT PRIMARY KEY,
  numero_pop INT UNIQUE,           -- POP 1, 2, 3...
  os_id INT,                        -- Opcional: vinculada a OS?
  nome VARCHAR(255),                -- "Lavadora", "Eixo Principal"
  descricao TEXT,                   -- Descrição curta
  descricao_tarefa TEXT,            -- O que fazer (etapas)
  dados_json JSON,                  -- Dados customizados (JSON livre)
  status ENUM(...),                 -- pendente, em_processo, etc
  criado_em TIMESTAMP,
  atualizado_em TIMESTAMP
);
```

### Exemplo de dados_json:
```json
{
  "Temperatura Ideal": "30°C",
  "Tipo de Limpeza": "Com água morna",
  "Duração do Ciclo": "45 minutos",
  "Capacidade": "10kg",
  "Voltagem": "220V"
}
```

---

## 🎯 Casos de Uso Reais

### 1. Lavadora Industrial
```
POP #1 - Lavadora
Dados:
- Temperatura Ideal: 30°C
- Tipo de limpeza: Com água morna
- Duração: 45 minutos
- Capacidade: 10kg
- Modelo: XL-2000

O que fazer:
1. Inspeção visual
2. Teste em vazio
3. Teste com carga
4. Limpeza interna
5. Calibração

Fotos: [Foto frontal] [Foto interna] [Diagrama]
```

### 2. Eixo Principal
```
POP #2 - Eixo Principal
Dados:
- Velocidade Máxima: 3000 RPM
- Diâmetro: 50mm
- Material: Aço Inox
- Peso: 15kg
- Comprimento: 200mm

O que fazer:
1. Verificar alinhamento
2. Teste de rotação
3. Medição de vibração
4. Limpeza e lubrificação

Fotos: [Vista geral] [Detalhe da rosca]
```

### 3. Qualquer Equipamento
```
POP #X - [Nome do Equipamento]
Dados: [O que for específico dessa máquina]
O que fazer: [Etapas de verificação]
Fotos: [Guias visuais]
```

---

## 💾 Armazenamento de Dados

### Dados armazenados em 3 tabelas:

#### 1. `pop_peca` (Principal)
- ID, Número POP, Nome, Descrição
- **Descrição da Tarefa** (O que fazer)
- **dados_json** (Temperatura, Velocidade, etc - LIVRE para variar)

#### 2. `pop_processo` (Processos/Etapas)
- ID, Peça ID, Nome, Descrição
- Status, Observação
- Criado em, Atualizado em

#### 3. `pop_foto` (Fotos)
- ID, Peça ID, Descrição
- URL da imagem
- Criado em

---

## 🔧 Exemplos de Dados Customizados

### Para Máquina de Lavar
```
Temperatura Ideal: 30°C
Tipo de limpeza: Com água
Duração: 45 minutos
Capacidade: 10kg
Voltagem: 220V
Frequência: 60Hz
Peso: 80kg
Modelo: XL-2000
Marca: Samsung
```

### Para Compressor
```
PSI Máximo: 150
PSI Mínimo: 90
Capacidade: 500L
Motor: 3HP
Voltagem: 220V
Óleo recomendado: ISO 32
Temperatura máxima: 80°C
Garantia: 12 meses
```

### Para Servidor/CPU
```
Processador: Intel i7
RAM: 64GB
HD: 1TB SSD
Voltagem: 110-240V
TDP: 95W
Temperatura Máx: 100°C
Freqência: 3.6GHz
Cache: 8MB
```

---

## 📈 Fluxo Completo

```
1. CRIAR POP
   ├─ Número automático (POP 1, 2, 3...)
   ├─ Nome (ex: Lavadora)
   ├─ Descrição (ex: Máquina industrial modelo XL)
   ├─ O que fazer (etapas detalhadas)
   ├─ Fotos guia (opcional, na criação)
   └─ Dados customizados (após criar, na edição)

2. ADICIONAR DADOS CUSTOMIZADOS
   ├─ Temperatura Ideal
   ├─ Tipo de limpeza
   ├─ Duração
   ├─ Capacidade
   └─ Etc... (quantos forem necessários)

3. ADICIONAR PROCESSOS (Etapas)
   ├─ Inspeção Visual
   ├─ Teste de Funcionamento
   ├─ Limpeza Interna
   └─ Etc...

4. ADICIONAR FOTOS
   ├─ Foto frontal
   ├─ Foto interna
   ├─ Diagrama
   └─ Etc...

5. USAR O CHECKLIST
   ├─ Marcar processos como concluído
   ├─ Adicionar observações
   ├─ Tirar novas fotos
   └─ Finalizar quando tudo pronto

6. ACESSAR DEPOIS
   └─ POP salva no banco de dados
      Pode voltar qualquer hora!
```

---

## 🎨 Dicas de Design

### Boas Práticas para Dados Customizados:
1. **Use nomes descritivos:** "Temperatura Ideal" em vez de "Temp"
2. **Inclua unidades:** "30°C" em vez de "30"
3. **Seja específico:** "Água morna" em vez de "Água"
4. **Agrupe informações:** Todos os parâmetros da máquina em um só POP

### Boas Práticas para Descrição de Tarefa:
1. **Numere as etapas:** "1. ..., 2. ..., 3. ..."
2. **Seja claro:** Use linguagem simples
3. **Seja detalhado:** Inclua o máximo possível de informação

### Boas Práticas para Fotos:
1. **Qualidade:** Use fotos bem iluminadas
2. **Ângulo:** Mostre a máquina por vários ângulos
3. **Detalhe:** Zoom em partes importantes
4. **Legenda:** Sempre descreva o que mostra

---

## ❓ FAQ

**P: Posso editar a POP depois?**
R: Sim! Tudo é editável. Selecione a POP e modifique qualquer coisa.

**P: Posso adicionar fotos depois?**
R: Sim! Na seção "📸 Fotos da Verificação" você pode adicionar sempre.

**P: Os dados JSON são obrigatórios?**
R: Não! Adicione apenas os que forem relevantes para essa máquina.

**P: Posso ter múltiplos POPs?**
R: Sim! Crie quantas quiser. Cada uma terá um número único.

**P: Como faço para deletar um POP?**
R: Por enquanto não tem botão, mas pode zerar os dados ou pedir ajuda.

**P: Os dados são salvos automaticamente?**
R: Não! Clique o botão "💾 Salvar Dados" para confirmar as mudanças.

---

## 📞 Suporte

Se tiver dúvidas:
1. Verifique este guia
2. Teste a funcionalidade
3. Entre em contato com o desenvolvedor

---

**Sistema POP Versão 2.0 - Com números, tarefas, dados customizados e fotos guia! 🎉**
