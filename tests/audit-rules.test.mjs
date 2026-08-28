import test from "node:test";
import assert from "node:assert/strict";
import { auditInvoice } from "../src/audit-rules.mjs";

test("aprova nota dentro do contrato e com imposto correto", () => {
  const result = auditInvoice({
    valorNota: 1000,
    valorContratado: 500000,
    impostoRetidoDeclarado: 70,
  });
  assert.deepEqual(result, {
    status: "Aprovado para Pagamento",
    expectedTax: 70,
    taxDifference: 0,
  });
});

test("identifica valor superior ao contrato", () => {
  const result = auditInvoice({
    valorNota: 600000,
    valorContratado: 500000,
    impostoRetidoDeclarado: 42000,
  });
  assert.equal(result.status, "Divergência de Valor");
});

test("identifica imposto incorreto", () => {
  const result = auditInvoice({
    valorNota: 1000,
    valorContratado: 500000,
    impostoRetidoDeclarado: 20,
  });
  assert.equal(result.status, "Erro de Imposto");
  assert.equal(result.taxDifference, 50);
});

test("aceita diferença de até um centavo", () => {
  const result = auditInvoice({
    valorNota: 1000,
    valorContratado: 500000,
    impostoRetidoDeclarado: 70.01,
  });
  assert.equal(result.status, "Aprovado para Pagamento");
});

test("rejeita valores inválidos", () => {
  assert.throws(
    () => auditInvoice({ valorNota: "inválido", valorContratado: 10, impostoRetidoDeclarado: 1 }),
    TypeError,
  );
  assert.throws(
    () => auditInvoice({ valorNota: -1, valorContratado: 10, impostoRetidoDeclarado: 1 }),
    RangeError,
  );
});
