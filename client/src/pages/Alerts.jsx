import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { clearSession, getSession } from "../utils/auth";
import { getAlerts, dismissAlert, clearAlerts } from "../utils/alerts";

const TYPE_META = {
  success: { label: "Success",     color: "#16a34a", bg: "rgba(22,163,74,0.1)",  border: "rgba(22,163,74,0.25)",  icon: "✓" },
  error:   { label: "Error",       color: "#dc2626", bg: "rgba(220,38,38,0.1)",  border: "rgba(220,38,38,0.25)",  icon: "✕" },
  info:    { label: "Information", color: "#2563eb", bg: "rgba(37,99,235,0.09)", border: "rgba(37,99,235,0.22)",  icon: "ℹ" },
};

function BellIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function relativeTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function Alerts() {
  const session = getSession();
  if (!session?.userId) return <Navigate to="/login" replace />;

  const navigate = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };

  const [alerts, setAlerts] = useState(() => getAlerts());
  const [filter, setFilter] = useState("ALL");

  // Refresh when storage changes (cross-tab)
  useEffect(() => {
    const handler = () => setAlerts(getAlerts());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const handleDismiss = (id) => {
    dismissAlert(id);
    setAlerts(getAlerts());
  };

  const handleClear = () => {
    clearAlerts();
    setAlerts([]);
  };

  const displayed = filter === "ALL" ? alerts : alerts.filter(a => a.type === filter);

  const counts = {
    ALL:     alerts.length,
    success: alerts.filter(a => a.type === "success").length,
    error:   alerts.filter(a => a.type === "error").length,
    info:    alerts.filter(a => a.type === "info").length,
  };

  return (
    <div className="home-shell alerts-shell">
      <style>{`
        .alerts-shell { background: #f4f5f7; min-height: 100vh; }
        [data-theme="dark"] .alerts-shell { background: #0d0f14; }

        .alerts-wrap { max-width: 860px; margin: 0 auto; padding: 48px 28px 80px; }

        .alerts-eyebrow { font-size: 10px; font-weight: 700; letter-spacing: 0.24em; text-transform: uppercase; color: #94a3b8; margin-bottom: 8px; }
        .alerts-title { font-size: clamp(1.8rem,4vw,2.6rem); font-weight: 800; letter-spacing: -0.03em; color: #111; margin: 0 0 8px; line-height: 1.1; }
        [data-theme="dark"] .alerts-title { color: #f0f4ff; }
        .alerts-sub { font-size: 14px; color: #64748b; line-height: 1.6; margin: 0; }
        [data-theme="dark"] .alerts-sub { color: rgba(255,255,255,0.42); }

        .alerts-clear-btn { padding: 10px 20px; background: transparent; border: 1.5px solid #d5dae3; color: #64748b; font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; font-family: "Plus Jakarta Sans","Manrope","Inter",sans-serif; transition: all 0.15s; }
        .alerts-clear-btn:hover { background: #fef2f2; border-color: #fca5a5; color: #dc2626; }
        [data-theme="dark"] .alerts-clear-btn { border-color: rgba(255,255,255,0.1); color: rgba(255,255,255,0.4); }
        [data-theme="dark"] .alerts-clear-btn:hover { background: rgba(220,38,38,0.1); border-color: rgba(220,38,38,0.35); color: #f87171; }

        .alerts-filter-bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px; border-bottom: 1.5px solid #e8ecf0; padding-bottom: 16px; }
        [data-theme="dark"] .alerts-filter-bar { border-bottom-color: rgba(255,255,255,0.07); }

        .alerts-filter-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 16px; font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; border: 1.5px solid #d5dae3; background: transparent; color: #64748b; font-family: "Plus Jakarta Sans","Manrope","Inter",sans-serif; transition: all 0.15s; }
        .alerts-filter-btn:hover { border-color: #94a3b8; color: #334155; }
        [data-theme="dark"] .alerts-filter-btn { border-color: rgba(255,255,255,0.1); color: rgba(255,255,255,0.4); }
        [data-theme="dark"] .alerts-filter-btn:hover { border-color: rgba(255,255,255,0.3); color: rgba(255,255,255,0.75); }
        .alerts-filter-btn.is-active { background: #111; border-color: #111; color: #fff; }
        [data-theme="dark"] .alerts-filter-btn.is-active { background: #fff; border-color: #fff; color: #111; }

        .alerts-badge { border-radius: 999px; padding: 0 6px; font-size: 9px; font-weight: 800; min-width: 16px; text-align: center; background: rgba(255,255,255,0.22); color: inherit; }
        .alerts-filter-btn:not(.is-active) .alerts-badge { background: #f1f5f9; color: #64748b; }
        [data-theme="dark"] .alerts-filter-btn:not(.is-active) .alerts-badge { background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.38); }

        .alerts-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 72px 20px; text-align: center; }
        .alerts-empty-icon { width: 56px; height: 56px; border: 1.5px solid #d5dae3; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; color: #94a3b8; background: #f8f9fb; }
        [data-theme="dark"] .alerts-empty-icon { border-color: rgba(255,255,255,0.1); background: rgba(255,255,255,0.04); }
        .alerts-empty-title { font-size: 15px; font-weight: 700; color: #334155; margin-bottom: 6px; }
        [data-theme="dark"] .alerts-empty-title { color: #d0d4e8; }
        .alerts-empty-sub { font-size: 13px; color: #94a3b8; max-width: 380px; line-height: 1.6; margin: 0; }
        [data-theme="dark"] .alerts-empty-sub { color: rgba(255,255,255,0.3); }

        .alert-row { display: flex; gap: 16px; align-items: flex-start; padding: 18px 20px; border: 1.5px solid; }
        .alert-row-icon { width: 32px; height: 32px; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; flex-shrink: 0; }
        .alert-row-title { font-weight: 700; font-size: 14px; color: #111; margin: 0; line-height: 1.3; }
        [data-theme="dark"] .alert-row-title { color: #f0f4ff; }
        .alert-row-body { font-size: 13px; color: #64748b; margin: 4px 0 0; line-height: 1.5; }
        [data-theme="dark"] .alert-row-body { color: rgba(255,255,255,0.42); }
        .alert-row-time { font-size: 10px; color: #94a3b8; letter-spacing: 0.04em; white-space: nowrap; flex-shrink: 0; }
        [data-theme="dark"] .alert-row-time { color: rgba(255,255,255,0.28); }
        .alert-row-dismiss { background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 18px; padding: 0 2px; flex-shrink: 0; line-height: 1; transition: color 0.12s; }
        .alert-row-dismiss:hover { color: #dc2626; }
      `}</style>

      <Navbar activeTab="alerts" onLogout={logout} />

      <div className="alerts-wrap">

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 32 }}>
          <div>
            <p className="alerts-eyebrow">Silverstone · Activity</p>
            <h1 className="alerts-title">Activity Alerts</h1>
            <p className="alerts-sub">All deposit, withdrawal, and transfer notifications from your Premier Hub.</p>
          </div>
          {alerts.length > 0 && (
            <button className="alerts-clear-btn" onClick={handleClear}>Clear all</button>
          )}
        </div>

        {/* Filter bar */}
        <div className="alerts-filter-bar">
          {["ALL", "success", "error", "info"].map(t => (
            <button
              key={t}
              className={`alerts-filter-btn${filter === t ? " is-active" : ""}`}
              onClick={() => setFilter(t)}
            >
              {t === "ALL" ? "All" : TYPE_META[t].label}
              {counts[t] > 0 && <span className="alerts-badge">{counts[t]}</span>}
            </button>
          ))}
        </div>

        {/* Alerts list */}
        {displayed.length === 0 ? (
          <div className="alerts-empty">
            <div className="alerts-empty-icon"><BellIcon /></div>
            <p className="alerts-empty-title">No alerts yet</p>
            <p className="alerts-empty-sub">
              {filter === "ALL"
                ? "When you deposit, withdraw, or transfer money in Premier Hub, it will appear here."
                : `No ${TYPE_META[filter]?.label.toLowerCase()} alerts.`}
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <AnimatePresence initial={false}>
              {displayed.map((alert) => {
                const meta = TYPE_META[alert.type] || TYPE_META.info;
                return (
                  <motion.div
                    key={alert.id}
                    className="alert-row"
                    style={{ background: meta.bg, borderColor: meta.border }}
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 40, scale: 0.96 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="alert-row-icon" style={{ background: meta.color }}>{meta.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                        <p className="alert-row-title">{alert.title}</p>
                        <span className="alert-row-time">{relativeTime(alert.timestamp)}</span>
                      </div>
                      {alert.body && <p className="alert-row-body">{alert.body}</p>}
                    </div>
                    <button className="alert-row-dismiss" onClick={() => handleDismiss(alert.id)} aria-label="Dismiss">×</button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
