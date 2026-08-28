import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  id: z.string().regex(/^\d+$/, "ID da nota inválido."),
  status: z.enum(["Pendente", "Aprovado para Pagamento", "Divergência de Valor", "Erro de Imposto"]),
  logsAuditoria: z.string().trim().min(3).max(5000),
});

export type InputType = z.infer<typeof schema>;
export type OutputType = { id: string; status: InputType["status"]; message: string };

export async function postResultadoAuditoria(body: InputType, token: string): Promise<OutputType> {
  const response = await fetch("/_api/auditoria/resultado", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-audit-token": token },
    body: superjson.stringify(schema.parse(body)),
  });
  const data = superjson.parse<OutputType | { error: string }>(await response.text());
  if (!response.ok) throw new Error("error" in data ? data.error : "Falha ao atualizar auditoria.");
  return data as OutputType;
}
