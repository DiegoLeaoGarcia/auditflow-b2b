import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const path = new URL("../n8n/auditflow-auditoria-fiscal-b2b.json", import.meta.url);
const workflow = JSON.parse(await readFile(path, "utf8"));
const nodeNames = new Set(workflow.nodes.map((node) => node.name));

for (const required of [
  "Webhook",
  "Code in JavaScript",
  "Divergencia de Valor",
  "Erro de Imposto",
  "Aprovado Para Pagamento",
  "Atualizar Portal Floot",
]) {
  assert(nodeNames.has(required), `Nó obrigatório ausente: ${required}`);
}

assert.equal(workflow.active, false, "O workflow exportado deve permanecer inativo.");
assert.equal(workflow.pinData, undefined, "Dados de execução fixados não devem ser publicados.");

const tokenHeaders = workflow.nodes.flatMap(
  (node) => node.parameters?.headerParameters?.parameters ?? [],
).filter((header) => header.name === "x-audit-token");

assert(tokenHeaders.length > 0, "Header de autenticação não encontrado.");
assert(
  tokenHeaders.every((header) => header.value === "={{ $env.AUDIT_CALLBACK_TOKEN }}"),
  "O token deve ser referenciado exclusivamente por variável de ambiente.",
);

console.log("Workflow n8n validado com sucesso.");
