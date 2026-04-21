import { Link } from "react-router-dom";
import "../pages/admin.css";

const systemInfo = [
  "API v2.1.0",
  "Build #2026.04",
  "Environment: Production",
  "Region: IN-South",
  "Uptime: 99.97%",
];

const adminSections = [
  { label: "Overview",     path: "/admin" },
  { label: "Customers",    path: "/admin/customers" },
  { label: "Accounts",     path: "/admin/accounts" },
  { label: "Ledger",       path: "/admin/ledger" },
  { label: "Fraud Alerts", path: "/admin/fraud" },
  { label: "Modules",      path: "/admin/modules" },
  { label: "Audit Log",    path: "/admin/audit" },
];

const compliance = [
  "KYC Monitoring",
  "AML Policy",
  "Data Governance",
  "Risk Framework",
  "Regulatory Filings",
  "Incident Response",
];

export default function AdminFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="ax-footer" aria-label="Admin portal footer">
      <div className="ax-footer-grid">

        {/* Brand */}
        <div className="ax-footer-brand">
          <span className="ax-footer-mark" aria-hidden="true">◉</span>
          <div>
            <strong className="ax-footer-wordmark">SILVERSTONE</strong>
            <span className="ax-footer-tagline">
              Banking Administration Portal<br />
              Restricted — Authorized personnel only.<br />
              All actions are permanently logged.
            </span>
          </div>
        </div>

        {/* Admin Sections */}
        <div className="ax-footer-col" aria-label="Admin navigation links">
          <h5>Admin Sections</h5>
          {adminSections.map((s) => (
            <Link key={s.path} to={s.path}>{s.label}</Link>
          ))}
        </div>

        {/* Compliance */}
        <div className="ax-footer-col">
          <h5>Compliance</h5>
          {compliance.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>

        {/* System */}
        <div className="ax-footer-col">
          <h5>System</h5>
          {systemInfo.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>

      <div className="ax-footer-base">
        <p className="ax-footer-legal">
          © {year} Silverstone Group. All rights reserved. All admin actions are audited and retained for compliance purposes.
        </p>
        <p className="ax-footer-restricted">⚠ RESTRICTED ACCESS — ADMIN PORTAL</p>
      </div>
    </footer>
  );
}
