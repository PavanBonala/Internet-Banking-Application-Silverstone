import { Link, useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { clearSession } from "../utils/auth";
import "../pages/admin.css";

const adminTabs = [
  { key: "overview",       label: "Overview",       path: "/admin" },
  { key: "customers",      label: "Customers",      path: "/admin/customers" },
  { key: "accounts",       label: "Accounts",       path: "/admin/accounts" },
  { key: "ledger",         label: "Ledger",          path: "/admin/ledger" },
  { key: "fraud",          label: "Fraud Alerts",   path: "/admin/fraud" },
  { key: "modules",        label: "Modules",         path: "/admin/modules" },
  { key: "audit",          label: "Audit Log",       path: "/admin/audit" },
  { key: "loans",          label: "Loans",           path: "/admin/loans" },
  { key: "cards",          label: "Cards",           path: "/admin/cards" },
  { key: "rewards",        label: "Rewards",         path: "/admin/rewards" },
  { key: "travel",         label: "Travel",          path: "/admin/travel" },
  { key: "notifications",  label: "Notifications",  path: "/admin/notifications" },
];

export default function AdminNavbar() {
  const location = useLocation();
  const navigate  = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };

  const isActive = (tab) => {
    if (tab.path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(tab.path);
  };

  return (
    <header className="ax-nav">
      <div className="ax-nav-top">
        <Link to="/admin" className="ax-nav-brand" aria-label="Silverstone Admin">
          <span className="ax-nav-mark" aria-hidden="true">◉</span>
          <div>
            <strong className="ax-nav-wordmark">SILVERSTONE</strong>
            <span className="ax-nav-caption">Admin Console · Central Authority</span>
          </div>
        </Link>

        <div className="ax-nav-meta">
          <div className="ax-status-indicator" aria-label="System status: operational">
            <span className="ax-status-dot" aria-hidden="true" />
            <span className="ax-status-text">Systems operational</span>
          </div>
          <button
            type="button"
            className="ax-signout"
            onClick={logout}
            aria-label="Sign out"
          >
            Sign out
          </button>
        </div>
      </div>

      <nav className="ax-nav-tabs" aria-label="Admin sections">
        {adminTabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.path}
            className={`ax-nav-tab${isActive(tab) ? " is-active" : ""}`}
            aria-current={isActive(tab) ? "page" : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
