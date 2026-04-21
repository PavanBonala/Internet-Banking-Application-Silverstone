import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { clearSession, getSession } from "../utils/auth";
import "./AdminDashboard.css";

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

const TABS = [
  { key: "overview",     label: "Overview" },
  { key: "customers",    label: "Customers" },
  { key: "accounts",     label: "Accounts" },
  { key: "transactions", label: "Ledger" },
  { key: "fraud",        label: "Fraud Alerts" },
  { key: "modules",      label: "Modules" },
  { key: "audit",        label: "Audit Log" },
];

function Badge({ value, variant = "neutral" }) {
  return <span className={`adm-badge adm-badge--${variant}`}>{value}</span>;
}

function sv(s) {
  const v = String(s).toUpperCase();
  if (["ACTIVE","HEALTHY","APPROVED","RESOLVED","SUCCESS"].includes(v)) return "green";
  if (["PENDING","INVESTIGATING","REVIEW","MEDIUM"].includes(v)) return "amber";
  if (["SUSPENDED","REJECTED","FAILED","CLOSED","CRITICAL","HIGH"].includes(v)) return "red";
  return "neutral";
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const session = getSession();
  if (!session?.userId) return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN") return <Navigate to="/dashboard" replace />;

  const [overview,     setOverview]     = useState(null);
  const [customers,    setCustomers]    = useState([]);
  const [accounts,     setAccounts]     = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [fraudAlerts,  setFraudAlerts]  = useState([]);
  const [modules,      setModules]      = useState([]);
  const [auditLogs,    setAuditLogs]    = useState([]);
  const [tab,          setTab]          = useState("overview");
  const [search,       setSearch]       = useState("");
  const [msg,          setMsg]          = useState({ text: "", ok: true });
  const [loading,      setLoading]      = useState(false);

  const notify = (text, ok = true) => setMsg({ text, ok });

  const loadAll = async () => {
    try {
      setLoading(true);
      const [ov, cu, ac, tr, fr, mo, al] = await Promise.all([
        api("/api/admin/overview"),
        api("/api/admin/customers"),
        api("/api/admin/accounts"),
        api("/api/admin/transactions"),
        api("/api/admin/fraud-alerts"),
        api("/api/admin/modules/status"),
        api("/api/admin/audit-logs"),
      ]);
      setOverview(ov);
      setCustomers(Array.isArray(cu) ? cu : []);
      setAccounts(Array.isArray(ac) ? ac : []);
      setTransactions(Array.isArray(tr) ? tr : []);
      setFraudAlerts(Array.isArray(fr) ? fr : []);
      setModules(Array.isArray(mo) ? mo : []);
      setAuditLogs(Array.isArray(al) ? al : []);
      notify("Dashboard refreshed");
    } catch (e) { notify(e.message, false); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadAll(); }, []); // eslint-disable-line

  const act = async (label, fn) => {
    try {
      setLoading(true); notify("");
      await fn();
      notify(`${label} complete`);
      await loadAll();
    } catch (e) { notify(e.message, false); setLoading(false); }
  };

  const approveAcct  = (n) => act("Approve",    () => api(`/api/admin/accounts/${encodeURIComponent(n)}/approve`, "POST"));
  const rejectAcct   = (n) => act("Reject",     () => api(`/api/admin/accounts/${encodeURIComponent(n)}/reject`,  "POST"));
  const suspendAcct  = (n) => act("Suspend",    () => api(`/api/admin/accounts/${encodeURIComponent(n)}/suspend`, "POST"));
  const resolveAlert = (id) => act("Resolve",   () => api(`/api/admin/fraud-alerts/${id}/resolve`, "POST"));
  const runFraudScan = ()   => act("Fraud scan", () => api("/api/admin/fraud-scan/run", "POST"));

  const q = search.trim().toLowerCase();
  const filt = (arr, keys) => !q ? arr : arr.filter(item =>
    keys.some(k => String(item[k] ?? "").toLowerCase().includes(q))
  );

  const fCustomers    = useMemo(() => filt(customers,    ["customerName","emailId","phoneNo","customerId"]), [customers, q]);    // eslint-disable-line
  const fAccounts     = useMemo(() => filt(accounts,     ["accountNumber","accountType","status","customerName"]), [accounts, q]); // eslint-disable-line
  const fTransactions = useMemo(() => filt(transactions, ["referenceNumber","description","transactionType","accountNumber"]), [transactions, q]); // eslint-disable-line
  const fFraud        = useMemo(() => filt(fraudAlerts,  ["alertType","severity","summary","customerName"]), [fraudAlerts, q]);  // eslint-disable-line
  const fAudit        = useMemo(() => filt(auditLogs,    ["action","targetType","targetValue","adminUserId"]), [auditLogs, q]);  // eslint-disable-line

  const statBlocks = useMemo(() => overview ? [
    { label: "CUSTOMERS",        value: overview.customersCount ?? 0,   sub: "Registered profiles",                       color: "#60a5fa" },
    { label: "ACCOUNTS",         value: overview.accountsCount ?? 0,    sub: `${overview.activeAccountsCount ?? 0} active`, color: "#34d399" },
    { label: "FRAUD ALERTS",     value: overview.fraudAlertsCount ?? 0, sub: `${overview.openFraudAlertsCount ?? 0} open`,  color: "#f59e0b" },
    { label: "AUDIT ENTRIES",    value: overview.auditLogsCount ?? 0,   sub: "Admin actions logged",                      color: "#a78bfa" },
    { label: "LEDGER EVENTS",    value: overview.ledgerEventsCount ?? 0,sub: "Platform-wide events",                      color: "#38bdf8" },
    { label: "MODULE HEALTH",    value: `${overview.healthyModules ?? 0}/${overview.totalModules ?? 0}`, sub: "Systems operational", color: "#4ade80" },
  ] : [], [overview]);

  return (
    <div className="adm-shell">
      <header className="adm-bar">
        <div className="adm-bar-brand">
          <div className="adm-bar-wordmark">SILVERSTONE</div>
          <div className="adm-bar-caption">ADMIN CONSOLE — CENTRAL AUTHORITY</div>
        </div>
        <div className="adm-bar-right">
          <input
            className="adm-search"
            placeholder="Search customers, accounts, transactions, alerts…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="adm-btn adm-btn--ghost" onClick={runFraudScan} disabled={loading}>RUN FRAUD SCAN</button>
          <button className="adm-btn adm-btn--ghost" onClick={loadAll} disabled={loading}>REFRESH</button>
          <button className="adm-btn adm-btn--danger" onClick={() => { clearSession(); navigate("/login"); }}>SIGN OUT</button>
        </div>
      </header>

      <div className={`adm-ribbon ${msg.ok ? "" : "adm-ribbon--err"}`}>
        <span className="adm-ribbon-dot" />
        {msg.text || (loading ? "Loading data…" : "All systems operational · Silverstone Admin Console")}
      </div>

      <section className="adm-stat-grid">
        {statBlocks.map(s => (
          <div key={s.label} className="adm-stat-block" style={{ "--ac": s.color }}>
            <div className="adm-stat-val">{s.value}</div>
            <div className="adm-stat-label">{s.label}</div>
            <div className="adm-stat-sub">{s.sub}</div>
          </div>
        ))}
      </section>

      {overview && (
        <section className="adm-metrics">
          {[
            ["PENDING APPROVALS",   overview.pendingApprovals ?? 0],
            ["SUSPENDED ACCOUNTS",  overview.suspendedAccountsCount ?? 0],
            ["OPEN ALERTS",         overview.openFraudAlertsCount ?? 0],
            ["MODULE UPTIME",       `${overview.totalModules > 0 ? Math.round((overview.healthyModules / overview.totalModules) * 100) : 0}%`],
          ].map(([k, v]) => (
            <div key={k} className="adm-metric-cell">
              <span>{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
          <div className="adm-metric-cell adm-metric-cell--wide">
            <span>BANK</span>
            <strong>{overview.bankName}</strong>
          </div>
        </section>
      )}

      <nav className="adm-tabs">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`adm-tab ${tab === t.key ? "adm-tab--active" : ""}`}
            onClick={() => setTab(t.key)}
          >{t.label}</button>
        ))}
      </nav>

      <main className="adm-content">

        {tab === "overview" && (
          <div className="adm-panel-grid">
            <section className="adm-panel">
              <header className="adm-panel-head">
                <span className="adm-panel-title">BANK OVERVIEW</span>
                <span className="adm-panel-count">System snapshot</span>
              </header>
              <div className="adm-kv-grid">
                {[
                  ["Total Customers",    overview?.customersCount ?? 0],
                  ["Total Accounts",     overview?.accountsCount ?? 0],
                  ["Active Accounts",    overview?.activeAccountsCount ?? 0],
                  ["Suspended Accounts", overview?.suspendedAccountsCount ?? 0],
                  ["Closed Accounts",    overview?.closedAccountsCount ?? 0],
                  ["Total Fraud Alerts", overview?.fraudAlertsCount ?? 0],
                  ["Open Fraud Alerts",  overview?.openFraudAlertsCount ?? 0],
                  ["Ledger Events",      overview?.ledgerEventsCount ?? 0],
                  ["Audit Entries",      overview?.auditLogsCount ?? 0],
                  ["Pending Approvals",  overview?.pendingApprovals ?? 0],
                  ["Healthy Modules",    `${overview?.healthyModules ?? 0} / ${overview?.totalModules ?? 0}`],
                ].map(([k, v]) => (
                  <div key={k} className="adm-kv-row">
                    <span className="adm-kv-key">{k}</span>
                    <span className="adm-kv-val">{v}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="adm-panel">
              <header className="adm-panel-head">
                <span className="adm-panel-title">QUICK ACTIONS</span>
              </header>
              <div className="adm-action-list">
                {[
                  ["Review Customers",   () => setTab("customers")],
                  ["Account Approvals",  () => setTab("accounts")],
                  ["Fraud Monitoring",   () => setTab("fraud")],
                  ["Transaction Ledger", () => setTab("transactions")],
                  ["Audit Trail",        () => setTab("audit")],
                  ["Module Status",      () => setTab("modules")],
                ].map(([label, fn]) => (
                  <button key={label} className="adm-action-btn" onClick={fn}>{label} →</button>
                ))}
              </div>
            </section>

            <section className="adm-panel adm-panel--full">
              <header className="adm-panel-head">
                <span className="adm-panel-title">RECENT FRAUD ALERTS</span>
                <span className="adm-panel-count">{fraudAlerts.filter(a => a.status === "OPEN").length} open</span>
              </header>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr>
                    <th>ALERT TYPE</th><th>SEVERITY</th><th>CUSTOMER</th><th>SUMMARY</th><th>RISK SCORE</th><th>STATUS</th><th>ACTION</th>
                  </tr></thead>
                  <tbody>
                    {fraudAlerts.slice(0, 8).map((a, i) => (
                      <tr key={i}>
                        <td>{a.alertType || "-"}</td>
                        <td><Badge value={a.severity || "-"} variant={sv(a.severity)} /></td>
                        <td>{a.customerName || "-"}</td>
                        <td className="adm-td-wrap">{a.summary || "-"}</td>
                        <td className="adm-td-num">{a.riskScore ?? "-"}</td>
                        <td><Badge value={a.status || "-"} variant={sv(a.status)} /></td>
                        <td>
                          {a.status !== "RESOLVED" &&
                            <button className="adm-row-btn" onClick={() => resolveAlert(a.fraudAlertId || a.alertId)} disabled={loading}>Resolve</button>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {tab === "customers" && (
          <section className="adm-panel">
            <header className="adm-panel-head">
              <span className="adm-panel-title">CUSTOMER REGISTRY</span>
              <span className="adm-panel-count">{fCustomers.length} record(s)</span>
            </header>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr>
                  <th>ID</th><th>NAME</th><th>EMAIL</th><th>PHONE</th><th>USER ID</th><th>ACCOUNTS</th><th>ACTIVE</th><th>ACTION</th>
                </tr></thead>
                <tbody>
                  {fCustomers.map(c => (
                    <tr key={c.customerId}>
                      <td>{c.customerId}</td>
                      <td className="adm-td-name">{c.customerName}</td>
                      <td>{c.emailId}</td>
                      <td>{c.phoneNo}</td>
                      <td>{c.userId}</td>
                      <td>{c.accountCount ?? 0}</td>
                      <td>{c.activeAccountCount ?? 0}</td>
                      <td><button className="adm-row-btn" onClick={() => navigate(`/admin/customers/${c.customerId}`)}>View</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "accounts" && (
          <section className="adm-panel">
            <header className="adm-panel-head">
              <span className="adm-panel-title">ACCOUNT CONTROL</span>
              <span className="adm-panel-count">{fAccounts.length} account(s)</span>
            </header>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr>
                  <th>ACCOUNT NUMBER</th><th>CUSTOMER</th><th>TYPE</th><th>BALANCE</th><th>STATUS</th><th>CONTROLS</th>
                </tr></thead>
                <tbody>
                  {fAccounts.map(a => (
                    <tr key={a.accountId}>
                      <td className="adm-td-mono">{a.accountNumber}</td>
                      <td>{a.customerName || a.customerId}</td>
                      <td>{a.accountType}</td>
                      <td className="adm-td-num">₹{Number(a.balance ?? 0).toLocaleString("en-IN")}</td>
                      <td><Badge value={a.status || "-"} variant={sv(a.status)} /></td>
                      <td className="adm-td-actions">
                        <button className="adm-row-btn adm-row-btn--green" onClick={() => approveAcct(a.accountNumber)} disabled={loading}>Approve</button>
                        <button className="adm-row-btn adm-row-btn--red"   onClick={() => rejectAcct(a.accountNumber)}  disabled={loading}>Reject</button>
                        <button className="adm-row-btn adm-row-btn--amber" onClick={() => suspendAcct(a.accountNumber)} disabled={loading}>Suspend</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "transactions" && (
          <section className="adm-panel">
            <header className="adm-panel-head">
              <span className="adm-panel-title">TRANSACTION LEDGER</span>
              <span className="adm-panel-count">{fTransactions.length} entries</span>
            </header>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr>
                  <th>DATE</th><th>REFERENCE</th><th>DESCRIPTION</th><th>TYPE</th><th>ACCOUNT</th><th>AMOUNT</th><th>STATUS</th>
                </tr></thead>
                <tbody>
                  {fTransactions.length === 0 && <tr><td colSpan={7} className="adm-empty">No transactions recorded.</td></tr>}
                  {fTransactions.map((t, i) => (
                    <tr key={i}>
                      <td>{t.transactionDate || t.createdAt || "-"}</td>
                      <td className="adm-td-mono">{t.referenceNumber || t.referenceId || "-"}</td>
                      <td className="adm-td-wrap">{t.description || "-"}</td>
                      <td>{t.transactionType || t.type || "-"}</td>
                      <td className="adm-td-mono">{t.accountNumber || t.accountId || "-"}</td>
                      <td className="adm-td-num">₹{Number(t.amount ?? t.transactionAmount ?? 0).toLocaleString("en-IN")}</td>
                      <td><Badge value={t.status || "-"} variant={sv(t.status)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "fraud" && (
          <section className="adm-panel">
            <header className="adm-panel-head">
              <span className="adm-panel-title">FRAUD ALERT QUEUE</span>
              <span className="adm-panel-count">{fFraud.length} alert(s)</span>
            </header>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr>
                  <th>ALERT TYPE</th><th>SEVERITY</th><th>CUSTOMER</th><th>ACCOUNT</th><th>SUMMARY</th><th>RISK SCORE</th><th>STATUS</th><th>ACTION</th>
                </tr></thead>
                <tbody>
                  {fFraud.map((a, i) => (
                    <tr key={i}>
                      <td>{a.alertType || "-"}</td>
                      <td><Badge value={a.severity || "-"} variant={sv(a.severity)} /></td>
                      <td>{a.customerName || "-"}</td>
                      <td className="adm-td-mono">{a.accountNumber || "-"}</td>
                      <td className="adm-td-wrap">{a.summary || "-"}</td>
                      <td className="adm-td-num">{a.riskScore ?? "-"}</td>
                      <td><Badge value={a.status || "-"} variant={sv(a.status)} /></td>
                      <td>
                        {a.status !== "RESOLVED" &&
                          <button className="adm-row-btn" onClick={() => resolveAlert(a.fraudAlertId || a.alertId)} disabled={loading}>Resolve</button>
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "modules" && (
          <section className="adm-panel">
            <header className="adm-panel-head">
              <span className="adm-panel-title">MODULE STATUS</span>
              <span className="adm-panel-count">{modules.length} module(s)</span>
            </header>
            <div className="adm-module-grid">
              {modules.map((m, i) => (
                <div key={i} className="adm-module-card">
                  <div className="adm-module-top">
                    <span className="adm-module-name">{m.name}</span>
                    <Badge value={m.status} variant={sv(m.status)} />
                  </div>
                  <p className="adm-module-summary">{m.summary || "No summary available"}</p>
                  <div className="adm-module-meta">
                    {m.recordCount != null && <span>{m.recordCount.toLocaleString()} records</span>}
                    {m.lastCheckedAt && <span>{m.lastCheckedAt}</span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "audit" && (
          <section className="adm-panel">
            <header className="adm-panel-head">
              <span className="adm-panel-title">AUDIT TRAIL</span>
              <span className="adm-panel-count">{fAudit.length} entries</span>
            </header>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead><tr>
                  <th>TIMESTAMP</th><th>ADMIN</th><th>ACTION</th><th>TARGET TYPE</th><th>TARGET</th><th>DETAILS</th>
                </tr></thead>
                <tbody>
                  {fAudit.length === 0 && <tr><td colSpan={6} className="adm-empty">No audit entries recorded yet.</td></tr>}
                  {fAudit.map((log, i) => (
                    <tr key={i}>
                      <td>{log.actionAt || log.createdAt || "-"}</td>
                      <td>{log.adminUserId || "-"}</td>
                      <td>{log.action || "-"}</td>
                      <td>{log.targetType || "-"}</td>
                      <td className="adm-td-mono">{log.targetValue || "-"}</td>
                      <td className="adm-td-wrap">{log.details || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

      </main>

      <footer className="adm-footer">
        <span>SILVERSTONE BANK — ADMIN CONSOLE</span>
        <span>{new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</span>
      </footer>
    </div>
  );
}
