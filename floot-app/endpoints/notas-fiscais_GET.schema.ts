import superjson from "superjson";
export type Status="Pendente"|"Aprovado para Pagamento"|"Divergência de Valor"|"Erro de Imposto";
export type Nota={id:string;numeroNota:string;cnpjFornecedor:string;fornecedor:string;valorNota:string;impostoRetidoDeclarado:string;status:Status;logsAuditoria:string;dataEnvio:string};
export type OutputType=Nota[];
export async function getNotasFiscais():Promise<OutputType>{const r=await fetch("/_api/notas-fiscais");if(!r.ok)throw new Error("Não foi possível carregar as notas.");return superjson.parse(await r.text())}
