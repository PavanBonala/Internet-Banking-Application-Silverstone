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

function Badge({ value, variant = "neutral" }) {
  return <span className={`ax-badge ax-badge--${variant}`}>{value}</span>;
}

function sv(s) {
  const v = String(s).toUpperCase();
  if (["ACTIVE","HEALTHY"].includes(v)) return "green";
  if (["DEGRADED","WARNING"].includes(v)) return "amber";
  if (["DOWN","FAILED","ERROR"].includes(v)) return "red";
  return "neutral";
}

const cardAnim = { hidden: { opacity: 0, scale: 0.96 }, show: { opacity: 1, scale: 1, transition: { duration: 0.3 } } };
const gridAnim = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };

export default function AdminModules() {
  const session = getSession();
  if (!session?.userId)           return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN")   return <Navigate to="/dashboard" replace />;

  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState("");

  useEffect(() => {
    api("/api/admin/modules/status")
      .then(d => setModules(Array.isArray(d) ? d : []))
      .catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  }, []);

  const healthyCount = useMemo(() =>
    modules.filter(m => ["ACTIVE","HEALTHY"].includes(String(m.status).toUpperCase())).length,
  [modules]);

  const uptimePct = modules.length > 0
    ? Math.round((healthyCount / modules.length) * 100)
    : 0;

  return (
    <div className="ax-shell">
      <AdminNavbar />

      <div className={`ax-ribbon${msg ? " ax-ribbon--err" : ""}`}>
        <span className="ax-ribbon-dot" />
        {msg || (loading ? "Loading module status…" : `${healthyCount}/${modules.length} modules operational · ${uptimePct}% uptime`)}
      </div>

      <motion.section
        className="ax-hero"
        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="ax-hero-badge">◉ System Modules</div>
        <h1 className="ax-hero-title">Module Health Monitor</h1>
        <p className="ax-hero-sub">
          Real-time status of all backend service modules. Monitor record counts, health indicators, and last check-in timestamps across the platform.
        </p>
      </motion.section>

      {/* Summary metrics */}
      {!loading && modules.length > 0 && (
        <section className="ax-metrics">
          {[
            ["TOTAL MODULES",    modules.length],
            ["HEALTHY",          healthyCount],
            ["DEGRADED / DOWN",  modules.length - healthyCount],
            ["UPTIME",           `${uptimePct}%`],
          ].map(([k, v]) => (
            <div key={k} className="ax-metric-cell">
              <span>{k}</span>
              <strong style={{ color: k === "DEGRADED / DOWN" && v > 0 ? "#ef4444" : "#fff" }}>{v}</strong>
            </div>
          ))}
          <div className="ax-metric-cell">
            <span>TOTAL RECORDS</span>
            <strong>{modules.reduce((s, m) => s + (m.recordCount ?? 0), 0).toLocaleString()}</strong>
          </div>
        </section>
      )}

      <section className="ax-section">
        <div className="ax-section-head">
          <span className="ax-section-title">Service Modules</span>
          <span className="ax-section-count">{modules.length} module(s)</span>
        </div>

        {loading ? (
          <div className="ax-loading">Loading modules…</div>
        ) : (
          <motion.div
            className="ax-module-status-grid"
            variants={gridAnim} initial="hidden" animate="show"
          >
            {modules.length === 0 && (
              <p className="ax-empty">No module data available.</p>
            )}
            {modules.map((m, i) => (
              <motion.div
                key={i}
                className="ax-module-status-card"
                variants={cardAnim}
                style={{ borderLeftColor: sv(m.status) === "green" ? "rgba(74,222,128,0.3)" : sv(m.status) === "amber" ? "rgba(245,158,11,0.3)" : "rgba(239,68,68,0.3)", borderLeftWidth: 3, borderLeftStyle: "solid" }}
              >
                <div className="ax-module-status-top">
                  <span className="ax-module-status-name">{m.name}</span>
                  <Badge value={m.status} variant={sv(m.status)} />
                </div>
                <p className="ax-module-status-summary">{m.summary || "No summary available."}</p>
                <div className="ax-module-status-meta">
                  {m.recordCount != null && (
                    <span>{m.recordCount.toLocaleString()} records</span>
                  )}
                  {m.lastCheckedAt && (
                    <span>Checked: {m.lastCheckedAt}</span>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <AdminFooter />
    </div>
  );
}
