import { Link } from "react-router-dom";

const tabs = [
  { key: "accounts", label: "Accounts", path: "/dashboard" },
  { key: "payments", label: "Pay & transfer", path: "/dashboard" },
  { key: "planning", label: "Plan & track", path: "/dashboard" },
  { key: "investments", label: "Investments", path: "/investments" },
  { key: "loans", label: "Loans", path: "/loans" },
  { key: "security", label: "Security & privacy", path: "/privacy" },
  { key: "products", label: "Explore products", path: "/solutions" },
];

export default function ClientWorkspaceNav({ activeTab = "accounts", onLogout }) {
  return (
    <header className="workspace-nav" aria-label="Client workspace navigation">
      <div className="workspace-nav-top">
        <div className="workspace-nav-brand">
          <span className="workspace-nav-mark" aria-hidden="true">◉</span>
          <strong>SILVERSTONE</strong>
          <span>Online Banking</span>
        </div>
        <div className="workspace-nav-meta">
          <button type="button" className="workspace-icon-btn" aria-label="Search">⌕</button>
          <button type="button" className="workspace-icon-btn" aria-label="Notifications">◌</button>
          <button type="button" className="workspace-signout" onClick={onLogout}>Sign out</button>
        </div>
      </div>

      <nav className="workspace-nav-tabs" aria-label="Primary">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.path}
            className={`workspace-nav-tab ${activeTab === tab.key ? "is-active" : ""}`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
