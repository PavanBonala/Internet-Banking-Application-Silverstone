import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { navLinks, topLinks } from "../data/siteContent";
import Footer from "../components/Footer";

export default function StaticPage({ title, description, image, points = [] }) {
  return (
    <div className="gs-page">
      <div className="market-bar">
        <div>
          {topLinks.map((item) => (
            <Link key={item.path} to={item.path}>{item.label}</Link>
          ))}
        </div>
        <div>
          <span>Markets Open: NYSE +0.42%</span>
          <Link to="/login">Institutional Login</Link>
        </div>
      </div>

      <header className="main-nav">
        <Link to="/" className="brand">SILVERSTONE</Link>
        <nav>
          {navLinks.map((item) => (
            <Link key={item.path} to={item.path}>{item.label}</Link>
          ))}
        </nav>
        <div className="main-nav-actions">
          <Link to="/login" className="cta-secondary">Login</Link>
        </div>
      </header>

      <section className="gs-hero">
        <img src={image} alt={title} className="gs-hero-img" />
        <div className="gs-hero-overlay" />
        <motion.div
          className="gs-hero-copy"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <p className="gs-eyebrow">Silverstone Transaction Banking</p>
          <h1>{title}</h1>
          <p>{description}</p>
          <Link to="/login" className="gs-hero-cta">Get Started</Link>
        </motion.div>
      </section>

      {points.length > 0 && (
        <section className="gs-features">
          <div className="gs-features-inner">
            <p className="gs-section-label">Key Areas</p>
            <div className="gs-grid">
              {points.map((point, i) => (
                <motion.div
                  key={point}
                  className="gs-card"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.38 }}
                >
                  <span className="gs-card-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{point}</h3>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="gs-dark-band">
        <div className="gs-dark-band-inner">
          <p className="gs-eyebrow-light">Why Silverstone</p>
          <h2>Institutional-grade banking, designed for every client.</h2>
          <p>
            Silverstone combines decades of banking precision with a modern digital platform —
            serving individuals, families, and enterprises with the same standard of care.
          </p>
        </div>
      </section>

      <section className="gs-service-strip">
        <article>
          <h3>Client-first operations</h3>
          <p>From login to settlement, every step is designed to be secure, simple, and responsive.</p>
        </article>
        <article>
          <h3>Always-on service desk</h3>
          <p>Specialists support account servicing, transaction review, and advisory routing when needed.</p>
        </article>
        <article>
          <h3>Connected product stack</h3>
          <p>Deposits, cards, investments, and credit tools work together inside one relationship platform.</p>
        </article>
      </section>

      <section className="gs-cta-section">
        <div className="gs-cta-inner">
          <div>
            <h2>Ready to get started?</h2>
            <p>Speak to a relationship manager or log in to explore your options.</p>
          </div>
          <div className="gs-cta-actions">
            <Link to="/login" className="cta-primary">Client Login</Link>
            <Link to="/" className="cta-secondary">Discover More</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
