import { Link } from "react-router-dom";
import { useState } from "react";

const navLinks = [
  { key: "accounts", label: "Accounts", path: "/accounts" },
  { key: "payments", label: "Pay & Transfer", path: "/payments" },
  { key: "investments", label: "Investments", path: "/investments" },
  { key: "cards", label: "Cards", path: "/cards" },
  { key: "insurance", label: "Insurance", path: "/insurance" },
  { key: "security", label: "Security", path: "/privacy" },
];

export default function PremiumNavbar({ activeTab = "accounts", onLogout, userName = "Client" }) {
  const [searchActive, setSearchActive] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  return (
    <nav className="premium-nav">
      {/* Top Level: Logo, Search, Profile Controls */}
      <div className="premium-nav-top">
        <div className="premium-nav-brand">
          <div className="premium-nav-mark">◉</div>
          <span className="premium-nav-logo">SILVERSTONE</span>
        </div>

        {/* Global Search Bar */}
        <div className={`premium-search-box ${searchActive ? "is-active" : ""}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            placeholder="Search accounts, transactions..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onFocus={() => setSearchActive(true)}
            onBlur={() => setSearchActive(false)}
            className="premium-search-input"
          />
          {searchValue && (
            <button
              onClick={() => setSearchValue("")}
              className="premium-search-clear"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* Right Controls: Profile, Notifications, Sign Out */}
        <div className="premium-nav-controls">
          <button className="premium-nav-icon-btn" title="Notifications" aria-label="Notifications">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
          </button>

          <div className="premium-nav-divider"></div>

          <button className="premium-nav-profile-btn" title={userName} aria-label="Profile menu">
            <div className="premium-profile-avatar">{userName.charAt(0).toUpperCase()}</div>
            <span className="premium-profile-name">{userName}</span>
          </button>

          <button
            onClick={onLogout}
            className="premium-nav-signout"
            title="Sign out"
            aria-label="Sign out"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Bottom Level: Navigation Tabs */}
      <div className="premium-nav-bottom">
        <div className="premium-nav-tabs">
          {navLinks.map((link) => (
            <Link
              key={link.key}
              to={link.path}
              className={`premium-nav-tab ${activeTab === link.key ? "is-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="premium-nav-separator"></div>
    </nav>
  );
}
