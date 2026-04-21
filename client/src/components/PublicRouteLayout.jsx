import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { navLinks, pageCatalog, topLinks } from "../data/siteContent";
import { publicRouteContent } from "../data/publicRouteContent";
import Footer from "./Footer";

export default function PublicRouteLayout({ routeKey }) {
  const page = pageCatalog[routeKey];
  const content = publicRouteContent[routeKey];
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const shellClass = useMemo(() => {
    if (!content) return "public-shell";
    return `public-shell ${content.tone || ""}`;
  }, [content]);

  const spotlightCards =
    (content?.cards || content?.pillars || content?.paths || content?.framework || []).slice(0, 3);

  if (!page || !content) {
    return null;
  }

  const renderSection = (section) => {
    switch (section) {
      case "metrics":
        return (
          <section className="pub-metric-strip" key="metrics">
            {content.metrics?.map((metric) => (
              <article key={metric.label}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </article>
            ))}
          </section>
        );

      case "editorial":
        return (
          <section className="pub-editorial" key="editorial">
            <div className="pub-editorial-copy">
              <p className="kicker">Editorial View</p>
              <h2>{content.editorial?.heading}</h2>
              <p>{content.editorial?.body}</p>
            </div>
            <div className="pub-editorial-media">
              <img src={content.editorial?.image} alt={page.title} />
            </div>
          </section>
        );

      case "cards":
        return (
          <section className="pub-card-grid" key="cards">
            {content.cards?.map((card) => (
              <article key={card.title}>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </article>
            ))}
          </section>
        );

      case "matrix":
        return (
          <section className="pub-matrix" key="matrix">
            {content.matrix?.map((block) => (
              <article key={block.title}>
                <h3>{block.title}</h3>
                <ul>
                  {block.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </section>
        );

      case "stories":
        return (
          <section className="pub-stories" key="stories">
            <p className="kicker">Client Patterns</p>
            <div>
              {content.stories?.map((story) => (
                <article key={story.title}>
                  <h3>{story.title}</h3>
                  <p>{story.text}</p>
                </article>
              ))}
            </div>
          </section>
        );

      case "topics":
        return (
          <section className="pub-topics" key="topics">
            <p className="kicker">Insight Topics</p>
            <div>
              {content.topics?.map((topic) => (
                <span key={topic}>{topic}</span>
              ))}
            </div>
          </section>
        );

      case "feature":
        return (
          <section className="pub-feature" key="feature">
            <div className="pub-feature-media">
              <img src={content.feature?.image} alt={content.feature?.title || page.title} />
            </div>
            <div className="pub-feature-copy">
              <p className="kicker">{content.feature?.category}</p>
              <h2>{content.feature?.title}</h2>
              <p>{content.feature?.text}</p>
            </div>
          </section>
        );

      case "feed":
        return (
          <section className="pub-feed" key="feed">
            {content.feed?.map((item) => (
              <article key={item.title}>
                <div className="pub-feed-meta">{item.meta}</div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </section>
        );

      case "pillars":
      case "paths":
        return (
          <section className="pub-pillars" key={section}>
            {(content.pillars || content.paths)?.map((pillar) => (
              <article key={pillar.title}>
                <h3>{pillar.title}</h3>
                <p>{pillar.text}</p>
              </article>
            ))}
          </section>
        );

      case "timeline":
        return (
          <section className="pub-timeline" key="timeline">
            {content.timeline?.map((step) => (
              <article key={step.year}>
                <span>{step.year}</span>
                <p>{step.detail}</p>
              </article>
            ))}
          </section>
        );

      case "reports":
        return (
          <section className="pub-reports" key="reports">
            <p className="kicker">Reports and Notes</p>
            <div>
              {content.reports?.map((report) => (
                <article key={report}>{report}</article>
              ))}
            </div>
          </section>
        );

      case "ticker":
        return (
          <section className="pub-ticker" key="ticker">
            {content.ticker?.map((row) => (
              <span key={row}>{row}</span>
            ))}
          </section>
        );

      case "allocation":
        return (
          <section className="pub-allocation" key="allocation">
            {content.allocation?.map((row) => (
              <article key={row.bucket}>
                <h3>{row.bucket}</h3>
                <strong>{row.weight}</strong>
                <p>{row.note}</p>
              </article>
            ))}
          </section>
        );

      case "advisory":
        return (
          <section className="pub-advisory" key="advisory">
            {(content.advisory || []).map((mode) => (
              <article key={mode.mode}>
                <h3>{mode.mode}</h3>
                <p>{mode.detail}</p>
              </article>
            ))}
          </section>
        );

      case "securityModel":
        return (
          <section className="pub-security-model" key="securityModel">
            {(content.securityModel || []).map((model) => (
              <article key={model.factor}>
                <h3>{model.factor}</h3>
                <p>{model.example}</p>
              </article>
            ))}
          </section>
        );

      case "framework":
        return (
          <section className="pub-framework" key="framework">
            {(content.framework || []).map((block) => (
              <article key={block.title}>
                <h3>{block.title}</h3>
                <p>{block.text}</p>
              </article>
            ))}
          </section>
        );

      case "disclaimer":
        return (
          <section className="pub-disclaimer" key="disclaimer">
            <p>{content.disclaimer}</p>
          </section>
        );

      case "cta":
        return (
          <section className="pub-cta" key="cta">
            <div>
              <h2>{content.cta?.title}</h2>
              <p>{content.cta?.text}</p>
            </div>
            <div className="cta-row">
              <Link to="/login" className="cta-primary">Client Login</Link>
              <Link to="/register" className="cta-secondary">Create Account</Link>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className={shellClass}>
      <div className="market-bar pub-topbar">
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

      <header className={`main-nav pub-nav ${isScrolled ? "is-scrolled" : ""}`}>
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

      <section className="pub-hero">
        <div className="pub-hero-media">
          <img src={content.hero.image} alt={page.title} />
        </div>
        <div className="pub-hero-overlay" />
        <motion.div
          className="pub-hero-copy"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <p className="kicker">{content.hero.kicker}</p>
          <h1>{content.hero.title}</h1>
          <p>{content.hero.description}</p>
          <div className="cta-row">
            <Link to="/login" className="cta-primary">Speak to Advisor</Link>
            <Link to="/" className="cta-secondary">Back to Home</Link>
          </div>
        </motion.div>
      </section>

      <main className="pub-main">
        {content.structure.map((section) => renderSection(section))}
      </main>

      <section className="pub-energy-strip">
        <article>
          <p className="kicker">Service rhythm</p>
          <h3>Everyday banking, enterprise precision.</h3>
          <p>
            Run deposits, payments, card controls, and investment monitoring in one connected workflow.
          </p>
        </article>
        <article>
          <p className="kicker">Relationship desk</p>
          <h3>Live specialists across banking lanes.</h3>
          <p>
            Advisory support is available for cross-border transfers, credit structuring, and portfolio routing.
          </p>
        </article>
        <article>
          <p className="kicker">Confidence controls</p>
          <h3>Fraud alerts and account protection active.</h3>
          <p>
            Session-aware controls, anomaly detection, and transaction monitoring keep daily banking smooth.
          </p>
        </article>
      </section>

      {spotlightCards.length > 0 && (
        <section className="pub-spotlight-grid">
          {spotlightCards.map((card) => (
            <article key={card.title}>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </section>
      )}

      <Footer />
    </div>
  );
}
