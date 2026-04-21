import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { getSession } from "../utils/auth";
import AdminNavbar from "../components/AdminNavbar";
import AdminFooter from "../components/AdminFooter";
import "./admin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function api(path, method = "GET", body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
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
  if (["ACTIVE","APPROVED"].includes(v)) return "green";
  if (["PENDING"].includes(v)) return "amber";
  if (["SUSPENDED","REJECTED","CLOSED","FAILED"].includes(v)) return "red";
  return "neutral";
}

const TOOLTIP = { backgroundColor: "#060c18", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 0, color: "#e2e8f0", fontSize: 11 };
const STATUS_COLORS = { ACTIVE: "#4ade80", PENDING: "#f59e0b", SUSPENDED: "#ef4444", REJECTED: "#ef4444", CLOSED: "#64748b" };
const TYPE_COLORS   = ["#60a5fa","#4ade80","#f59e0b","#a78bfa","#38bdf8","#f87171"];

export default function AdminAccounts() {
  const session = getSession();
  if (!session?.userId)           return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN")   return <Navigate to="/dashboard" replace />;

  const [accounts, setAccounts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [acting,   setActing]   = useState(false);
  const [search,   setSearch]   = useState("");
  const [toasts,   setToasts]   = useState([]);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t));
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 260);
    }, 3500);
  };

  const loadAccounts = useCallback(() =>
    api("/api/admin/accounts")
      .then(d => { setAccounts(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(e => { setMsg(e.message); setLoading(false); }),
  []);

  useEffect(() => { loadAccounts(); }, [loadAccounts]);

  const act = async (label, fn) => {
    try {
      setActing(true);
      await fn();
      addToast(`${label} successful`, "success");
      setLoading(true);
      await loadAccounts();
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActing(false);
    }
  };

  const approve = n => act("Approve", () => api(`/api/admin/accounts/${encodeURIComponent(n)}/approve`, "POST"));
  const reject  = n => act("Reject",  () => api(`/api/admin/accounts/${encodeURIComponent(n)}/reject`,  "POST"));
  const suspend = n => act("Suspend", () => api(`/api/admin/accounts/${encodeURIComponent(n)}/suspend`, "POST"));

  const q = search.trim().toLowerCase();
  const filtered = useMemo(() =>
    !q ? accounts : accounts.filter(a =>
      ["accountNumber","accountType","status","customerName"].some(k =>
        String(a[k] ?? "").toLowerCase().includes(q)
      )
    ),
  [accounts, q]);

  const statusData = useMemo(() => {
    const c = {};
    accounts.forEach(a => { const s = a.status || "UNK"; c[s] = (c[s]||0)+1; });
    return Object.entries(c).map(([name,value]) => ({name,value}));
  }, [accounts]);

  const typeData = useMemo(() => {
    const c = {};
    accounts.forEach(a => { const t = a.accountType || "UNK"; c[t] = (c[t]||0)+1; });
    return Object.entries(c).map(([name,value]) => ({name,value}));
  }, [accounts]);

  return (
    <div className="ax-shell">
      {/* TOAST NOTIFICATIONS */}
      <div className="ax-toast-wrap" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`ax-toast ax-toast--${t.type}${t.leaving ? " leaving" : ""}`}>
            <span className="ax-toast-icon">{t.type === "success" ? "✓" : t.type === "error" ? "✕" : "ℹ"}</span>
            {t.message}
          </div>
        ))}
      </div>

      <AdminNavbar />

      <div className="ax-ribbon">
        <span className="ax-ribbon-dot" />
        {loading ? "Loading accounts…" : `${accounts.length} account(s) total · ${accounts.filter(a => a.status === "PENDING").length} pending approval`}
      </div>

      <section className="ax-hero">
        <div className="ax-hero-badge">◉ Accounts</div>
        <h1 className="ax-hero-title">Account Control Center</h1>
        <p className="ax-hero-sub">
          Approve, reject, or suspend bank accounts. Monitor status and type distribution across all customer accounts in real time.
        </p>
      </section>

      {/* Charts */}
      <motion.section
        className="ax-charts-section"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="ax-charts-grid">
          <div className="ax-chart-card">
            <div className="ax-chart-title">Accounts by Status</div>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={46} outerRadius={72} paddingAngle={3} dataKey="value" nameKey="name">
                    {statusData.map((e, i) => <Cell key={i} fill={STATUS_COLORS[e.name] || "#64748b"} />)}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="ax-loading" style={{ padding: "28px 0" }}>No data</div>}
          </div>

          <div className="ax-chart-card">
            <div className="ax-chart-title">Accounts by Type</div>
            {typeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={typeData} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.26)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="value" name="Count" radius={[2,2,0,0]}>
                    {typeData.map((_, i) => <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="ax-loading" style={{ padding: "28px 0" }}>No data</div>}
          </div>
        </div>
      </motion.section>

      {/* Table */}
      <div className="ax-actions-bar">
        <span className="ax-actions-label">Search</span>
        <input
          className="ax-search"
          placeholder="Account number, customer, type, or status…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <section className="ax-section">
        <div className="ax-section-head">
          <span className="ax-section-title">Account Control</span>
          <span className="ax-section-count">{filtered.length} account(s)</span>
        </div>

        {loading ? (
          <div className="ax-loading">Loading…</div>
        ) : (
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead>
                <tr>
                  <th>Account Number</th><th>Customer</th><th>Type</th>
                  <th>Location</th><th>Balance</th><th>Status</th><th>Controls</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="ax-empty">No accounts match your search.</td></tr>
                )}
                {filtered.map(a => (
                  <tr key={a.accountId ?? a.accountNumber}>
                    <td className="ax-td-mono">{a.accountNumber}</td>
                    <td style={{ fontWeight: 500 }}>{a.customerName || a.customerId}</td>
                    <td>{a.accountType}</td>
                    <td>{a.locationType ? <span className="ax-loc-badge">{a.locationType.replace(/_/g," ")}</span> : <span style={{color:"rgba(255,255,255,0.2)"}}>—</span>}</td>
                    <td className="ax-td-num">₹{Number(a.balance ?? 0).toLocaleString("en-IN")}</td>
                    <td><Badge value={a.status || "-"} variant={sv(a.status)} /></td>
                    <td className="ax-td-actions">
                      <button className="ax-row-btn ax-row-btn--green" onClick={() => approve(a.accountNumber)} disabled={acting}>Approve</button>
                      <button className="ax-row-btn ax-row-btn--red"   onClick={() => reject(a.accountNumber)}  disabled={acting}>Reject</button>
                      <button className="ax-row-btn ax-row-btn--amber" onClick={() => suspend(a.accountNumber)} disabled={acting}>Suspend</button>
                    </td>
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
