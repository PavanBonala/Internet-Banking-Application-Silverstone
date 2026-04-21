import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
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
  if (["RESOLVED"].includes(v)) return "green";
  if (["INVESTIGATING","MEDIUM"].includes(v)) return "amber";
  if (["OPEN","HIGH","CRITICAL"].includes(v)) return "red";
  return "neutral";
}

const TOOLTIP    = { backgroundColor: "#060c18", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 0, color: "#e2e8f0", fontSize: 11 };
const SEV_COLORS = { HIGH: "#ef4444", CRITICAL: "#ef4444", MEDIUM: "#f59e0b", LOW: "#4ade80" };

export default function AdminFraud() {
  const session = getSession();
  if (!session?.userId)           return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN")   return <Navigate to="/dashboard" replace />;

  const [alerts,  setAlerts]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting,  setActing]  = useState(false);
  const [msg,     setMsg]     = useState("");
  const [search,  setSearch]  = useState("");

  const loadAlerts = useCallback(() =>
    api("/api/admin/fraud-alerts")
      .then(d => { setAlerts(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(e => { setMsg(e.message); setLoading(false); }),
  []);

  useEffect(() => { loadAlerts(); }, [loadAlerts]);

  const resolve = async (id) => {
    try {
      setActing(true);
      setMsg("");
      await api(`/api/admin/fraud-alerts/${id}/resolve`, "POST");
      setMsg("Alert resolved successfully");
      setLoading(true);
      await loadAlerts();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setActing(false);
    }
  };

  const runScan = async () => {
    try {
      setMsg("Running fraud scan…");
      await api("/api/admin/fraud-scan/run", "POST");
      setMsg("Fraud scan complete — refreshing alerts…");
      setLoading(true);
      await loadAlerts();
    } catch (e) {
      setMsg(e.message);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = useMemo(() =>
    !q ? alerts : alerts.filter(a =>
      ["alertType","severity","summary","customerName","accountNumber"].some(k =>
        String(a[k] ?? "").toLowerCase().includes(q)
      )
    ),
  [alerts, q]);

  const sevData = useMemo(() => {
    const c = {};
    alerts.forEach(a => { const s = a.severity || "UNK"; c[s] = (c[s]||0)+1; });
    return Object.entries(c).map(([name,value]) => ({name,value}));
  }, [alerts]);

  const openCount     = useMemo(() => alerts.filter(a => a.status !== "RESOLVED").length, [alerts]);
  const resolvedCount = useMemo(() => alerts.filter(a => a.status === "RESOLVED").length,  [alerts]);
  const highCount     = useMemo(() => alerts.filter(a => ["HIGH","CRITICAL"].includes(String(a.severity).toUpperCase())).length, [alerts]);

  return (
    <div className="ax-shell">
      <AdminNavbar />

      <div className={`ax-ribbon${msg && msg.toLowerCase().includes("error") ? " ax-ribbon--err" : ""}`}>
        <span className="ax-ribbon-dot" />
        {msg || (loading ? "Loading fraud alerts…" : `${openCount} open alert(s) — ${resolvedCount} resolved`)}
      </div>

      <motion.section
        className="ax-hero"
        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="ax-hero-badge">◉ Fraud Alerts</div>
        <h1 className="ax-hero-title">Fraud Alert Queue</h1>
        <p className="ax-hero-sub">
          Review, investigate, and resolve fraud alerts. Run automated scans to detect new risk patterns. {highCount > 0 && <strong style={{ color: "#ef4444" }}>{highCount} HIGH/CRITICAL alert(s) require immediate attention.</strong>}
        </p>
      </motion.section>

      {/* Charts + stats */}
      <section className="ax-charts-section">
        <div className="ax-charts-grid">
          <div className="ax-chart-card">
            <div className="ax-chart-title">Fraud Alerts — Severity Distribution</div>
            {sevData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={sevData} cx="50%" cy="50%" innerRadius={46} outerRadius={72} paddingAngle={3} dataKey="value" nameKey="name">
                    {sevData.map((e, i) => <Cell key={i} fill={SEV_COLORS[e.name] || "#64748b"} />)}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="ax-loading" style={{ padding: "28px 0" }}>No alert data</div>}
          </div>

          <div className="ax-chart-card">
            <div className="ax-chart-title">Alert Summary</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>
              {[
                ["Total Alerts",      alerts.length,   "#e2e8f0"],
                ["Open / Unresolved", openCount,       "#ef4444"],
                ["Resolved",          resolvedCount,   "#4ade80"],
                ["High / Critical",   highCount,       "#f59e0b"],
              ].map(([k, v, col]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: 8 }}>
                  <span style={{ fontSize: 12, color: "rgba(255,255,255,0.38)" }}>{k}</span>
                  <span style={{ fontSize: 16, fontWeight: 800, color: col }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="ax-actions-bar">
        <span className="ax-actions-label">Actions</span>
        <div className="ax-actions-left">
          <button type="button" className="ax-btn ax-btn--ghost" onClick={runScan} disabled={acting}>
            ⚡ Run Fraud Scan
          </button>
          <input
            className="ax-search"
            placeholder="Alert type, severity, customer, account…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ marginLeft: 8 }}
          />
        </div>
      </div>

      <section className="ax-section">
        <div className="ax-section-head">
          <span className="ax-section-title">Fraud Alert Log</span>
          <span className="ax-section-count">{filtered.length} alert(s)</span>
        </div>

        {loading ? (
          <div className="ax-loading">Loading alerts…</div>
        ) : (
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead>
                <tr>
                  <th>Type</th><th>Severity</th><th>Customer</th><th>Account</th>
                  <th>Summary</th><th>Risk Score</th><th>Status</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="ax-empty">No fraud alerts match your search.</td></tr>
                )}
                {filtered.map((a, i) => (
                  <tr key={i}>
                    <td>{a.alertType || "—"}</td>
                    <td><Badge value={a.severity || "—"} variant={sv(a.severity)} /></td>
                    <td style={{ fontWeight: 500 }}>{a.customerName || "—"}</td>
                    <td className="ax-td-mono">{a.accountNumber || "—"}</td>
                    <td className="ax-td-wrap">{a.summary || "—"}</td>
                    <td className="ax-td-num" style={{ color: a.riskScore >= 80 ? "#ef4444" : a.riskScore >= 50 ? "#f59e0b" : "#4ade80" }}>
                      {a.riskScore ?? "—"}
                    </td>
                    <td><Badge value={a.status || "—"} variant={sv(a.status)} /></td>
                    <td>
                      {a.status !== "RESOLVED" && (
                        <button
                          className="ax-row-btn ax-row-btn--green"
                          onClick={() => resolve(a.fraudAlertId || a.alertId)}
                          disabled={acting}
                        >
                          Resolve
                        </button>
                      )}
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
