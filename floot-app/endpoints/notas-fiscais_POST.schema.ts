import { z } from "zod";
import superjson from "superjson";
export const schema=z.object({cnpjFornecedor:z.string().min(14),numeroNota:z.string().trim().min(1).max(80),valorNota:z.number().positive(),impostoRetidoDeclarado:z.number().min(0)});
export type InputType=z.infer<typeof schema>;
export type OutputType={id:string;message:string;webhookEnviado:boolean};
export async function postNotaFiscal(body:InputType):Promise<OutputType>{const r=await fetch("/_api/notas-fiscais",{method:"POST",headers:{"Content-Type":"application/json"},body:superjson.stringify(schema.parse(body))});const data=superjson.parse<OutputType|{error:string}>(await r.text());if(!r.ok)throw new Error("error" in data?data.error:"Falha ao enviar nota.");return data as OutputType}
