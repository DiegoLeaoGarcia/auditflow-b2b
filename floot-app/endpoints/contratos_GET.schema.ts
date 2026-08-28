import superjson from "superjson";
export type OutputType={id:string;fornecedor:string;cnpj:string;valorContratado:string}[];
export async function getContratos():Promise<OutputType>{const r=await fetch("/_api/contratos");if(!r.ok)throw new Error("Não foi possível carregar os contratos.");return superjson.parse(await r.text())}
