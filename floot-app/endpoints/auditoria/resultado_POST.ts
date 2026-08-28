import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./resultado_POST.schema";

export async function handle(request: Request) {
  try {
    const expectedToken = (process.env as Record<string, string | undefined>)["AUDIT_CALLBACK_TOKEN"];
    if (!expectedToken) {
      return new Response(superjson.stringify({ error: "Token de callback não configurado." }), { status: 503 });
    }
    if (request.headers.get("x-audit-token") !== expectedToken) {
      return new Response(superjson.stringify({ error: "Não autorizado." }), { status: 401 });
    }
    const rawBody = await request.text();
    const decoded = JSON.parse(rawBody);
    const input = schema.parse(decoded && typeof decoded === "object" && "json" in decoded ? superjson.parse(rawBody) : decoded);
    const updated = await db.updateTable("notasFiscais")
      .set({ status: input.status, logsAuditoria: input.logsAuditoria })
      .where("id", "=", input.id)
      .returning(["id", "status"])
      .executeTakeFirst();
    if (!updated) {
      return new Response(superjson.stringify({ error: "Nota fiscal não encontrada." }), { status: 404 });
    }
    return new Response(superjson.stringify({
      id: String(updated.id),
      status: updated.status,
      message: "Resultado da auditoria atualizado com sucesso.",
    } satisfies OutputType));
  } catch (error) {
    return new Response(superjson.stringify({
      error: error instanceof Error ? error.message : "Falha ao atualizar auditoria.",
    }), { status: 400 });
  }
}
