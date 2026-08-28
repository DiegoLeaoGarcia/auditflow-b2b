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

## Limitações do portfólio

Este repositório documenta a arquitetura, o workflow e a infraestrutura local. A aplicação visual e sua API foram construídas no Floot e dependem do projeto correspondente na plataforma. O ngrok é usado apenas como túnel de demonstração local.

## English summary

AuditFlow is a full-stack B2B fiscal-audit portfolio project. A supplier submits an invoice through a Floot portal, PostgreSQL stores it, n8n applies demonstrative validation rules, and a protected callback updates the financial dashboard with the audit status and logs.

## Autor

Diego Rafael Leão Garcia — AI Automation & Full-Stack Applications

## Licença

MIT.
