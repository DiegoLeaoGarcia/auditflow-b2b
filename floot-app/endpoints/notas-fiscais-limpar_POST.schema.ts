import superjson from "superjson";
export type OutputType={message:string};
export async function postLimparNotas():Promise<OutputType>{const r=await fetch("/_api/notas-fiscais-limpar",{method:"POST",headers:{"Content-Type":"application/json"},body:superjson.stringify({confirmar:true})});const data=superjson.parse<OutputType|{error:string}>(await r.text());if(!r.ok)throw new Error("error" in data?data.error:"Falha ao limpar notas.");return data as OutputType}
