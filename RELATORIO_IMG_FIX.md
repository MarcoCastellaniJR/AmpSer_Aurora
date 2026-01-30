# ✅ FIX: Relatório de Entrada (RelatorioIMG) - Salvar com Imagens Organizadas

## 🔧 Problemas Corrigidos

1. **Erro: Column count doesn't match value count at row 1**
   - Causa: Tentativa de inserir dados em colunas que não existiam
   - Solução: Tabela `relatorio_entrada` já possui todas as 25 colunas necessárias

2. **Gestão de Imagens**
   - Antes: Tentava salvar imagens como strings base64 no BD
   - Agora: Salva apenas imagens **anotadas** em pasta organizada do backend

## 📁 Estrutura de Pastas para Imagens

```
backend/public/relatoriosIMG/
  ├── 74-75-76/                    ← Pasta com código da OS (barra / substituída por -)
  │   ├── Cilindro_0_1706456234.png
  │   ├── Vedação_1_1706456235.png
  │   └── Junta_2_1706456236.png
  └── 9595/
      ├── Equipamento_0_1706456300.png
      └── Motor_1_1706456301.png
```

## 🔄 Fluxo de Salvamento

1. **Frontend** (RelatorioIMG/page.tsx):
   - Coleta dados do formulário + imagens anotadas em JSON
   - Envia POST para `/api/relatorios/entrada`
   - Payload contém apenas imagens **anotadas** (não originais)

2. **Backend** (server.js - POST /api/relatorios/entrada):
   - Recebe payload com imagens em base64
   - Cria pasta `backend/public/relatoriosIMG/{OS_NUMERO}`
   - Salva APENAS imagens anotadas como PNG
   - Gera JSON com referências aos arquivos:
     ```json
     [
       {
         "servico": "Cilindro",
         "arquivo": "Cilindro_0_1706456234.png",
         "caminhoRelativo": "/relatoriosIMG/74-75-76/Cilindro_0_1706456234.png"
       }
     ]
     ```
   - Salva JSON das imagens em BD (coluna `imagens`)

3. **Banco de Dados**:
   - Coluna `imagens` armazena JSON com referências (não base64)
   - 25 colunas para dados completos do relatório:
     - os_numero, data_entrada, empresa_id, empresa_nome
     - solicitante, cnpj, email_empresa, endereco
     - telefone_empresa, cep, tecnico, telefone_tecnico
     - email_tecnico, cliente_telefone, equipamento
     - fabricante, modelo, numero_serie, observacoes
     - imagens, ativo, created_at, relatorio_tecnico_id

## 📝 Campos da Tabela relatorio_entrada

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | int | PK Auto-increment |
| os_numero | varchar(60) | Número da OS |
| data_entrada | date | Data de entrada |
| empresa_id | int | ID da empresa |
| empresa_nome | varchar(200) | Nome da empresa |
| solicitante | varchar(150) | Pessoa que solicitou |
| cnpj | varchar(30) | CNPJ da empresa |
| email_empresa | varchar(150) | Email da empresa |
| endereco | text | Endereço da empresa |
| telefone_empresa | varchar(30) | Telefone da empresa |
| cep | varchar(12) | CEP |
| tecnico | varchar(150) | Técnico responsável |
| telefone_tecnico | varchar(30) | Telefone do técnico |
| email_tecnico | varchar(150) | Email do técnico |
| cliente_telefone | varchar(20) | Telefone do cliente |
| equipamento | varchar(150) | Equipamento avaliado |
| fabricante | varchar(100) | Fabricante do equipamento |
| modelo | varchar(100) | Modelo do equipamento |
| numero_serie | varchar(100) | Número de série |
| observacoes | text | Observações/Problemas |
| imagens | text | JSON com referências aos arquivos PNG |
| ativo | tinyint(1) | Status do relatório |
| created_at | timestamp | Data de criação |
| relatorio_tecnico_id | int | Vínculo com outro relatório |
| os_id | int | FK para tabela OS |

## 🔗 URLs das Imagens

Imagens salvas em `backend/public/relatoriosIMG/{OS}/*` são acessíveis via:
```
http://localhost:5000/relatoriosIMG/74-75-76/Cilindro_0_1706456234.png
```

Graças ao middleware `app.use(express.static('public'))` já configurado no backend.

## ✨ Melhorias Implementadas

### Backend (server.js)
- ✅ Novo processamento de imagens no POST `/api/relatorios/entrada`
- ✅ Criação automática de pasta por OS
- ✅ Salvamento de apenas imagens anotadas (sem originals)
- ✅ Geração de JSON com referências aos arquivos
- ✅ Logs detalhados de processamento

### Frontend (RelatorioIMG/page.tsx)
- ✅ Removido campo `osId` do payload (não existe na tabela)
- ✅ Mantém envio de apenas imagens anotadas
- ✅ Feedback visual: "Relatório carregado com sucesso!"

### Banco de Dados
- ✅ Criado script `alter_relatorio_entrada.mjs` para verificar estrutura
- ✅ Confirmadas todas as 25 colunas necessárias
- ✅ Criada pasta `backend/public/relatoriosIMG` para armazenar arquivos

## 🧪 Como Testar

1. Abrir página RelatorioIMG
2. Preencher formulário (empresa, técnico, etc)
3. Usar GerenciadorServicos para adicionar fotos e anotações
4. Clicar em "Salvar"
5. Verificar:
   - ✅ Mensagem "Relatório de Entrada salvo com sucesso!"
   - ✅ Pasta criada em `backend/public/relatoriosIMG/{OS_NUMERO}/`
   - ✅ Imagens PNG salvas na pasta
   - ✅ Registro criado no BD (tabela relatorio_entrada)

## 📋 Próximos Passos (Opcional)

- [ ] Adicionar validação de campos obrigatórios
- [ ] Implementar edição/atualização de relatórios existentes
- [ ] Criar página para visualizar relatórios salvos
- [ ] Adicionar botão de download das imagens por OS
- [ ] Integrar com sistema de email para envio automático

---
**Status**: ✅ Pronto para uso
**Data**: 29 de janeiro de 2026
**Versão**: RelatorioIMG v2.0
