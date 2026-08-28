import superjson from "superjson";
import { db } from "../helpers/db";
import { schema, OutputType } from "./notas-fiscais_POST.schema";

export async function handle(request: Request) {
  let insertedId: string | undefined;
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    const row = await db.insertInto("notasFiscais")
      .values({ ...input, status: "Pendente", logsAuditoria: "Nota recebida e aguardando envio ao motor de auditoria." })
      .returning("id")
      .executeTakeFirstOrThrow();
    insertedId = String(row.id);
    const contract = await db.selectFrom("contratos")
      .select(["fornecedor", "valorContratado"])
      .where("cnpj", "=", input.cnpjFornecedor)
      .executeTakeFirstOrThrow();
    const webhookUrl = (process.env as Record<string, string | undefined>)["AUDIT_WEBHOOK_URL"];

    if (!webhookUrl) {
      await db.updateTable("notasFiscais")
        .set({ logsAuditoria: "Nota salva. Webhook ainda não configurado; aguardando reprocessamento." })
        .where("id", "=", insertedId).execute();
      return new Response(superjson.stringify({
        id: insertedId,
        message: "Nota registrada. A auditoria automática ficará disponível após configurar o webhook.",
        webhookEnviado: false,
      } satisfies OutputType), { status: 202 });
    }

    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        id: insertedId,
        status: "Pendente",
        fornecedor: contract.fornecedor,
        valorContratado: Number(contract.valorContratado),
        callbackUrl: new URL("/_api/auditoria/resultado", request.url).toString(),
      }),
    });
    if (!webhookResponse.ok) throw new Error(`Webhook respondeu com HTTP ${webhookResponse.status}.`);

    await db.updateTable("notasFiscais")
      .set({ logsAuditoria: `Nota enviada ao motor de auditoria em ${new Date().toISOString()}.` })
      .where("id", "=", insertedId).execute();
    return new Response(superjson.stringify({
      id: insertedId, message: "Nota enviada para auditoria com sucesso.", webhookEnviado: true,
    } satisfies OutputType), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao processar a nota.";
    if (insertedId) {
      await db.updateTable("notasFiscais")
        .set({ logsAuditoria: `Nota salva, mas o disparo falhou: ${message}` })
        .where("id", "=", insertedId).execute();
      return new Response(superjson.stringify({
        id: insertedId, message: `Nota registrada, mas o webhook falhou: ${message}`, webhookEnviado: false,
      } satisfies OutputType), { status: 202 });
    }
    return new Response(superjson.stringify({ error: message }), { status: 400 });
  }
}
