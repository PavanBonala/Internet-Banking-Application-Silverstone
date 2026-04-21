import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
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

const ACTION_ICONS = {
  APPROVE: "✓", REJECT: "✗", SUSPEND: "⏸", RESOLVE: "🔒",
  CREATE: "+",  UPDATE: "↺",  DELETE: "—",  LOGIN: "⟶",
};

const itemAnim = { hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0, transition: { duration: 0.25 } } };
const listAnim = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };

export default function AdminAudit() {
  const session = getSession();
  if (!session?.userId)           return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN")   return <Navigate to="/dashboard" replace />;

  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState("");
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    api("/api/admin/audit-logs")
      .then(d => setLogs(Array.isArray(d) ? d : []))
      .catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  }, []);

  const q = search.trim().toLowerCase();
  const filtered = useMemo(() =>
    !q ? logs : logs.filter(l =>
      ["action","targetType","targetValue","adminUserId"].some(k =>
        String(l[k] ?? "").toLowerCase().includes(q)
      )
    ),
  [logs, q]);

  const actionCounts = useMemo(() => {
    const c = {};
    logs.forEach(l => { const a = l.action || "OTHER"; c[a] = (c[a]||0)+1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [logs]);

  return (
    <div className="ax-shell">
      <AdminNavbar />

      <div className={`ax-ribbon${msg ? " ax-ribbon--err" : ""}`}>
        <span className="ax-ribbon-dot" />
        {msg || (loading ? "Loading audit log…" : `${logs.length} audit entry/entries`)}
      </div>

      <motion.section
        className="ax-hero"
        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="ax-hero-badge">◉ Audit Trail</div>
        <h1 className="ax-hero-title">Admin Audit Log</h1>
        <p className="ax-hero-sub">
          Immutable record of every admin action performed on this platform. Used for compliance, accountability, and regulatory reporting. All entries are permanent.
        </p>
      </motion.section>

      {/* Action summary strip */}
      {actionCounts.length > 0 && (
        <section className="ax-metrics">
          {actionCounts.slice(0, 5).map(([action, count]) => (
            <div key={action} className="ax-metric-cell">
              <span>{action}</span>
              <strong>{count}</strong>
            </div>
          ))}
          <div className="ax-metric-cell">
            <span>TOTAL ENTRIES</span>
            <strong>{logs.length}</strong>
          </div>
        </section>
      )}

      <div className="ax-actions-bar">
        <span className="ax-actions-label">Search</span>
        <input
          className="ax-search"
          placeholder="Action, target type, target, or admin ID…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <section className="ax-section">
        <div className="ax-section-head">
          <span className="ax-section-title">Audit Entries</span>
          <span className="ax-section-count">{filtered.length} result(s)</span>
        </div>

        {loading ? (
          <div className="ax-loading">Loading audit log…</div>
        ) : (
          <>
            {/* Timeline view */}
            <div className="ax-audit-list" style={{ marginBottom: 24 }}>
              <motion.div variants={listAnim} initial="hidden" animate="show">
                {filtered.slice(0, 20).map((log, i) => (
                  <motion.div key={i} className="ax-audit-item" variants={itemAnim}>
                    <div className="ax-audit-icon" aria-hidden="true">
                      {ACTION_ICONS[String(log.action).toUpperCase()] || "·"}
                    </div>
                    <div className="ax-audit-body">
                      <div className="ax-audit-action">
                        {log.action || "Action"}{" "}
                        <span style={{ color: "rgba(255,255,255,0.5)", fontWeight: 400 }}>
                          on {log.targetType || "entity"}: <code style={{ fontFamily: "monospace", fontSize: 11 }}>{log.targetValue || "—"}</code>
                        </span>
                      </div>
                      <div className="ax-audit-meta">
                        Admin: {log.adminUserId || "SYSTEM"} &nbsp;·&nbsp; {log.actionAt || log.createdAt || "—"}
                        {log.details && <> &nbsp;·&nbsp; {log.details}</>}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            {/* Full table below timeline */}
            {filtered.length > 20 && (
              <details style={{ marginTop: 8 }}>
                <summary style={{ cursor: "pointer", fontSize: 10, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(255,255,255,0.38)", marginBottom: 12 }}>
                  Show all {filtered.length} entries ▾
                </summary>
                <div className="ax-table-wrap" style={{ marginTop: 12 }}>
                  <table className="ax-table">
                    <thead>
                      <tr>
                        <th>Timestamp</th><th>Admin</th><th>Action</th>
                        <th>Target Type</th><th>Target</th><th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((log, i) => (
                        <tr key={i}>
                          <td style={{ whiteSpace: "nowrap" }}>{log.actionAt || log.createdAt || "—"}</td>
                          <td className="ax-td-mono">{log.adminUserId || "SYSTEM"}</td>
                          <td>{log.action || "—"}</td>
                          <td>{log.targetType || "—"}</td>
                          <td className="ax-td-mono">{log.targetValue || "—"}</td>
                          <td className="ax-td-wrap">{log.details || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </>
        )}
      </section>

      <AdminFooter />
    </div>
  );
}
