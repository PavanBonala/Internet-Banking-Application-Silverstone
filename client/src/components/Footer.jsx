import { Link } from "react-router-dom";
import { footerGroups } from "../data/siteContent";
import LivelyShowcase from "./LivelyShowcase";

export default function Footer() {
  return (
    <footer className="site-footer">
      <LivelyShowcase title="Silverstone Lifestyle and Rewards" />
      <div style={{ height: 64 }} />
      <div className="footer-grid">
        {footerGroups.map((group) => (
          <div key={group.title}>
            <h4>{group.title}</h4>
            {group.links.map((link) => (
              <Link key={link.path} to={link.path}>{link.label}</Link>
            ))}
          </div>
        ))}
      </div>
      <div className="footer-base">
        <p>© 2026 Silverstone Group. All rights reserved.</p>
        <p>Investing involves risk, including possible loss of principal.</p>
      </div>
    </footer>
  );
}
