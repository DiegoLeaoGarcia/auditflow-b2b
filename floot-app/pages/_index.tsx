import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { AlertCircle, Building2, CheckCircle2, FileSearch, Send, ShieldCheck } from "lucide-react";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { getContratos, OutputType as Contratos } from "../endpoints/contratos_GET.schema";
import { postNotaFiscal } from "../endpoints/notas-fiscais_POST.schema";
import styles from "./_index.module.css";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
function parseMoney(value: string) {
  return Number(value.replace(/\./g, "").replace(",", ".").replace(/[^0-9.]/g, ""));
}

export default function SupplierPanel() {
  const [contratos, setContratos] = useState<Contratos>([]);
  const [cnpj, setCnpj] = useState("");
  const [numero, setNumero] = useState("");
  const [valor, setValor] = useState("");
  const [imposto, setImposto] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [protocol, setProtocol] = useState("");
  const [webhookSent, setWebhookSent] = useState(false);

  useEffect(() => {
    getContratos().then(setContratos).catch((error) => {
      setState("error");
      setMessage(error.message);
    });
  }, []);

  const selectedContract = useMemo(() => contratos.find((item) => item.cnpj === cnpj), [contratos, cnpj]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    setMessage("");
    try {
      const result = await postNotaFiscal({
        cnpjFornecedor: cnpj,
        numeroNota: numero,
        valorNota: parseMoney(valor),
        impostoRetidoDeclarado: parseMoney(imposto),
      });
      setProtocol(`AUD-${new Date().getFullYear()}-${result.id.padStart(6, "0")}`);
      setWebhookSent(result.webhookEnviado);
      setMessage(result.message);
      setState("success");
      setNumero("");
      setValor("");
      setImposto("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Falha no envio.");
      setState("error");
    }
  }

  return <>
    <Helmet>
      <title>Painel do Fornecedor | AuditFiscal</title>
      <meta name="description" content="Envio seguro de notas fiscais para auditoria contratual." />
    </Helmet>
    <main className={styles.page}>
      <section className={styles.intro}>
        <div>
          <span className={styles.kicker}>Portal seguro B2B</span>
          <h1>Envio para auditoria fiscal</h1>
          <p>Registre a nota vinculada ao contrato. O financeiro acompanhará cada validação e divergência em uma trilha auditável.</p>
        </div>
        <div className={styles.flow}>
          <span className={styles.flowActive}>1<strong>Envio</strong></span>
          <i />
          <span>2<strong>Auditoria</strong></span>
          <i />
          <span>3<strong>Resultado</strong></span>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.cardHead}>
          <span><Building2 size={22} /></span>
          <div><h2>Dados da nota fiscal</h2><p>Preencha os campos conforme o documento emitido.</p></div>
          <small>Campos obrigatórios</small>
        </div>

        <form onSubmit={submit} className={styles.form}>
          {state === "success" && <div className={styles.noticeSuccess}>
            <CheckCircle2 size={22} />
            <div><strong>{message}</strong><span>Protocolo: {protocol} · {webhookSent ? "Enviado ao motor de auditoria" : "Aguardando integração"}</span></div>
          </div>}
          {state === "error" && <div className={styles.noticeError}><AlertCircle size={21} /><span>{message}</span></div>}

          <div className={styles.field}>
            <label>CNPJ do fornecedor</label>
            <Select value={cnpj} onValueChange={setCnpj}>
              <SelectTrigger><SelectValue placeholder={contratos.length ? "Selecione o contrato" : "Carregando contratos..."} /></SelectTrigger>
              <SelectContent>{contratos.map((contract) =>
                <SelectItem key={contract.id} value={contract.cnpj}>{contract.cnpj} — {contract.fornecedor}</SelectItem>
              )}</SelectContent>
            </Select>
          </div>

          {selectedContract && <div className={styles.contractSummary}>
            <FileSearch size={19} />
            <div><span>Contrato identificado</span><strong>{selectedContract.fornecedor}</strong></div>
            <div><span>Valor contratado</span><strong>{brl.format(Number(selectedContract.valorContratado))}</strong></div>
          </div>}

          <div className={styles.grid}>
            <div className={styles.field}><label htmlFor="numero">Número da nota fiscal</label><Input id="numero" value={numero} onChange={(event) => setNumero(event.target.value)} placeholder="Ex.: NF-2026-00125" required /></div>
            <div className={styles.field}><label htmlFor="valor">Valor total da nota</label><Input id="valor" value={valor} onChange={(event) => setValor(event.target.value)} inputMode="decimal" placeholder="R$ 0,00" required /></div>
          </div>

          <div className={styles.field}><label htmlFor="imposto">Imposto retido declarado</label><Input id="imposto" value={imposto} onChange={(event) => setImposto(event.target.value)} inputMode="decimal" placeholder="R$ 0,00" required /><small>Informe o total dos impostos retidos nesta nota.</small></div>

          <Button type="submit" size="lg" className={styles.submit} disabled={!cnpj || !numero || !valor || !imposto || state === "sending"}>
            <Send size={18} /> {state === "sending" ? "Registrando nota..." : "Enviar para Auditoria"}
          </Button>
        </form>
        <div className={styles.secure}><ShieldCheck size={17} /><span>Os dados são validados no servidor e salvos antes do disparo para auditoria.</span></div>
      </section>
    </main>
  </>;
}
