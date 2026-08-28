import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { FileCheck2, LayoutDashboard, ReceiptText } from "lucide-react";
import styles from "./PortalLayout.module.css";

export default function PortalLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  return <div className={styles.app}>
    <header className={styles.header}>
      <Link to="/" className={styles.brand}><span><FileCheck2 size={22}/></span><div><strong>AuditFiscal</strong><small>Portal B2B</small></div></Link>
      <nav>
        <Link to="/" className={location.pathname === "/" ? styles.active : ""}><ReceiptText size={17}/> Fornecedor</Link>
        <Link to="/financeiro" className={location.pathname === "/financeiro" ? styles.active : ""}><LayoutDashboard size={17}/> Financeiro</Link>
      </nav>
    </header>
    {children}
  </div>;
}
