import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getSession } from "../utils/auth";
import AdminNavbar from "../components/AdminNavbar";
import AdminFooter from "../components/AdminFooter";
import "./admin.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function api(path) {
  const res = await fetch(`${API_BASE}${path}`, { credentials: "include" });
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) throw new Error(typeof data === "string" ? data : data?.message || `Error ${res.status}`);
  return data;
}

function statusVariant(s) {
  switch (String(s).toUpperCase()) {
    case "CONFIRMED": case "COMPLETED": return "green";
    case "PENDING":   return "amber";
    case "CANCELLED": return "neutral";
    default:          return "neutral";
  }
}
function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function fmt(n) {
  if (n == null) return "—";
  return "₹" + Number(n).toLocaleString("en-IN");
}

export default function AdminTravel() {
  const session = getSession();
  if (!session?.userId) return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN") return <Navigate to="/dashboard" replace />;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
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
      const data = await api("/api/admin/travel");
      setBookings(Array.isArray(data) ? data : []);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const STATUSES = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

  const filtered = bookings.filter(b => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      (b.customerName || "").toLowerCase().includes(q) ||
      (b.customerEmail || "").toLowerCase().includes(q) ||
      (b.destination || "").toLowerCase().includes(q) ||
      (b.bookingNumber || "").toLowerCase().includes(q) ||
      (b.pnr || "").toLowerCase().includes(q);
    const matchStatus = filterStatus === "ALL" || b.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="ax-shell">
      <AdminNavbar activeTab="travel" />

      <div className="ax-hero">
        <div className="ax-hero-badge">Admin · Travel Bookings</div>
        <h1 className="ax-hero-title">Travel Bookings</h1>
        <p className="ax-hero-sub">System-wide view of all customer travel bookings across all destinations and categories.</p>
      </div>

      <div className="ax-actions-bar">
        <div className="ax-actions-left">
          <input
            className="ax-search"
            placeholder="Search by name, destination, booking no., or PNR…"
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
          <span className="ax-section-title">All Bookings</span>
          <span className="ax-section-count">{filtered.length} record(s)</span>
        </div>
        {loading ? (
          <div className="ax-empty">Loading…</div>
        ) : (
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead>
                <tr>
                  <th>Booking #</th>
                  <th>Customer</th>
                  <th>Offer / Destination</th>
                  <th>Category</th>
                  <th>Travel Date</th>
                  <th>Budget</th>
                  <th>Protection</th>
                  <th>Status</th>
                  <th>Booked At</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="ax-empty">No bookings found.</td></tr>
                ) : filtered.map(b => (
                  <tr key={b.bookingId}>
                    <td>
                      <div className="ax-td-mono">{b.bookingNumber}</div>
                      {b.pnr && <div style={{ fontSize: 10, color: "#aaa" }}>PNR {b.pnr}</div>}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                      <div style={{ fontSize: 11, color: "#999" }}>{b.customerEmail}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{b.offerTitle}</div>
                      <div style={{ fontSize: 11, color: "#999" }}>{b.destination}</div>
                    </td>
                    <td>{b.category}</td>
                    <td>
                      <div>{fmtDate(b.travelDate)}</div>
                      {b.returnDate && <div style={{ fontSize: 11, color: "#999" }}>→ {fmtDate(b.returnDate)}</div>}
                    </td>
                    <td className="ax-td-num">{fmt(b.budget)}</td>
                    <td>
                      <span className={`ax-badge ax-badge--${b.travelProtectionOptIn ? "green" : "neutral"}`}>
                        {b.travelProtectionOptIn ? "Yes" : "No"}
                      </span>
                    </td>
                    <td><span className={`ax-badge ax-badge--${statusVariant(b.status)}`}>{b.status}</span></td>
                    <td>{fmtDate(b.bookedAt)}</td>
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
