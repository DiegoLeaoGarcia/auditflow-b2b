export const TAX_RATE = 0.07;
export const TAX_TOLERANCE = 0.01;

export function auditInvoice({ valorNota, valorContratado, impostoRetidoDeclarado }) {
  const invoice = Number(valorNota);
  const contract = Number(valorContratado);
  const declaredTax = Number(impostoRetidoDeclarado);

  if (![invoice, contract, declaredTax].every(Number.isFinite)) {
    throw new TypeError("Os valores da auditoria devem ser numéricos.");
  }
  if (invoice <= 0 || contract < 0 || declaredTax < 0) {
    throw new RangeError("Os valores da auditoria estão fora do intervalo permitido.");
  }

  const expectedTax = Number((invoice * TAX_RATE).toFixed(2));
  const taxDifference = Number(Math.abs(declaredTax - expectedTax).toFixed(2));

  if (invoice > contract) {
    return { status: "Divergência de Valor", expectedTax, taxDifference };
  }
  if (taxDifference > TAX_TOLERANCE) {
    return { status: "Erro de Imposto", expectedTax, taxDifference };
  }
  return { status: "Aprovado para Pagamento", expectedTax, taxDifference };
}
