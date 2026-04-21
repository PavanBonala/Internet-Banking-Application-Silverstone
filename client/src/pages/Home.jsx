import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import LoginPanel from "../components/LoginPanel";
import Footer from "../components/Footer";
import ThemeToggle from "../components/ThemeToggle";
import { homeSections, navLinks, topLinks } from "../data/siteContent";
import { isAuthenticated, saveSession } from "../utils/auth";

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const onLoginSuccess = ({ userId, role }) => {
    saveSession({ userId, role });
    navigate("/dashboard");
  };

  const darkSecondaryCtaStyle = {
    color: "#f5f5f5",
    borderColor: "rgba(255, 255, 255, 0.72)",
    background: "transparent",
  };

  return (
    <div className="home-shell">
      <div className="market-bar">
        <div>
          {topLinks.map((item) => (
            <Link key={item.path} to={item.path}>{item.label}</Link>
          ))}
        </div>
        <div>
          <span>Markets Open: NYSE +0.42%</span>
          <Link to="/login">Institutional Login</Link>
          <Link to="/admin-login" style={{ color: '#374151', letterSpacing: '0.06em', fontSize: '11px' }}>Portal Admin</Link>
        </div>
      </div>

      <header className="main-nav">
        <Link to="/" className="brand">SILVERSTONE</Link>
        <nav>
          {navLinks.map((item) => (
            <Link key={item.path} to={item.path}>{item.label}</Link>
          ))}
        </nav>
       <div className="main-nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ThemeToggle />
          <Link to="/landing" className="cta-secondary" style={{ border: '1px solid #d1d5db', color: '#374151' }}>
            Explore
          </Link>
          <Link to="/login" className="cta-secondary">
            Login
          </Link>
          <Link to="/register" className="cta-primary">
            Open Account
          </Link>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-backdrop" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="hero-copy"
        >
          <p className="kicker">Leading the Future of Capital</p>
          <h1>
            Strategic Advisory
            <br />
            Global Execution
          </h1>
          <p>
            A premium digital banking experience combining secure client access,
            global payments, deposits, cards, investments, and advisory-led wealth tools.
          </p>
          <div className="cta-row text-color-white">
            <Link to="/insights" className="cta-primary">Our 2026 Outlook</Link>
            <Link to="/global-summit" className="cta-secondary" style={darkSecondaryCtaStyle}>
              Watch Global Summit
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="hero-login"
        >
          <LoginPanel compact onSuccess={onLoginSuccess} />
        </motion.div>
      </section>

      <section className="stats-band">
        <div>
          <span>$18.4B</span>
          <p>Client deposits serviced across personal and business relationships.</p>
        </div>
        <div>
          <span>42</span>
          <p>Countries supported across cards, forex corridors, and digital access.</p>
        </div>
        <div>
          <span>24/7</span>
          <p>Security monitoring, alerts, and high-priority client support availability.</p>
        </div>
      </section>

      <section className="section-intro">
        <p className="kicker">Banking Programs</p>
        <h2>Banking, credit, savings, travel, insurance, trading, and wealth in one unified platform.</h2>
        <p>
          Every section below is a real destination page, designed to give the home page the depth of a full banking website instead of a single landing screen.
        </p>
      </section>

      <div className="editorial-stack">
        {homeSections.map((section, index) => (
          <section
            key={section.path}
            className={`editorial-section ${section.layout} ${index % 2 === 1 ? "alt" : ""}`}
          >
            <div className="editorial-media">
              <img src={section.image} alt={section.title} />
            </div>
            <div className="editorial-copy">
              <p className="kicker">{section.eyebrow}</p>
              <h2>{section.title}</h2>
              <p>{section.description}</p>
              <div className="cta-row">
                <Link to={section.path} className="cta-primary">{section.cta}</Link>
                <Link
                  to="/login"
                  className="cta-secondary"
                  style={section.layout === "dark" ? darkSecondaryCtaStyle : undefined}
                >
                  Speak to an advisor
                </Link>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="products-grid-wrap">
        <div className="section-intro compact-intro">
          <p className="kicker">Popular Pathways</p>
          <h2>Quick entry points across banking essentials.</h2>
        </div>
        <div className="products-grid">
          {homeSections.slice(0, 8).map((section) => (
            <Link key={`${section.path}-tile`} to={section.path} className="product-tile">
              <span>{section.eyebrow}</span>
              <strong>{section.title}</strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-pulse-grid">
        <article>
          <p className="kicker">Daily Banking Pulse</p>
          <h3>Payments, deposits, and transfers in one view.</h3>
          <p>
            Keep your day moving with fast account actions, recurring payment support, and smart transfer controls.
          </p>
        </article>
        <article>
          <p className="kicker">Client Happiness</p>
          <h3>Friendly support with banker-grade discipline.</h3>
          <p>
            Relationship managers and service teams are aligned to keep every banking interaction clear and confident.
          </p>
        </article>
        <article>
          <p className="kicker">Money Movement</p>
          <h3>Domestic and cross-border rails available.</h3>
          <p>
            Send funds, monitor settlement, and track every posted movement with full timeline visibility.
          </p>
        </article>
      </section>

      <section className="insight-banner">
        <div>
          <p className="kicker">Relationship Banking</p>
          <h2>One relationship for cards, deposits, investments, and cross-border needs.</h2>
        </div>
        <div className="cta-row">
          <Link to="/benefits" className="cta-primary">View client benefits</Link>
          <Link to="/careers" className="cta-secondary">Explore careers</Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
