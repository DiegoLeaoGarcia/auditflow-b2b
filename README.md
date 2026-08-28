<p align="center">
  <img src="assets/auditflow-cover.svg" alt="AuditFlow — Portal de Auditoria Fiscal B2B" width="100%">
</p>

<p align="center">
  <a href="https://github.com/DiegoLeaoGarcia/auditflow-b2b/actions/workflows/validate.yml"><img src="https://github.com/DiegoLeaoGarcia/auditflow-b2b/actions/workflows/validate.yml/badge.svg" alt="Quality Gate"></a>
  <img src="https://img.shields.io/badge/Floot-Full--Stack-087ea4" alt="Floot">
  <img src="https://img.shields.io/badge/n8n-Automation-ea4b71" alt="n8n">
  <img src="https://img.shields.io/badge/PostgreSQL-Database-336791" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Docker-Local%20Runtime-2496ed" alt="Docker">
</p>

# AuditFlow — Portal de Auditoria Fiscal B2B

Projeto full stack corporativo que recebe notas fiscais de fornecedores, registra os dados em PostgreSQL, executa regras automatizadas de auditoria no n8n e devolve o resultado ao dashboard financeiro.

## Visão geral

- Portal do fornecedor com identificação do contrato e envio da nota.
- Persistência em banco de dados antes do processamento externo.
- Webhook de auditoria exposto localmente com ngrok.
- Workflow n8n com três resultados: aprovado, divergência de valor e erro de imposto.
- Callback protegido para atualizar a nota no portal.
- Dashboard financeiro com indicadores, busca, filtros, status e logs.
- Tratamento resiliente: falha temporária no webhook não perde o registro salvo.

```mermaid
flowchart TD
    A[Portal do fornecedor - Floot] --> B[(PostgreSQL)]
    A --> C[Webhook público - ngrok]
    C --> D[Auditoria - n8n]
    D --> E[Callback protegido - Floot]
    E --> B
    B --> F[Dashboard financeiro]
```

## Tecnologias

Floot, React, TypeScript, PostgreSQL, SQL, n8n, Docker, ngrok, APIs REST, webhooks, JSON, JavaScript e validação de dados.

## Demonstração visual

### Painel do fornecedor

<p align="center">
  <img src="docs/screenshots/painel-fornecedor.jpg" alt="Painel do fornecedor do AuditFlow" width="100%">
</p>

### Dashboard financeiro

<p align="center">
  <img src="docs/screenshots/dashboard-financeiro.jpg" alt="Dashboard financeiro do AuditFlow" width="100%">
</p>

### Workflow de auditoria

<p align="center">
  <img src="docs/screenshots/n8n-workflow.svg" alt="Workflow n8n do AuditFlow" width="100%">
</p>

### Vídeo curto

[▶ Assistir à demonstração do AuditFlow](demo/auditflow-demo.mp4)

## Regras demonstrativas

| Condição | Resultado |
|---|---|
| Valor da nota maior que o valor contratado | Divergência de Valor |
| Diferença entre imposto declarado e esperado maior que R$ 0,01 | Erro de Imposto |
| Valor e imposto dentro das regras | Aprovado para Pagamento |

O workflow usa uma alíquota demonstrativa de 7%. Essa regra existe apenas para fins de portfólio e não representa orientação tributária.

## Estrutura

```text
auditflow-b2b/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── docs/
│   └── architecture.md
├── examples/
│   ├── aprovada.json
│   ├── divergencia-valor.json
│   └── erro-imposto.json
├── n8n/
│   └── auditflow-auditoria-fiscal-b2b.json
├── floot-app/
│   ├── components/
│   ├── endpoints/
│   ├── helpers/
│   └── pages/
├── src/
│   └── audit-rules.mjs
├── tests/
│   └── audit-rules.test.mjs
├── .github/workflows/
│   └── validate.yml
├── .env.example
├── docker-compose.yml
├── LICENSE
└── README.md
```

## Execução local do n8n

1. Duplique `.env.example` como `.env` e substitua os valores de exemplo.
2. Inicie o n8n:

   ```bash
   docker compose up -d
   ```

3. Abra `http://localhost:5678` e importe `n8n/auditflow-auditoria-fiscal-b2b.json`.
4. No PowerShell, autentique o ngrok uma única vez e abra o túnel:

   ```powershell
   ngrok config add-authtoken SEU_TOKEN_NGROK
   ngrok http 5678
   ```

5. Configure no Floot a URL de produção do webhook, por exemplo:

   ```text
   https://SEU-DOMINIO.ngrok-free.dev/webhook/auditoria
   ```

6. Use o mesmo segredo em `AUDIT_CALLBACK_TOKEN` no n8n e na credencial protegida do callback no Floot.
7. Publique o workflow e envie uma nota pelo portal.

## Banco de dados

O arquivo `database/schema.sql` documenta o modelo utilizado. `database/seed.sql` inclui fornecedores fictícios para demonstração. Não use os dados de exemplo em produção.

## Segurança

- O export do n8n foi higienizado: não contém token real nem dados fixados de execução.
- Segredos devem permanecer no `.env` ou em credenciais protegidas, nunca no Git.
- O callback exige o header `x-audit-token`.
- Em produção, recomenda-se autenticação de usuários, RBAC, trilha de auditoria imutável, rotação de chaves, rate limiting e infraestrutura gerenciada.
- O botão de limpeza deve ficar restrito a demonstrações ou administradores autorizados.

## Testes sugeridos

Use os três payloads em `examples/` para verificar cada ramificação. Confirme no n8n em **Executions** e depois atualize o dashboard financeiro.

Os testes automatizados das regras podem ser executados sem dependências externas:

```bash
npm test
npm run validate:workflow
```

O GitHub Actions repete esses testes, valida todos os JSONs e executa `docker compose config` a cada push e pull request.

## Código Floot

A pasta `floot-app/` contém um snapshot do código customizado usado no projeto: páginas React/TypeScript, estilos, componentes necessários, endpoints, schemas e helpers do banco. Os componentes genéricos não utilizados e arquivos internos gerados pela plataforma foram omitidos para manter o repositório focado e auditável.

## Limitações do portfólio

O código da aplicação foi criado no ambiente gerenciado do Floot; o snapshot incluído documenta a implementação customizada, mas não substitui o runtime proprietário da plataforma. O ngrok é usado apenas como túnel de demonstração local.

## English summary

AuditFlow is a full-stack B2B fiscal-audit portfolio project. A supplier submits an invoice through a Floot portal, PostgreSQL stores it, n8n applies demonstrative validation rules, and a protected callback updates the financial dashboard with the audit status and logs.

## Autor

Diego Rafael Leão Garcia — AI Automation & Full-Stack Applications

## Licença

MIT.
