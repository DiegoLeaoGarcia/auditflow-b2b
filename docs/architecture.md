# Arquitetura e contrato de integração

## Componentes

| Componente | Responsabilidade |
|---|---|
| Portal Floot | Formulário, validação, API, persistência e dashboard |
| PostgreSQL | Contratos, notas, status e logs de auditoria |
| ngrok | Exposição temporária do n8n local via HTTPS |
| n8n | Regras de auditoria, ramificações e callback |
| Callback Floot | Atualização autenticada do status e do log |

## Sequência

1. O fornecedor seleciona um CNPJ cadastrado.
2. O portal identifica o contrato correspondente.
3. O fornecedor informa número, valor e imposto da nota.
4. A API valida e salva a nota como `Pendente`.
5. A API envia o evento ao webhook de produção do n8n.
6. O n8n normaliza os dados e calcula o imposto demonstrativo esperado.
7. As condições classificam o resultado.
8. O n8n chama a URL de callback recebida no evento.
9. A API valida `x-audit-token` e atualiza status e logs.
10. O dashboard passa a exibir o resultado após a atualização.

## Campos esperados no webhook

| Campo | Tipo | Descrição |
|---|---|---|
| id | string ou número | ID da nota salva |
| cnpjFornecedor | string | CNPJ do contrato |
| numeroNota | string | Número da nota fiscal |
| fornecedor | string | Razão social |
| valorNota | número | Total informado |
| valorContratado | número | Limite do contrato |
| impostoRetidoDeclarado | número | Imposto informado |
| status | string | Estado inicial, normalmente Pendente |
| callbackUrl | string | Endpoint protegido para receber o resultado |

## Corpo do callback

```json
{
  "status": "Aprovado para Pagamento",
  "logsAuditoria": "Nota aprovada: valor dentro do limite e imposto validado."
}
```

Header obrigatório:

```text
x-audit-token: <segredo compartilhado>
```

## Resiliência

A nota é persistida antes do webhook. Se o n8n ou o túnel estiver indisponível, o registro permanece `Pendente`, permitindo reprocessamento posterior sem perda dos dados.
