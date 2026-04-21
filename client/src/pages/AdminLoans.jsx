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
  const v = String(s).toUpperCase();
  if (["APPROVED", "ACTIVE"].includes(v)) return "green";
  if (["APPLIED", "UNDER_REVIEW"].includes(v)) return "amber";
  if (["REJECTED", "DEFAULTED", "CLOSED"].includes(v)) return "neutral";
  return "neutral";
}

function fmt(n) {
  if (n == null) return "—";
  return "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminLoans() {
  const session = getSession();
  if (!session?.userId) return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN") return <Navigate to="/dashboard" replace />;

  const [loans, setLoans] = useState([]);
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
      const data = await api("/api/admin/loans");
      setLoans(Array.isArray(data) ? data : []);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (loanId, action) => {
    setActing(loanId + action);
    try {
      const res = await api(`/api/admin/loans/${loanId}/${action}`, "POST");
      addToast(`Loan ${res.loanId} ${res.newStatus}`);
      load();
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setActing(null);
    }
  };

  const STATUSES = ["ALL", "APPLIED", "UNDER_REVIEW", "APPROVED", "REJECTED", "ACTIVE", "CLOSED", "DEFAULTED"];

  const filtered = loans.filter(l => {
    const q = search.toLowerCase();
    const matchSearch = !q || (l.customerName || "").toLowerCase().includes(q) || (l.customerEmail || "").toLowerCase().includes(q) || String(l.loanId).includes(q);
    const matchStatus = filterStatus === "ALL" || l.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="ax-shell">
      <AdminNavbar activeTab="loans" />

      <div className="ax-hero">
        <div className="ax-hero-badge">Admin · Loan Management</div>
        <h1 className="ax-hero-title">Loan Applications</h1>
        <p className="ax-hero-sub">Review, approve and reject customer loan applications across all products.</p>
      </div>

      <div className="ax-actions-bar">
        <div className="ax-actions-left">
          <input
            className="ax-search"
            placeholder="Search by name, email, or loan ID…"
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
          <span className="ax-section-title">All Loans</span>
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
                  <th>Type</th>
                  <th>Requested</th>
                  <th>Approved</th>
                  <th>Rate %</th>
                  <th>Tenure</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={10} className="ax-empty">No loans found.</td></tr>
                ) : filtered.map(l => {
                  const canAct = ["APPLIED", "UNDER_REVIEW"].includes(l.status);
                  const busy = acting === l.loanId + "approve" || acting === l.loanId + "reject";
                  return (
                    <tr key={l.loanId}>
                      <td className="ax-td-mono">{l.loanId}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{l.customerName}</div>
                        <div style={{ fontSize: 11, color: "#999" }}>{l.customerEmail}</div>
                      </td>
                      <td>{l.loanType}</td>
                      <td className="ax-td-num">{fmt(l.requestedAmount)}</td>
                      <td className="ax-td-num">{fmt(l.approvedAmount)}</td>
                      <td className="ax-td-num">{l.interestRate != null ? l.interestRate + "%" : "—"}</td>
                      <td>{l.tenureMonths != null ? l.tenureMonths + " mo" : "—"}</td>
                      <td><span className={`ax-badge ax-badge--${statusVariant(l.status)}`}>{l.status}</span></td>
                      <td>{fmtDate(l.applicationDate)}</td>
                      <td className="ax-td-actions">
                        <button
                          className="ax-row-btn ax-row-btn--green"
                          disabled={!canAct || busy}
                          onClick={() => act(l.loanId, "approve")}
                        >Approve</button>
                        <button
                          className="ax-row-btn ax-row-btn--red"
                          disabled={!canAct || busy}
                          onClick={() => act(l.loanId, "reject")}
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
