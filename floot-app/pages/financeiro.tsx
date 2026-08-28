import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { AlertTriangle, Banknote, CheckCircle2, ClipboardList, RefreshCw, Search, Trash2, X } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { getNotasFiscais, Nota, Status } from "../endpoints/notas-fiscais_GET.schema";
import { postLimparNotas } from "../endpoints/notas-fiscais-limpar_POST.schema";
import styles from "./financeiro.module.css";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const statusClass = (status: string) => "status" + status.replaceAll(" ", "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
type FilterStatus = Status | "Todos";

export default function Financeiro() {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<FilterStatus>("Todos");
  const [selected, setSelected] = useState<Nota | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    getNotasFiscais().then(setNotas).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const filtered = useMemo(() => notas.filter((nota) => {
    const term = search.toLowerCase().trim();
    const matchesSearch = !term || nota.numeroNota.toLowerCase().includes(term) || nota.fornecedor.toLowerCase().includes(term) || nota.cnpjFornecedor.includes(term);
    return matchesSearch && (status === "Todos" || nota.status === status);
  }), [notas, search, status]);

  const summary = useMemo(() => ({
    total: notas.length,
    pendentes: notas.filter((nota) => nota.status === "Pendente").length,
    aprovadas: notas.filter((nota) => nota.status === "Aprovado para Pagamento").length,
    valor: notas.reduce((sum, nota) => sum + Number(nota.valorNota), 0),
  }), [notas]);

  async function clear() {
    if (!window.confirm("Esta ação remove todas as notas de demonstração. Deseja continuar?")) return;
    try {
      await postLimparNotas();
      setNotas([]);
      setSelected(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Falha ao limpar notas.");
    }
  }

  return <>
    <Helmet>
      <title>Dashboard Financeiro | AuditFiscal</title>
      <meta name="description" content="Painel gerencial de auditoria de notas fiscais B2B." />
    </Helmet>
    <main className={styles.page}>
      <div className={styles.top}>
        <div><span>Visão gerencial</span><h1>Dashboard financeiro</h1><p>Acompanhe valores, pendências e o resultado de cada auditoria.</p></div>
        <div className={styles.actions}>
          <Button variant="outline" onClick={load} disabled={loading}><RefreshCw size={16} /> Atualizar</Button>
          <Button variant="outline" onClick={clear} disabled={!notas.length}><Trash2 size={16} /> Limpar demonstração</Button>
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.metrics}>
        <article><small>Notas recebidas</small><strong>{summary.total}</strong><ClipboardList size={20} /></article>
        <article><small>Pendentes</small><strong>{summary.pendentes}</strong><AlertTriangle size={20} /></article>
        <article><small>Aprovadas</small><strong>{summary.aprovadas}</strong><CheckCircle2 size={20} /></article>
        <article><small>Volume financeiro</small><strong>{brl.format(summary.valor)}</strong><Banknote size={20} /></article>
      </div>

      <section className={styles.card}>
        <div className={styles.cardTitle}>
          <div><h2>Notas fiscais recebidas</h2><span>{loading ? "Atualizando dados..." : `${filtered.length} de ${notas.length} registros`}</span></div>
          <div className={styles.filters}>
            <div className={styles.search}><Search size={16} /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar nota, fornecedor ou CNPJ" /></div>
            <Select value={status} onValueChange={(value) => setStatus(value as FilterStatus)}>
              <SelectTrigger className={styles.statusFilter}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os status</SelectItem>
                <SelectItem value="Pendente">Pendente</SelectItem>
                <SelectItem value="Aprovado para Pagamento">Aprovado para Pagamento</SelectItem>
                <SelectItem value="Divergência de Valor">Divergência de Valor</SelectItem>
                <SelectItem value="Erro de Imposto">Erro de Imposto</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table>
            <thead><tr><th>Nota fiscal</th><th>Fornecedor / CNPJ</th><th>Valor da nota</th><th>Imposto retido</th><th>Status</th><th /></tr></thead>
            <tbody>
              {filtered.map((nota) => <tr key={nota.id}>
                <td><strong>{nota.numeroNota}</strong><small>{new Date(nota.dataEnvio).toLocaleDateString("pt-BR")}</small></td>
                <td>{nota.fornecedor}<small>{nota.cnpjFornecedor}</small></td>
                <td className={styles.money}>{brl.format(Number(nota.valorNota))}</td>
                <td className={styles.money}>{brl.format(Number(nota.impostoRetidoDeclarado))}</td>
                <td><span className={styles[statusClass(nota.status)]}>{nota.status}</span></td>
                <td><button className={styles.detailsButton} onClick={() => setSelected(nota)}>Detalhes</button></td>
              </tr>)}
              {!loading && !filtered.length && <tr><td colSpan={6} className={styles.empty}>Nenhuma nota corresponde aos filtros selecionados.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {selected && <aside className={styles.auditPanel} aria-label="Detalhes da auditoria">
        <button className={styles.close} onClick={() => setSelected(null)} aria-label="Fechar detalhes"><X size={19} /></button>
        <span className={styles.panelKicker}>Trilha de auditoria</span>
        <h2>{selected.numeroNota}</h2>
        <p>{selected.fornecedor}<br /><small>{selected.cnpjFornecedor}</small></p>
        <dl>
          <div><dt>Valor da nota</dt><dd>{brl.format(Number(selected.valorNota))}</dd></div>
          <div><dt>Imposto declarado</dt><dd>{brl.format(Number(selected.impostoRetidoDeclarado))}</dd></div>
          <div><dt>Status atual</dt><dd><span className={styles[statusClass(selected.status)]}>{selected.status}</span></dd></div>
          <div><dt>Recebida em</dt><dd>{new Date(selected.dataEnvio).toLocaleString("pt-BR")}</dd></div>
        </dl>
        <div className={styles.log}><strong>Registro técnico</strong><p>{selected.logsAuditoria}</p></div>
      </aside>}
      {selected && <button className={styles.backdrop} onClick={() => setSelected(null)} aria-label="Fechar detalhes" />}
    </main>
  </>;
}
