import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { getAlerts } from "../utils/alerts";

const primaryTabs = [
  { key: "premier", label: "Premier Hub", path: "/premier" },
  { key: "dashboard", label: "Dashboard", path: "/dashboard" },
  { key: "accounts", label: "Accounts", path: "/accounts" },
  { key: "cards", label: "Cards", path: "/cards" },
  { key: "payments", label: "Bill Payments", path: "/payments" },
  { key: "transfer", label: "Transfer", path: "/transfer" },
  { key: "payees", label: "Payees", path: "/payees" },
  { key: "insurance", label: "Insurance", path: "/insurance" },
  { key: "investments", label: "Investments", path: "/investments" },
  { key: "sip", label: "SIP", path: "/sip" },
  { key: "fixedDeposits", label: "Fixed Deposits", path: "/fixed-deposits" },
  { key: "loans", label: "Loans", path: "/loans" },
  { key: "travel", label: "Travel", path: "/travel" },
  { key: "rewards", label: "Rewards", path: "/rewards" },
];

const secondaryTabs = [
  { key: "security", label: "Security", path: "/privacy" },
  { key: "products", label: "Products", path: "/solutions" },
  { key: "insights", label: "Insights", path: "/insights" },
];

export default function Navbar({ activeTab = "dashboard", onLogout, userName }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [alertCount, setAlertCount] = useState(() => getAlerts().length);

  // Refresh badge whenever localStorage changes (e.g. after a toast is saved)
  useEffect(() => {
    const refresh = () => setAlertCount(getAlerts().length);
    window.addEventListener("storage", refresh);
    // Also poll every 2s so same-tab saves are reflected
    const iv = setInterval(refresh, 2000);
    return () => { window.removeEventListener("storage", refresh); clearInterval(iv); };
  }, []);

  // Auto-detect active tab from current URL; fall back to the prop
  const resolvedTab =
    primaryTabs.find((t) => pathname === t.path || pathname.startsWith(t.path + "/"))?.key ||
    secondaryTabs.find((t) => pathname === t.path)?.key ||
    activeTab;

  return (
    <header className="workspace-nav" aria-label="Client workspace navigation">
      <div className="workspace-nav-top">
        <div className="workspace-nav-brand">
          <span className="workspace-nav-mark" aria-hidden="true">◉</span>
          <strong style={{ letterSpacing: "0.32em", fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, fontSize: 13, textTransform: "uppercase" }}>SILVERSTONE</strong>
          <span className="workspace-brand-meta">Online Banking</span>
        </div>

        <div className="workspace-nav-meta">
          <ThemeToggle />
          <button type="button" className="workspace-icon-btn" aria-label="Search">Search</button>
          <button type="button" className="workspace-icon-btn" aria-label="Notifications" onClick={() => navigate("/alerts")} style={{ position: "relative" }}>
            Alerts
            {alertCount > 0 && (
              <span style={{
                position: "absolute", top: -4, right: -4,
                background: "#dc2626", color: "#fff",
                fontSize: 8, fontWeight: 800, lineHeight: 1,
                padding: "2px 4px", borderRadius: 999, minWidth: 14, textAlign: "center",
                pointerEvents: "none",
              }}>
                {alertCount > 99 ? "99+" : alertCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="workspace-icon-btn"
            title={userName ? `Profile — ${userName}` : "My Profile"}
            aria-label="My Profile"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"/>
            </svg>
          </button>
          <button type="button" className="workspace-signout" onClick={onLogout}>Sign out</button>
        </div>
      </div>

      <nav className="workspace-nav-tabs" aria-label="Primary">
        {primaryTabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.path}
            className={`workspace-nav-tab ${resolvedTab === tab.key ? "is-active" : ""}`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <nav className="workspace-subnav" aria-label="Secondary">
        {secondaryTabs.map((tab) => (
          <Link key={tab.key} to={tab.path} className="workspace-subnav-tab">
            {tab.label}
          </Link>
        ))}
        <Link to="/profile" className={`workspace-subnav-tab ${resolvedTab === "profile" ? "is-active" : ""}`}>
          My Profile
        </Link>
      </nav>
    </header>
  );
}
