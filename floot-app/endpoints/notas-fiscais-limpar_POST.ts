import superjson from "superjson";
import { z } from "zod";
import { db } from "../helpers/db";
export async function handle(request:Request){try{const input=z.object({confirmar:z.literal(true)}).parse(superjson.parse(await request.text()));if(!input.confirmar)throw new Error("Confirmação obrigatória.");await db.deleteFrom("notasFiscais").execute();return new Response(superjson.stringify({message:"Tabela de notas limpa com sucesso."}))}catch(e){return new Response(superjson.stringify({error:e instanceof Error?e.message:"Falha ao limpar notas."}),{status:400})}}
