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

function statusVariant(s) {
  switch (String(s).toUpperCase()) {
    case "APPROVED": case "ISSUED": return "green";
    case "PENDING_REVIEW": return "amber";
    case "REJECTED": return "neutral";
    default: return "neutral";
  }
}

function fmt(n) {
  if (n == null) return "—";
  return "₹" + Number(n).toLocaleString("en-IN");
}
function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminCards() {
  const session = getSession();
  if (!session?.userId) return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN") return <Navigate to="/dashboard" replace />;

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [acting, setActing] = useState(null);
  const [toasts, setToasts] = useState([]);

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
      const data = await api("/api/admin/cards/applications");
      setApps(Array.isArray(data) ? data : []);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (appId, action) => {
    setActing(appId + action);
    try {
      const res = await api(`/api/admin/cards/applications/${appId}/${action}`, "POST");
      addToast(`Application ${res.applicationId} ${res.newStatus}`);
      load();
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActing(null);
    }
  };

  const STATUSES = ["ALL", "PENDING_REVIEW", "APPROVED", "REJECTED", "ISSUED"];

  const filtered = apps.filter(a => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (a.customerName || "").toLowerCase().includes(q) ||
      (a.customerEmail || "").toLowerCase().includes(q) ||
      (a.productName || "").toLowerCase().includes(q) ||
      String(a.applicationId).includes(q);
    const matchStatus = filterStatus === "ALL" || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="ax-shell">
      <AdminNavbar activeTab="cards" />

      <div className="ax-hero">
        <div className="ax-hero-badge">Admin · Card Applications</div>
        <h1 className="ax-hero-title">Card Applications</h1>
        <p className="ax-hero-sub">Review and approve or reject pending card issuance requests.</p>
      </div>

      <div className="ax-actions-bar">
        <div className="ax-actions-left">
          <input
            className="ax-search"
            placeholder="Search by name, email, product, or ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="ax-input"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            style={{ width: "auto", padding: "8px 12px" }}
          >
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <button className="ax-btn ax-btn--ghost" onClick={load}>↻ Refresh</button>
      </div>

      <div className="ax-section">
        <div className="ax-section-head">
          <span className="ax-section-title">All Applications</span>
          <span className="ax-section-count">{filtered.length} record(s)</span>
        </div>
        {loading ? (
          <div className="ax-empty">Loading…</div>
        ) : (
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Family / Network</th>
                  <th>Requested Limit</th>
                  <th>Approved Limit</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="ax-empty">No applications found.</td></tr>
                ) : filtered.map(a => {
                  const canAct = a.status === "PENDING_REVIEW";
                  const busy = acting === a.applicationId + "approve" || acting === a.applicationId + "reject";
                  return (
                    <tr key={a.applicationId}>
                      <td className="ax-td-mono">{a.applicationId}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{a.customerName}</div>
                        <div style={{ fontSize: 11, color: "#999" }}>{a.customerEmail}</div>
                      </td>
                      <td>{a.productName}</td>
                      <td>{a.cardFamily} / {a.networkBrand}</td>
                      <td className="ax-td-num">{fmt(a.requestedLimit)}</td>
                      <td className="ax-td-num">{fmt(a.approvedLimit)}</td>
                      <td><span className={`ax-badge ax-badge--${statusVariant(a.status)}`}>{a.status}</span></td>
                      <td>{fmtDate(a.appliedAt)}</td>
                      <td className="ax-td-actions">
                        <button
                          className="ax-row-btn ax-row-btn--green"
                          disabled={!canAct || busy}
                          onClick={() => act(a.applicationId, "approve")}
                        >Approve</button>
                        <button
                          className="ax-row-btn ax-row-btn--red"
                          disabled={!canAct || busy}
                          onClick={() => act(a.applicationId, "reject")}
                        >Reject</button>
                      </td>
                    </tr>
                  );
                })}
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
