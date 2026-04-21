import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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

const cAnim = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const iAnim = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } } };

const TYPE_META = {
  LOAN:    { label: "Loan Application",  color: "#60a5fa", path: "/admin/loans",    icon: "◈" },
  CARD:    { label: "Card Application",  color: "#a78bfa", path: "/admin/cards",    icon: "▣" },
  ACCOUNT: { label: "Account Request",   color: "#f59e0b", path: "/admin/accounts", icon: "⌂" },
  FRAUD:   { label: "Fraud Alert",       color: "#ef4444", path: "/admin/fraud",    icon: "⚠" },
};

export default function AdminNotifications() {
  const session = getSession();
  if (!session?.userId)         return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN") return <Navigate to="/dashboard" replace />;

  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg,     setMsg]     = useState("");
  const [filter,  setFilter]  = useState("ALL");

  useEffect(() => {
    (async () => {
      try {
        const [loans, cards, accounts, fraud] = await Promise.all([
          api("/api/admin/loans"),
          api("/api/admin/cards/applications"),
          api("/api/admin/accounts"),
          api("/api/admin/fraud-alerts"),
        ]);

        const loanItems = (Array.isArray(loans) ? loans : [])
          .filter(l => ["APPLIED", "UNDER_REVIEW"].includes(l.status))
          .map(l => ({
            id:       `LOAN-${l.loanId ?? l.id}`,
            type:     "LOAN",
            title:    `Loan Application — ${l.customerName || `Customer ${l.customerId}`}`,
            subtitle: `${(l.loanType || "LOAN").replace(/_/g, " ")} · ₹${(l.amount ?? l.loanAmount ?? 0).toLocaleString("en-IN")} · Status: ${l.status}`,
            date:     l.appliedDate || l.createdDate || null,
            status:   l.status,
          }));

        const cardItems = (Array.isArray(cards) ? cards : [])
          .filter(c => c.status === "PENDING_REVIEW")
          .map(c => ({
            id:       `CARD-${c.applicationId ?? c.id}`,
            type:     "CARD",
            title:    `Card Application — ${c.customerName || `Customer ${c.customerId}`}`,
            subtitle: `${(c.cardType || "CARD").replace(/_/g, " ")} · Status: ${c.status}`,
            date:     c.appliedDate || c.createdDate || null,
            status:   c.status,
          }));

        const acctItems = (Array.isArray(accounts) ? accounts : [])
          .filter(a => a.status === "PENDING")
          .map(a => ({
            id:       `ACCOUNT-${a.accountId ?? a.accountNumber}`,
            type:     "ACCOUNT",
            title:    `Account Request — ${a.customerName || `Customer ${a.customerId}`}`,
            subtitle: `${a.accountNumber} · ${(a.accountType || "").replace(/_/g, " ")} · Status: ${a.status}`,
            date:     a.createdDate || null,
            status:   a.status,
          }));

        const fraudItems = (Array.isArray(fraud) ? fraud : [])
          .filter(f => f.status !== "RESOLVED")
          .map(f => ({
            id:       `FRAUD-${f.alertId ?? f.id}`,
            type:     "FRAUD",
            title:    `Fraud Alert — ${f.customerName || "Unknown"} (${f.severity || "?"})`,
            subtitle: `${f.alertType || "Alert"} · Risk score: ${f.riskScore ?? "–"} · ${f.summary || "No summary"}`,
            date:     f.detectedAt || f.createdDate || null,
            status:   f.status,
          }));

        const all = [...loanItems, ...cardItems, ...acctItems, ...fraudItems].sort((a, b) => {
          if (!a.date && !b.date) return 0;
          if (!a.date) return 1;
          if (!b.date) return -1;
          return new Date(b.date) - new Date(a.date);
        });

        setItems(all);
      } catch (e) {
        setMsg(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const displayed = filter === "ALL" ? items : items.filter(i => i.type === filter);

  const counts = {
    ALL:     items.length,
    LOAN:    items.filter(i => i.type === "LOAN").length,
    CARD:    items.filter(i => i.type === "CARD").length,
    ACCOUNT: items.filter(i => i.type === "ACCOUNT").length,
    FRAUD:   items.filter(i => i.type === "FRAUD").length,
  };

  return (
    <div className="ax-shell">
      <AdminNavbar />

      <motion.div
        className="ax-ribbon"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      >
        <span className="ax-ribbon-dot" />
        {msg || (loading ? "Loading notifications…" : `${items.length} pending item${items.length !== 1 ? "s" : ""} require attention`)}
      </motion.div>

      <motion.section
        className="ax-hero"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ax-hero-badge">◉ Notifications</div>
        <h1 className="ax-hero-title">Pending Requests<br />&amp; Alerts</h1>
        <p className="ax-hero-sub">
          All items requiring admin review — loan applications, card requests, new accounts, and open fraud alerts.
        </p>
      </motion.section>

      {/* FILTER TABS */}
      <div className="ax-actions-bar" style={{ flexWrap: "wrap", gap: 8 }}>
        <span className="ax-actions-label">Filter by type</span>
        <div className="ax-actions-left" style={{ flexWrap: "wrap" }}>
          {["ALL", "LOAN", "CARD", "ACCOUNT", "FRAUD"].map(t => (
            <button
              key={t}
              type="button"
              className={`ax-btn ${filter === t ? "ax-btn--primary" : "ax-btn--ghost"}`}
              onClick={() => setFilter(t)}
              style={{ position: "relative" }}
            >
              {t === "ALL" ? "All" : TYPE_META[t].label}
              {counts[t] > 0 && (
                <span style={{
                  marginLeft: 6,
                  background: filter === t ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.12)",
                  borderRadius: 10,
                  padding: "0 5px",
                  fontSize: 9,
                  fontWeight: 700,
                }}>
                  {counts[t]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* NOTIFICATIONS LIST */}
      <motion.section
        className="ax-section"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
      >
        <div className="ax-section-head">
          <span className="ax-section-title">
            {filter === "ALL" ? "All Pending Items" : `${TYPE_META[filter].label}s`}
          </span>
          <span className="ax-section-count">{displayed.length} items</span>
        </div>

        {loading ? (
          <div className="ax-loading" style={{ padding: "40px 0" }}>Loading…</div>
        ) : displayed.length === 0 ? (
          <div className="ax-loading" style={{ padding: "40px 0" }}>
            {filter === "ALL" ? "No pending items — all queues are clear ✓" : `No pending ${TYPE_META[filter]?.label.toLowerCase()}s`}
          </div>
        ) : (
          <motion.div
            className="ax-alert-list"
            variants={cAnim} initial="hidden" animate="show"
          >
            <AnimatePresence>
              {displayed.map((item) => {
                const meta = TYPE_META[item.type];
                return (
                  <motion.div
                    key={item.id}
                    className="ax-alert-item"
                    variants={iAnim}
                    layout
                  >
                    <div
                      className="ax-alert-sev"
                      style={{ background: meta.color, color: "#0a0a0a", minWidth: 28, textAlign: "center" }}
                      aria-label={meta.label}
                    >
                      {meta.icon}
                    </div>
                    <div className="ax-alert-body">
                      <div className="ax-alert-title">{item.title}</div>
                      <div className="ax-alert-sub">
                        {item.subtitle}
                        {item.date && ` · ${new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
                      </div>
                    </div>
                    <Link
                      to={meta.path}
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: meta.color,
                        textDecoration: "none",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      Review →
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </motion.section>

      <AdminFooter />
    </div>
  );
}
