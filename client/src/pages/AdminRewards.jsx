import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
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
    credentials: "include",
  });
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) throw new Error(typeof data === "string" ? data : data?.message || `Error ${res.status}`);
  return data;
}

function tierVariant(t) {
  switch (String(t).toUpperCase()) {
    case "PLATINUM": return "green";
    case "GOLD":     return "amber";
    case "SILVER":   return "neutral";
    default:         return "neutral";
  }
}
function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminRewards() {
  const session = getSession();
  if (!session?.userId) return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN") return <Navigate to="/dashboard" replace />;

  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toasts, setToasts] = useState([]);
  const [awardCustomerId, setAwardCustomerId] = useState("");
  const [awardPoints, setAwardPoints] = useState("");
  const [awarding, setAwarding] = useState(false);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => {
      setToasts(p => p.map(t => t.id === id ? { ...t, leaving: true } : t));
      setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 260);
    }, 3500);
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await api("/api/admin/rewards");
      setSummaries(Array.isArray(data) ? data : []);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAward = async (e) => {
    e.preventDefault();
    const pts = parseInt(awardPoints, 10);
    if (!awardCustomerId || !pts || pts <= 0) {
      addToast("Enter a valid customer ID and points.", "error");
      return;
    }
    setAwarding(true);
    try {
      await api(`/api/admin/rewards/${awardCustomerId}/award?points=${pts}`, "POST");
      addToast(`Awarded ${pts} points to customer ${awardCustomerId}`);
      setAwardCustomerId("");
      setAwardPoints("");
      load();
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setAwarding(false);
    }
  };

  const filtered = summaries.filter(s => {
    const q = search.toLowerCase();
    return !q ||
      (s.customerName || "").toLowerCase().includes(q) ||
      (s.customerEmail || "").toLowerCase().includes(q) ||
      String(s.customerId).includes(q);
  });

  return (
    <div className="ax-shell">
      <AdminNavbar activeTab="rewards" />

      <div className="ax-hero">
        <div className="ax-hero-badge">Admin · Rewards Centre</div>
        <h1 className="ax-hero-title">Rewards Centre</h1>
        <p className="ax-hero-sub">View all loyalty accounts and manually award bonus points to customers.</p>
      </div>

      {/* Award points panel */}
      <div className="ax-section" style={{ borderBottom: "1px solid #e8e8e8" }}>
        <div className="ax-section-head">
          <span className="ax-section-title">Award Points</span>
        </div>
        <form className="ax-form" onSubmit={handleAward} style={{ flexDirection: "row", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
          <div className="ax-field">
            <label className="ax-label">Customer ID</label>
            <input
              className="ax-input"
              placeholder="e.g. 42"
              value={awardCustomerId}
              onChange={e => setAwardCustomerId(e.target.value)}
              style={{ width: 160 }}
            />
          </div>
          <div className="ax-field">
            <label className="ax-label">Points</label>
            <input
              className="ax-input"
              type="number"
              min="1"
              placeholder="e.g. 500"
              value={awardPoints}
              onChange={e => setAwardPoints(e.target.value)}
              style={{ width: 140 }}
            />
          </div>
          <button type="submit" className="ax-btn ax-btn--solid" disabled={awarding}>
            {awarding ? "Awarding…" : "Award Points"}
          </button>
        </form>
      </div>

      <div className="ax-actions-bar">
        <div className="ax-actions-left">
          <input
            className="ax-search"
            placeholder="Search by name, email, or customer ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button className="ax-btn ax-btn--ghost" onClick={load}>↻ Refresh</button>
      </div>

      <div className="ax-section">
        <div className="ax-section-head">
          <span className="ax-section-title">Reward Accounts</span>
          <span className="ax-section-count">{filtered.length} account(s)</span>
        </div>
        {loading ? (
          <div className="ax-empty">Loading…</div>
        ) : (
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Tier</th>
                  <th>Available Pts</th>
                  <th>Pending Pts</th>
                  <th>Lifetime Pts</th>
                  <th>Active</th>
                  <th>Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="ax-empty">No accounts found.</td></tr>
                ) : filtered.map(s => (
                  <tr key={s.rewardAccountId}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.customerName}</div>
                      <div style={{ fontSize: 11, color: "#999" }}>{s.customerEmail}</div>
                      <div style={{ fontSize: 10, color: "#bbb" }}>ID {s.customerId}</div>
                    </td>
                    <td><span className={`ax-badge ax-badge--${tierVariant(s.tier)}`}>{s.tier}</span></td>
                    <td className="ax-td-num">{(s.availablePoints || 0).toLocaleString()}</td>
                    <td className="ax-td-num">{(s.pendingPoints || 0).toLocaleString()}</td>
                    <td className="ax-td-num">{(s.lifetimeEarnedPoints || 0).toLocaleString()}</td>
                    <td>
                      <span className={`ax-badge ax-badge--${s.active ? "green" : "neutral"}`}>
                        {s.active ? "Yes" : "No"}
                      </span>
                    </td>
                    <td>{fmtDate(s.lastActivityAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="ax-toast-wrap">
        {toasts.map(t => (
          <div key={t.id} className={`ax-toast ax-toast--${t.type}${t.leaving ? " leaving" : ""}`}>
            <span className="ax-toast-icon">{t.type === "success" ? "✓" : "✕"}</span>
            {t.message}
          </div>
        ))}
      </div>

      <AdminFooter />
    </div>
  );
}
