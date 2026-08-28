import superjson from "superjson";
import { db } from "../helpers/db";
import { OutputType } from "./contratos_GET.schema";
export async function handle(){try{const rows=await db.selectFrom("contratos").selectAll().orderBy("fornecedor").execute();const result=rows.map(r=>({id:String(r.id),fornecedor:r.fornecedor,cnpj:r.cnpj,valorContratado:String(r.valorContratado)})) satisfies OutputType;return new Response(superjson.stringify(result))}catch(e){return new Response(superjson.stringify({error:e instanceof Error?e.message:"Erro ao carregar contratos."}),{status:500})}}
