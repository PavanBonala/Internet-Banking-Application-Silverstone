import { Link } from "react-router-dom";

const showcaseSections = [
  {
    layout: "default",
    eyebrow: "Premium Checkout",
    title: "Seamless Payment Experience",
    description: "Every Silverstone card enables tap, dip, and digital payments across 190+ countries. Friction-free checkout with real-time alerts and dispute resolution.",
    cta: "Explore payment options",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=80",
  },
  {
    layout: "alt",
    eyebrow: "Travel & Rewards",
    title: "Global Acceptance with Instant Rewards",
    description: "Earn on every purchase: 1x points on shopping, 1.5x on airlines, 2x on fine dining. Convert points to travel credits, cashback, or exclusive experiences.",
    cta: "View reward tiers",
    image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1400&q=80",
  },
  {
    layout: "default",
    eyebrow: "Security First",
    title: "Military-Grade Protection",
    description: "256-bit encryption on all transactions, AI-powered fraud detection, and zero-liability support. Rest assured every purchase is monitored and protected.",
    cta: "Learn about security",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1400&q=80",
  },
];

const featureCards = [
  { title: "Global Acceptance", description: "Spend across 190+ countries", image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80" },
  { title: "Instant Alerts", description: "Real-time transaction notifications", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80" },
  // UPDATED IMAGE BELOW
  { title: "Premium Benefits", description: "Lounge access and concierge", image: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=600&q=80" }, 
  { title: "Smart Controls", description: "Spend limits and category blocks", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80" },
  { title: "Flexible Rewards", description: "Points never expire", image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=600&q=80" },
  { title: "Full Protection", description: "Loss and fraud support", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80" },
];

const pulseCards = [
  {
    title: "Payment Rails",
    description: "Tap, dip, or digital—spend however you prefer. All modes secured and monitored.",
  },
  {
    title: "Rewards Live",
    description: "Points accumulate in real-time. Convert instantly to credits, cashback, or travel.",
  },
  {
    title: "World Access",
    description: "Global payment processing with local support in 42 countries.",
  },
];

export default function LivelyShowcase({ title = "Silverstone Card Experience" }) {
  return (
    <section className="lively-showcase" aria-label="Silverstone card experience" style={{ paddingBottom: 80 }}>
      <div className="editorial-stack">
        {showcaseSections.map((section, index) => (
          <section
            key={section.eyebrow}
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
                <Link to="/cards" className="cta-primary">{section.cta}</Link>
                <Link to="/register" className="cta-secondary">Sign up now</Link>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="products-grid-wrap">
        <div className="section-intro compact-intro">
          <p className="kicker">Card Features</p>
          <h2 className="text-white">Six essentials for modern spending.</h2>
        </div>
        <div className="products-grid showcase-feature-grid">
          {featureCards.map((card) => (
            <div key={card.title} className="showcase-feature-card">
              <img src={card.image} alt={card.title} style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: "6px 6px 0 0", marginBottom: 12 }} />
              <h4>{card.title}</h4>
              <p>{card.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-pulse-grid showcase-pulse">
        {pulseCards.map((card) => (
          <article key={card.title}>
            <h3>{card.title}</h3>
            <p>{card.description}</p>
          </article>
        ))}
      </section>

      <section className="insight-banner showcase-insight">
        <div>
          <p className="kicker">Ready to Upgrade?</p>
          <h2>Choose your perfect card tier and unlock premium benefits today.</h2>
        </div>
        <div className="cta-row">
          <Link to="/cards" className="cta-primary">Browse all cards</Link>
          <Link to="/register" className="cta-secondary">Start application</Link>
        </div>
      </section>
    </section>
  );
}