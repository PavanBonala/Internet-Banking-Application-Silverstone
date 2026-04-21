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

const rowAnim = { hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.25 } } };
const listAnim = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };

export default function AdminCustomers() {
  const session = getSession();
  if (!session?.userId)           return <Navigate to="/login" replace />;
  if (session.role !== "ADMIN")   return <Navigate to="/dashboard" replace />;

  const [customers, setCustomers] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [msg,       setMsg]       = useState("");
  const [search,    setSearch]    = useState("");

  useEffect(() => {
    api("/api/admin/customers")
      .then(d => setCustomers(Array.isArray(d) ? d : []))
      .catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  }, []);

  const q = search.trim().toLowerCase();
  const filtered = useMemo(() => !q ? customers : customers.filter(c =>
    ["customerName", "emailId", "phoneNo", "customerId"].some(k =>
      String(c[k] ?? "").toLowerCase().includes(q)
    )
  ), [customers, q]);

  return (
    <div className="ax-shell">
      <AdminNavbar />

      <div className={`ax-ribbon${msg ? " ax-ribbon--err" : ""}`}>
        <span className="ax-ribbon-dot" />
        {msg || (loading ? "Loading customers…" : `${customers.length} registered customer(s)`)}
      </div>

      <section className="ax-hero">
        <div className="ax-hero-badge">◉ Customers</div>
        <h1 className="ax-hero-title">Customer Management</h1>
        <p className="ax-hero-sub">
          View all registered profiles. Search by name, email, phone, or customer ID. KYC status and account ownership visible in the registry.
        </p>
      </section>

      <div className="ax-actions-bar">
        <span className="ax-actions-label">Search</span>
        <input
          className="ax-search"
          placeholder="Name, email, phone, or ID…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <section className="ax-section">
        <div className="ax-section-head">
          <span className="ax-section-title">Customer Registry</span>
          <span className="ax-section-count">{filtered.length} result(s)</span>
        </div>

        {loading ? (
          <div className="ax-loading">Loading customers…</div>
        ) : (
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Age</th><th>Gender</th>
                </tr>
              </thead>
              <motion.tbody variants={listAnim} initial="hidden" animate="show">
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="ax-empty">No customers match your search.</td></tr>
                )}
                {filtered.map((c, i) => (
                  <motion.tr key={c.customerId ?? i} variants={rowAnim}>
                    <td className="ax-td-mono">{c.customerId}</td>
                    <td style={{ fontWeight: 600, color: "#f0f4ff" }}>{c.customerName}</td>
                    <td>{c.emailId}</td>
                    <td className="ax-td-mono">{c.phoneNo}</td>
                    <td className="ax-td-num">{c.age}</td>
                    <td>{c.gender}</td>
                  </motion.tr>
                ))}
              </motion.tbody>
            </table>
          </div>
        )}
      </section>

      <AdminFooter />
    </div>
  );
}
