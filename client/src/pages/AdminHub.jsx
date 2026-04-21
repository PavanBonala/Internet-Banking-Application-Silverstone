import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { clearSession, getSession } from "../utils/auth";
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
  if (["ACTIVE","HEALTHY","APPROVED","RESOLVED","SUCCESS"].includes(v)) return "green";
  if (["PENDING","INVESTIGATING","REVIEW","MEDIUM"].includes(v)) return "amber";
  if (["SUSPENDED","REJECTED","FAILED","CLOSED","CRITICAL","HIGH"].includes(v)) return "red";
  return "neutral";
}

const TOOLTIP = {
  backgroundColor: "#060c18",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 0,
  color: "#e2e8f0",
  fontSize: 11,
};

const SEV_COLORS   = { HIGH: "#ef4444", CRITICAL: "#ef4444", MEDIUM: "#f59e0b", LOW: "#4ade80" };
const BAR_COLORS   = ["#60a5fa","#4ade80","#f59e0b","#a78bfa","#38bdf8","#f87171","#34d399"];
const STATUS_COLS  = { ACTIVE: "#4ade80", PENDING: "#f59e0b", SUSPENDED: "#ef4444", REJECTED: "#ef4444", CLOSED: "#64748b" };

const HUB_MODULE_ICONS = {
  customers: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  accounts:  "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10",
  ledger:    "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 12h6M9 16h4",
  fraud:     "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  modules:   "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572C2.57 14.924 2.57 12.426 4.326 12a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 0 0 2.572-1.065z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  audit:     "M9 12h6M9 16h6M9 8h6M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
  loans:     "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
  cards:     "M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z",
  rewards:   "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  travel:    "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z",
};

function AdminIcon({ name, size = 22, color = "currentColor" }) {
  const d = HUB_MODULE_ICONS[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const HUB_MODULES = [
  { key: "customers",  label: "Customers",           path: "/admin/customers", icon: "customers", desc: "View and search all registered customer profiles.", ac: "#60a5fa" },
  { key: "accounts",   label: "Account Control",     path: "/admin/accounts",  icon: "accounts",  desc: "Approve, reject, or suspend bank accounts.", ac: "#4ade80" },
  { key: "ledger",     label: "Transaction Ledger",  path: "/admin/ledger",    icon: "ledger",    desc: "Monitor all platform-wide transaction activity.", ac: "#38bdf8" },
  { key: "fraud",      label: "Fraud Alerts",         path: "/admin/fraud",     icon: "fraud",     desc: "Review and resolve fraud alerts and risk events.", ac: "#f59e0b" },
  { key: "modules",    label: "System Modules",      path: "/admin/modules",   icon: "modules",   desc: "Monitor backend module health and record counts.", ac: "#a78bfa" },
  { key: "audit",      label: "Audit Trail",          path: "/admin/audit",     icon: "audit",     desc: "Immutable log of all admin actions performed.", ac: "#34d399" },
  { key: "loans",      label: "Loan Management",      path: "/admin/loans",     icon: "loans",     desc: "Review, approve and reject customer loan applications.", ac: "#0a0a0a" },
  { key: "cards",      label: "Card Applications",    path: "/admin/cards",     icon: "cards",     desc: "Manage pending card issuance and approval requests.", ac: "#0a0a0a" },
  { key: "rewards",    label: "Rewards Centre",       path: "/admin/rewards",   icon: "rewards",   desc: "View all loyalty accounts and award bonus points.", ac: "#0a0a0a" },
  { key: "travel",     label: "Travel Bookings",      path: "/admin/travel",    icon: "travel",    desc: "Monitor all customer travel bookings system-wide.", ac: "#0a0a0a" },
];

const cAnim = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const iAnim = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } } };

function Count({ to }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (typeof to !== "number") { setVal(to); return; }
    let cur = 0;
    const step = Math.max(1, Math.ceil(to / 28));
    const id = setInterval(() => {
      cur = Math.min(cur + step, to);
      setVal(cur);
      if (cur >= to) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [to]);
  return <>{val}</>;
}

export default function AdminHub() {
  const navigate  = useNavigate();
  const session   = getSession();
  if (!session?.userId)           return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN")   return <Navigate to="/dashboard" replace />;

  const [overview,     setOverview]     = useState(null);
  const [accounts,     setAccounts]     = useState([]);
  const [fraudAlerts,  setFraudAlerts]  = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [modules,      setModules]      = useState([]);
  const [pendingLoans, setPendingLoans] = useState([]);
  const [pendingCards, setPendingCards] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [msg,          setMsg]          = useState("");
  const [acting,       setActing]       = useState(false);
  const [toasts,       setToasts]       = useState([]);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t));
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 260);
    }, 3500);
  };

  const loadData = async () => {
    try {
      const [ov, ac, fr, tr, mo, lo, ca] = await Promise.all([
        api("/api/admin/overview"),
        api("/api/admin/accounts"),
        api("/api/admin/fraud-alerts"),
        api("/api/admin/transactions"),
        api("/api/admin/modules/status"),
        api("/api/admin/loans"),
        api("/api/admin/cards/applications"),
      ]);
      setOverview(ov);
      setAccounts(Array.isArray(ac) ? ac : []);
      setFraudAlerts(Array.isArray(fr) ? fr : []);
      setTransactions(Array.isArray(tr) ? tr : []);
      setModules(Array.isArray(mo) ? mo : []);
      setPendingLoans((Array.isArray(lo) ? lo : []).filter(l => ["APPLIED", "UNDER_REVIEW"].includes(l.status)));
      setPendingCards((Array.isArray(ca) ? ca : []).filter(c => c.status === "PENDING_REVIEW"));
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const runFraudScan = async () => {
    try {
      await api("/api/admin/fraud-scan/run", "POST");
      addToast("Fraud scan complete — check Fraud Alerts for new findings.", "info");
    } catch (e) { addToast(e.message, "error"); }
  };

  const actOnAccount = async (accountNumber, action, label) => {
    setActing(true);
    try {
      await api(`/api/admin/accounts/${encodeURIComponent(accountNumber)}/${action}`, "POST");
      addToast(`Account ${accountNumber} ${label} successfully.`, "success");
      setLoading(true);
      await loadData();
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActing(false);
    }
  };

  const acctTypeData  = useMemo(() => {
    const c = {};
    accounts.forEach(a => { const t = a.accountType || "UNK"; c[t] = (c[t] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [accounts]);

  const acctStatusData = useMemo(() => {
    const c = {};
    accounts.forEach(a => { const s = a.status || "UNK"; c[s] = (c[s] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [accounts]);

  const fraudSevData  = useMemo(() => {
    const c = {};
    fraudAlerts.forEach(f => { const s = f.severity || "UNK"; c[s] = (c[s] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [fraudAlerts]);

  const txTypeData    = useMemo(() => {
    const c = {};
    transactions.forEach(t => { const tp = t.transactionType || t.type || "UNK"; c[tp] = (c[tp] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const openAlerts    = useMemo(() => fraudAlerts.filter(f => f.status !== "RESOLVED").slice(0, 6), [fraudAlerts]);
  // newest pending accounts first (backend already sorts newest first)
  const pendingAccts  = useMemo(() => accounts.filter(a => a.status === "PENDING").slice(0, 8), [accounts]);

  const stats = overview ? [
    { label: "CUSTOMERS",     value: overview.customersCount ?? 0,    sub: "Registered profiles",                            color: "#60a5fa" },
    { label: "ACCOUNTS",      value: overview.accountsCount ?? 0,     sub: `${overview.activeAccountsCount ?? 0} active`,    color: "#4ade80" },
    { label: "FRAUD ALERTS",  value: overview.fraudAlertsCount ?? 0,  sub: `${overview.openFraudAlertsCount ?? 0} open`,     color: "#f59e0b" },
    { label: "AUDIT ENTRIES", value: overview.auditLogsCount ?? 0,    sub: "Admin actions logged",                            color: "#a78bfa" },
    { label: "LEDGER EVENTS", value: overview.ledgerEventsCount ?? 0, sub: "Platform-wide events",                            color: "#38bdf8" },
    { label: "MODULE HEALTH", value: `${overview.healthyModules ?? 0}/${overview.totalModules ?? 0}`, sub: "Systems up",     color: "#4ade80" },
  ] : [];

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

      {/* STATUS RIBBON */}
      <motion.div
        className={`ax-ribbon${msg ? " ax-ribbon--err" : ""}`}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      >
        <span className="ax-ribbon-dot" />
        {msg || (loading
          ? "Loading dashboard data…"
          : `All systems operational · ${overview?.bankName || "Silverstone"} Admin Console · ${pendingAccts.length} pending approval${pendingAccts.length !== 1 ? "s" : ""}`
        )}
      </motion.div>

      {/* HERO */}
      <motion.section
        className="ax-hero"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
        >
          <div className="ax-hero-badge">◉ Central Authority</div>
          <h1 className="ax-hero-title">Admin Control<br />Dashboard</h1>
          <p className="ax-hero-sub">
            Full institutional oversight — customers, accounts, fraud detection, system modules, and immutable audit trail. All admin actions are permanently logged.
          </p>
        </motion.div>
      </motion.section>

      {/* STATS */}
      <AnimatePresence>
        {!loading && stats.length > 0 && (
          <motion.section
            className="ax-stats"
            variants={cAnim} initial="hidden" animate="show"
          >
            {stats.map((s) => (
              <motion.div
                key={s.label}
                className="ax-stat"
                style={{ "--ac": s.color }}
                variants={iAnim}
              >
                <div className="ax-stat-val">
                  {typeof s.value === "number" ? <Count to={s.value} /> : s.value}
                </div>
                <div className="ax-stat-label">{s.label}</div>
                <div className="ax-stat-sub">{s.sub}</div>
              </motion.div>
            ))}
          </motion.section>
        )}
      </AnimatePresence>

      {/* METRICS ROW */}
      {overview && (
        <motion.section
          className="ax-metrics"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28 }}
        >
          {[
            ["PENDING APPROVALS",  overview.pendingApprovals ?? 0],
            ["SUSPENDED ACCOUNTS", overview.suspendedAccountsCount ?? 0],
            ["OPEN FRAUD ALERTS",  overview.openFraudAlertsCount ?? 0],
            ["MODULE UPTIME",      `${overview.totalModules > 0 ? Math.round((overview.healthyModules / overview.totalModules) * 100) : 0}%`],
            ["BANK",               overview.bankName || "Silverstone"],
          ].map(([k, v]) => (
            <div key={k} className="ax-metric-cell">
              <span>{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </motion.section>
      )}

      {/* QUICK ACTIONS */}
      <div className="ax-actions-bar">
        <span className="ax-actions-label">Quick Actions</span>
        <div className="ax-actions-left">
          <button type="button" className="ax-btn ax-btn--ghost" onClick={runFraudScan}>
            Run Fraud Scan
          </button>
          <Link to="/admin/fraud"    className="ax-btn ax-btn--ghost" style={{ textDecoration: "none" }}>Fraud Alerts</Link>
          <Link to="/admin/accounts" className="ax-btn ax-btn--ghost" style={{ textDecoration: "none" }}>Accounts</Link>
          <Link to="/admin/audit"    className="ax-btn ax-btn--ghost" style={{ textDecoration: "none" }}>Audit Log</Link>
          <button type="button" className="ax-btn ax-btn--danger" onClick={() => { clearSession(); navigate("/login"); }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* CHARTS */}
      <motion.section
        className="ax-charts-section"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className="ax-section-head" style={{ marginBottom: 22 }}>
          <span className="ax-section-title">Analytics &amp; Distribution</span>
          <span className="ax-section-count">Live data</span>
        </div>

        <div className="ax-charts-grid">

          {/* Account type distribution */}
          <div className="ax-chart-card">
            <div className="ax-chart-title">Accounts by Type</div>
            {acctTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={acctTypeData} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.26)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="value" name="Count" radius={[2,2,0,0]}>
                    {acctTypeData.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="ax-loading" style={{ padding: "28px 0" }}>No account data</div>}
          </div>

          {/* Account status donut */}
          <div className="ax-chart-card">
            <div className="ax-chart-title">Account Status Distribution</div>
            {acctStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie data={acctStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={76} paddingAngle={3} dataKey="value" nameKey="name">
                    {acctStatusData.map((e, i) => <Cell key={i} fill={STATUS_COLS[e.name] || BAR_COLORS[i % BAR_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="ax-loading" style={{ padding: "28px 0" }}>No account data</div>}
          </div>

          {/* Fraud severity donut */}
          <div className="ax-chart-card">
            <div className="ax-chart-title">Fraud Alerts — Severity</div>
            {fraudSevData.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie data={fraudSevData} cx="50%" cy="50%" innerRadius={50} outerRadius={76} paddingAngle={3} dataKey="value" nameKey="name">
                    {fraudSevData.map((entry, i) => <Cell key={i} fill={SEV_COLORS[entry.name] || BAR_COLORS[i % BAR_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="ax-loading" style={{ padding: "28px 0" }}>No fraud data</div>}
          </div>

          {/* Transactions by type */}
          <div className="ax-chart-card">
            <div className="ax-chart-title">Transactions by Type</div>
            {txTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <BarChart data={txTypeData} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.26)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="value" name="Count" radius={[2,2,0,0]}>
                    {txTypeData.map((_, i) => <Cell key={i} fill={BAR_COLORS[(i + 2) % BAR_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="ax-loading" style={{ padding: "28px 0" }}>No transaction data</div>}
          </div>
        </div>
      </motion.section>

      {/* MODULE HEALTH STRIP */}
      {modules.length > 0 && (
        <motion.section
          className="ax-section ax-stripe-light"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
        >
          <div className="ax-section-head">
            <span className="ax-section-title">Module Health</span>
            <span className="ax-section-count">{modules.length} modules</span>
          </div>
          <div className="ax-module-status-grid">
            {modules.map((m, i) => (
              <motion.div
                key={i}
                className="ax-module-status-card"
                initial={{ opacity: 0, scale: 0.97 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="ax-module-status-top">
                  <span className="ax-module-status-name">{m.name}</span>
                  <Badge value={m.status} variant={sv(m.status)} />
                </div>
                <p className="ax-module-status-summary">{m.summary || "No summary available"}</p>
                <div className="ax-module-status-meta">
                  {m.recordCount != null && <span>{m.recordCount.toLocaleString()} records</span>}
                  {m.lastCheckedAt && <span>{m.lastCheckedAt}</span>}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* HUB MODULE CARDS (PremierHub pattern) */}
      <section className="ax-section ax-stripe-gradient">
        <div className="ax-section-head">
          <span className="ax-section-title">Admin Sections</span>
          <span className="ax-section-count">6 management areas</span>
        </div>

        <motion.div
          className="ax-module-grid"
          variants={cAnim} initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {HUB_MODULES.map((mod) => (
            <motion.div key={mod.key} variants={iAnim}>
              <Link
                to={mod.path}
                className="ax-module-card"
                style={{ "--card-ac": mod.ac }}
              >
                <div className="ax-module-icon" aria-hidden="true"><AdminIcon name={mod.icon} size={24} color={mod.ac} /></div>
                <div className="ax-module-label">{mod.label}</div>
                <div className="ax-module-desc">{mod.desc}</div>
                <div className="ax-module-arrow">Enter section →</div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* NEW REQUESTS / PENDING APPROVALS */}
      <motion.section
        className="ax-pending-section"
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
      >
        <div className="ax-pending-header">
          <div className="ax-pending-title-row">
            <span className="ax-pending-title">New Account Requests</span>
            <span className={`ax-pending-badge${pendingAccts.length === 0 ? " ax-pending-badge--zero" : ""}`}>
              {pendingAccts.length}
            </span>
          </div>
          <Link to="/admin/accounts" style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.38)", textDecoration: "none" }}>
            View all accounts →
          </Link>
        </div>

        {pendingAccts.length === 0 ? (
          <div className="ax-pending-empty">No pending account requests — queue is clear ✓</div>
        ) : (
          <div className="ax-pending-list">
            {pendingAccts.map((a, i) => (
              <motion.div
                key={a.accountId ?? a.accountNumber}
                className="ax-pending-item"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="ax-pending-info">
                  <div className="ax-pending-acct">
                    {a.accountNumber}
                    {i === 0 && <span className="ax-pending-new-badge" style={{ marginLeft: 8 }}>Latest</span>}
                  </div>
                  <div className="ax-pending-meta">
                    {a.customerName || `Customer ${a.customerId}`} · {(a.accountType || "").replace(/_/g, " ")}
                    {a.locationType && ` · ${a.locationType.replace(/_/g, " ")}`}
                    {a.createdDate && ` · ${new Date(a.createdDate).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}`}
                  </div>
                </div>
                <div className="ax-pending-actions">
                  <button
                    className="ax-row-btn ax-row-btn--green"
                    onClick={() => actOnAccount(a.accountNumber, "approve", "approved")}
                    disabled={acting}
                  >
                    Approve
                  </button>
                  <button
                    className="ax-row-btn ax-row-btn--red"
                    onClick={() => actOnAccount(a.accountNumber, "reject", "rejected")}
                    disabled={acting}
                  >
                    Reject
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>

      {/* PENDING ACCOUNTS TABLE (backup if more than 8) */}
      {accounts.filter(a => a.status === "PENDING").length > 8 && (
        <div style={{ padding: "8px 32px 16px", fontSize: 11, color: "rgba(255,255,255,0.28)" }}>
          Showing 8 of {accounts.filter(a => a.status === "PENDING").length} pending requests.{" "}
          <Link to="/admin/accounts" style={{ color: "#60a5fa", textDecoration: "none" }}>View all →</Link>
        </div>
      )}

      {/* PENDING REQUESTS SUMMARY */}
      <motion.section
        className="ax-section ax-stripe-light"
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
      >
        <div className="ax-section-head">
          <span className="ax-section-title">New Requests</span>
          <Link to="/admin/notifications" style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.38)", textDecoration: "none" }}>
            View all notifications →
          </Link>
        </div>
        <div className="ax-stats" style={{ marginTop: 0 }}>
          {[
            { label: "Pending Loan Applications", value: pendingLoans.length, path: "/admin/loans",    color: "#60a5fa" },
            { label: "Pending Card Applications",  value: pendingCards.length, path: "/admin/cards",    color: "#a78bfa" },
            { label: "Pending Accounts",           value: pendingAccts.length, path: "/admin/accounts", color: "#f59e0b" },
            { label: "Open Fraud Alerts",          value: openAlerts.length,   path: "/admin/fraud",   color: "#ef4444" },
          ].map(({ label, value, path, color }) => (
            <Link key={label} to={path} style={{ textDecoration: "none" }}>
              <div className="ax-stat" style={{ "--ac": color, cursor: "pointer" }}>
                <div className="ax-stat-val" style={{ color }}>{value}</div>
                <div className="ax-stat-label">{label}</div>
                <div className="ax-stat-sub" style={{ color: value > 0 ? color : undefined }}>
                  {value > 0 ? `${value} awaiting review` : "Queue clear ✓"}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* OPEN FRAUD ALERTS */}
      <motion.section
        className="ax-section ax-stripe-light"
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
      >
        <div className="ax-section-head">
          <span className="ax-section-title">Open Fraud Alerts</span>
          <span className="ax-section-count">{openAlerts.length} unresolved</span>
        </div>

        <div className="ax-alert-list">
          {openAlerts.length === 0 ? (
            <div className="ax-loading" style={{ padding: "28px 0" }}>No open alerts — fraud queue is clear</div>
          ) : openAlerts.map((a, i) => (
            <motion.div
              key={i}
              className="ax-alert-item"
              initial={{ opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <div className={`ax-alert-sev ax-alert-sev--${a.severity || "LOW"}`} aria-label={`Severity: ${a.severity}`}>
                {(a.severity || "?").charAt(0)}
              </div>
              <div className="ax-alert-body">
                <div className="ax-alert-title">{a.alertType || "Alert"} — {a.customerName || "Unknown"}</div>
                <div className="ax-alert-sub">
                  {a.summary || "No summary"} · Risk score: {a.riskScore ?? "–"}
                </div>
              </div>
              <Badge value={a.status || "OPEN"} variant={sv(a.status)} />
            </motion.div>
          ))}
        </div>

        {openAlerts.length > 0 && (
          <Link to="/admin/fraud" style={{ display: "inline-block", marginTop: 18, fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.36)", textDecoration: "none" }}>
            View all fraud alerts →
          </Link>
        )}
      </motion.section>

      <AdminFooter />
    </div>
  );
}
