import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { getSession } from "../utils/auth";
import AdminNavbar from "../components/AdminNavbar";
import AdminFooter from "../components/AdminFooter";
import "./admin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function api(path) {
  const res = await fetch(`${API_BASE}${path}`);
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) throw new Error(typeof data === "string" ? data : data?.message || `Error ${res.status}`);
  return data;
}

function Badge({ value, variant = "neutral" }) {
  return <span className={`ax-badge ax-badge--${variant}`}>{value}</span>;
}

function sv(s) {
  const v = String(s).toUpperCase();
  if (["SUCCESS","COMPLETED","ACTIVE"].includes(v)) return "green";
  if (["PENDING","PROCESSING"].includes(v)) return "amber";
  if (["FAILED","REVERSED","CANCELLED"].includes(v)) return "red";
  return "neutral";
}

const TOOLTIP  = { backgroundColor: "#060c18", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 0, color: "#e2e8f0", fontSize: 11 };
const TX_COLORS = ["#60a5fa","#4ade80","#f59e0b","#a78bfa","#38bdf8","#f87171","#34d399"];

export default function AdminLedger() {
  const session = getSession();
  if (!session?.userId)           return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN")   return <Navigate to="/dashboard" replace />;

  const [txs,     setTxs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState("");
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    api("/api/admin/transactions")
      .then(d => setTxs(Array.isArray(d) ? d : []))
      .catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  }, []);

  const q = search.trim().toLowerCase();
  const filtered = useMemo(() =>
    !q ? txs : txs.filter(t =>
      ["referenceNumber","description","transactionType","accountNumber"].some(k =>
        String(t[k] ?? "").toLowerCase().includes(q)
      )
    ),
  [txs, q]);

  const typeData = useMemo(() => {
    const c = {};
    txs.forEach(t => { const tp = t.transactionType || t.type || "UNK"; c[tp] = (c[tp]||0)+1; });
    return Object.entries(c).map(([name,value]) => ({name,value}));
  }, [txs]);

  const totalVolume = useMemo(() =>
    txs.reduce((s, t) => s + Math.abs(Number(t.amount ?? t.transactionAmount ?? 0)), 0),
  [txs]);

  return (
    <div className="ax-shell">
      <AdminNavbar />

      <div className={`ax-ribbon${msg ? " ax-ribbon--err" : ""}`}>
        <span className="ax-ribbon-dot" />
        {msg || (loading ? "Loading transactions…" : `${txs.length} ledger event(s)`)}
      </div>

      <motion.section
        className="ax-hero"
        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="ax-hero-badge">◉ Ledger</div>
        <h1 className="ax-hero-title">Transaction Ledger</h1>
        <p className="ax-hero-sub">
          Monitor all platform-wide transaction activity. Filter by type, reference, description, or account number. Total volume: ₹{totalVolume.toLocaleString("en-IN")}.
        </p>
      </motion.section>

      {/* Chart */}
      {typeData.length > 0 && (
        <section className="ax-charts-section">
          <div className="ax-charts-grid">
            <div className="ax-chart-card">
              <div className="ax-chart-title">Transactions by Type</div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={typeData} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.26)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="value" name="Count" radius={[2,2,0,0]}>
                    {typeData.map((_, i) => <Cell key={i} fill={TX_COLORS[i % TX_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="ax-chart-card">
              <div className="ax-chart-title">Volume Summary</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>
                {[
                  ["Total Events",    txs.length],
                  ["Total Volume",    `₹${totalVolume.toLocaleString("en-IN")}`],
                  ["Distinct Types",  typeData.length],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: 8 }}>
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.38)" }}>{k}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="ax-actions-bar">
        <span className="ax-actions-label">Search</span>
        <input
          className="ax-search"
          placeholder="Reference, description, type, or account…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <section className="ax-section">
        <div className="ax-section-head">
          <span className="ax-section-title">Ledger Entries</span>
          <span className="ax-section-count">{filtered.length} result(s)</span>
        </div>

        {loading ? (
          <div className="ax-loading">Loading transactions…</div>
        ) : (
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead>
                <tr>
                  <th>Date</th><th>Reference</th><th>Description</th>
                  <th>Type</th><th>Account</th><th>Amount</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="ax-empty">No transactions recorded.</td></tr>
                )}
                {filtered.map((t, i) => (
                  <tr key={i}>
                    <td style={{ whiteSpace: "nowrap" }}>{t.transactionDate || t.createdAt || "—"}</td>
                    <td className="ax-td-mono">{t.referenceNumber || t.referenceId || "—"}</td>
                    <td className="ax-td-wrap">{t.description || "—"}</td>
                    <td>{t.transactionType || t.type || "—"}</td>
                    <td className="ax-td-mono">{t.accountNumber || t.accountId || "—"}</td>
                    <td className="ax-td-num">
                      ₹{Number(t.amount ?? t.transactionAmount ?? 0).toLocaleString("en-IN")}
                    </td>
                    <td><Badge value={t.status || "—"} variant={sv(t.status)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AdminFooter />
    </div>
  );
}
