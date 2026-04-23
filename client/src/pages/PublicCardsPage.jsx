/**
 * PublicCardsPage — Public-facing card marketing page.
 * No authentication required. Fetches /api/cards/products.
 * Implements: Discovery catalog, AMEX showcase, Comparison Engine, Features, CTA → /login.
 * Theme: light/dark via [data-pub-theme] CSS vars (pc- prefix).
 */
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BrandedCard from "../components/BrandedCard";
import { normalizeNetworkBrand, sortCardsByNetworkPriority } from "../services/cardVisuals";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function loadProducts() {
  const res = await fetch(`${API_BASE}/api/cards/products`);
  if (!res.ok) throw new Error("Failed to load card products");
  return res.json();
}

const CARD_FAMILIES = ["ALL", "CREDIT", "DEBIT", "FOREX", "EMI", "PREPAID"];
const CATEGORIES = [
  "ALL","LIFESTYLE","FUEL","SHOPPING","REWARDS","ONLINE",
  "TRAVEL","PREMIUM","STUDENT","BUSINESS","CASHBACK","SECURED","FAMILY",
];

const AMEX_SLOT_CONFIG = [
  {
    slotKey: "platinum", slotLabel: "Platinum", title: "Silverstone Amex Platinum",
    category: "TRAVEL", annualFee: 4500, networkBrand: "AMEX", cardFamily: "CREDIT",
    shortDescription: "Brushed silver-titanium prestige. Elite travel privileges, exclusive lounge access, and premium concierge services worldwide.",
    icon: "✦", accent: "#C9A84C",
  },
  {
    slotKey: "gold", slotLabel: "Gold", title: "Silverstone Amex Gold",
    category: "REWARDS", annualFee: 2800, networkBrand: "AMEX", cardFamily: "CREDIT",
    shortDescription: "Warm 24-karat gold. Enhanced rewards on dining and travel, with integrated benefits and merchant partnerships.",
    icon: "◆", accent: "#B8860B",
  },
  {
    slotKey: "centurion", slotLabel: "Centurion", title: "Silverstone Amex Centurion",
    category: "PREMIUM", annualFee: 8500, networkBrand: "AMEX", cardFamily: "CREDIT",
    shortDescription: "Matte obsidian black. The invitation-only card: unlimited premium services, personal concierge, and signature lifestyle benefits.",
    icon: "◉", accent: "#555",
  },
];

function buildAmexTrio(products = []) {
  const amexCards = sortCardsByNetworkPriority(
    products.filter(p => normalizeNetworkBrand(p.networkBrand) === "AMEX")
  );
  const fallbackBase = amexCards[0] || null;
  return AMEX_SLOT_CONFIG.map((slot, i) => {
    const src = amexCards[i] || amexCards[0];
    const base = src || { productId: `amex-slot-${slot.slotKey}`, slug: `silverstone-amex-${slot.slotKey}`, cardFamily: "CREDIT", networkBrand: "AMEX" };
    return {
      ...base,
      productId: base.productId ?? `amex-slot-${slot.slotKey}`,
      slug: base.slug || `silverstone-amex-${slot.slotKey}`,
      // Force slot-specific name so BrandedCard resolves correct metal color
      productName: slot.title,
      shortDescription: slot.shortDescription,
      category: slot.category,
      annualFee: Number(slot.annualFee),
      networkBrand: "AMEX",
      amexSlotLabel: slot.slotLabel,
      amexSlotKey: slot.slotKey,
      accent: slot.accent,
      icon: slot.icon,
    };
  });
}

const CSS = `
[data-pub-theme="dark"] .pc-shell{--pc-bg:#07090f;--pc-card:#111827;--pc-card2:#0d1220;--pc-border:rgba(255,255,255,0.07);--pc-text:#e2e8f0;--pc-sub:#64748b;--pc-label:#94a3b8;--pc-accent:#60a5fa;--pc-green:#4ade80;--pc-red:#f87171;--pc-blue:#60a5fa;--pc-hover:rgba(255,255,255,0.04);--pc-stripe:rgba(255,255,255,0.015);}
[data-pub-theme="light"] .pc-shell,.pc-shell{--pc-bg:#f4f6fa;--pc-card:#fff;--pc-card2:#fafbfc;--pc-border:#e4e8ef;--pc-text:#111827;--pc-sub:#6b7280;--pc-label:#4b5563;--pc-accent:#1d4ed8;--pc-green:#16a34a;--pc-red:#dc2626;--pc-blue:#2563eb;--pc-hover:#f8f9fb;--pc-stripe:#f9fafb;}
.pc-shell{background:var(--pc-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Inter","Helvetica Neue",Arial,sans-serif;color:var(--pc-text);font-size:14px;}

/* Hero */
.pc-hero{background:#000;padding:80px 56px 72px;position:relative;overflow:hidden;}
.pc-hero::before{content:'';position:absolute;inset:0;background:url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=50') center/cover;opacity:0.07;}
.pc-hero::after{content:'';position:absolute;inset:0;background:linear-gradient(to right,rgba(0,0,0,0.9) 50%,rgba(0,0,0,0.4));}
.pc-hero>*{position:relative;z-index:1;}
.pc-hero-label{font-size:9px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:16px;}
.pc-hero-title{font-size:56px;font-weight:900;color:#fff;margin:0 0 16px;letter-spacing:-0.03em;line-height:1.05;max-width:640px;}
.pc-hero-sub{font-size:15px;color:rgba(255,255,255,0.45);margin:0 0 48px;max-width:520px;line-height:1.7;}
.pc-hero-stats{display:flex;gap:48px;flex-wrap:wrap;margin-bottom:48px;padding-bottom:48px;border-bottom:1px solid rgba(255,255,255,0.07);}
.pc-hero-stat-val{font-size:42px;font-weight:200;color:#fff;margin-bottom:4px;letter-spacing:-0.02em;}
.pc-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.3);text-transform:uppercase;letter-spacing:0.12em;}
.pc-hero-actions{display:flex;gap:14px;flex-wrap:wrap;}
.pc-hero-btn{padding:14px 32px;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.pc-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.pc-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.pc-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.pc-hero{padding:48px 20px 40px;}.pc-hero-title{font-size:36px;}.pc-hero-stats{gap:28px;}.pc-hero-stat-val{font-size:28px;}}

/* Sections */
.pc-section{padding:64px 56px;}
.pc-section--alt{background:var(--pc-card2);}
.pc-section--dark{background:#000 !important;}
.pc-section-eye{font-size:9px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;color:var(--pc-sub);margin-bottom:10px;}
.pc-section--dark .pc-section-eye{color:rgba(255,255,255,0.3);}
.pc-section-title{font-size:28px;font-weight:800;color:var(--pc-text);margin:0 0 8px;letter-spacing:-0.01em;}
.pc-section--dark .pc-section-title{color:#fff;}
.pc-section-sub{font-size:14px;color:var(--pc-sub);margin:0 0 36px;line-height:1.65;max-width:580px;}
.pc-section--dark .pc-section-sub{color:rgba(255,255,255,0.35);}
@media(max-width:768px){.pc-section{padding:40px 20px;}}

/* Network/family filter tabs */
.pc-filter-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;}
.pc-filter-tab{padding:7px 16px;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;border:1.5px solid var(--pc-border);background:transparent;color:var(--pc-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.pc-filter-tab.active{border-color:var(--pc-text);color:var(--pc-text);background:var(--pc-hover);}
.pc-filter-tab:hover:not(.active){color:var(--pc-text);}

/* Search */
.pc-search{width:100%;max-width:520px;padding:12px 16px;border:1.5px solid var(--pc-border);background:var(--pc-card);color:var(--pc-text);font-size:13px;font-family:inherit;outline:none;box-sizing:border-box;margin-bottom:32px;}
.pc-search:focus{border-color:var(--pc-accent);}
.pc-search::placeholder{color:var(--pc-sub);}

/* Card grid */
.pc-card-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px;}
.pc-card-item{background:var(--pc-card);border:1.5px solid var(--pc-border);overflow:hidden;transition:box-shadow 0.2s,transform 0.2s;display:flex;flex-direction:column;cursor:pointer;}
.pc-card-item:hover{box-shadow:0 8px 32px rgba(0,0,0,0.12);transform:translateY(-3px);}
.pc-card-item--comparing{border-color:var(--pc-accent);box-shadow:0 0 0 1px var(--pc-accent);}
.pc-card-visual{padding:24px 24px 0;display:flex;justify-content:center;}
.pc-card-body{padding:18px 20px;flex:1;display:flex;flex-direction:column;gap:8px;}
.pc-card-name{font-size:15px;font-weight:700;color:var(--pc-text);}
.pc-card-desc{font-size:12px;color:var(--pc-sub);line-height:1.55;flex:1;}
.pc-card-meta{display:flex;gap:6px;flex-wrap:wrap;}
.pc-meta-badge{font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;padding:3px 8px;background:var(--pc-hover);border:1px solid var(--pc-border);color:var(--pc-sub);}
.pc-card-footer{border-top:1px solid var(--pc-border);display:grid;grid-template-columns:1fr 1fr;}
.pc-card-foot-btn{padding:12px 8px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;background:transparent;border:none;cursor:pointer;transition:background 0.15s;text-align:center;font-family:inherit;color:var(--pc-sub);}
.pc-card-foot-btn--apply{border-right:1px solid var(--pc-border);}
.pc-card-foot-btn--apply:hover{background:var(--pc-text);color:var(--pc-bg);}
.pc-card-foot-btn--compare:hover,.pc-card-foot-btn--compare.active{background:var(--pc-accent);color:#fff;}

/* Section divider */
.pc-divider{height:1px;background:var(--pc-border);margin:0;}

/* AMEX showcase */
.pc-amex-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;}
@media(max-width:900px){.pc-amex-grid{grid-template-columns:1fr;}}
.pc-amex-card{background:var(--pc-card);border:1.5px solid var(--pc-border);padding:0;overflow:hidden;display:flex;flex-direction:column;transition:box-shadow 0.2s;cursor:pointer;}
.pc-amex-card:hover{box-shadow:0 8px 32px rgba(0,0,0,0.12);}
.pc-amex-visual{padding:28px 28px 0;display:flex;justify-content:center;}
.pc-amex-badge{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;padding:3px 10px;display:inline-block;margin:0 20px;border:1px solid var(--pc-border);color:var(--pc-sub);}
.pc-amex-info{padding:16px 20px;flex:1;}
.pc-amex-name{font-size:15px;font-weight:700;color:var(--pc-text);margin-bottom:8px;}
.pc-amex-desc{font-size:12px;color:var(--pc-sub);line-height:1.55;}
.pc-amex-fee{padding:14px 20px;border-top:1px solid var(--pc-border);display:flex;align-items:center;justify-content:space-between;}
.pc-amex-fee-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--pc-label);}
.pc-amex-fee-val{font-size:14px;font-weight:700;color:var(--pc-text);}
.pc-amex-apply{display:block;width:100%;padding:13px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:none;border-top:1px solid var(--pc-border);color:var(--pc-sub);cursor:pointer;font-family:inherit;transition:all 0.15s;}
.pc-amex-apply:hover{background:var(--pc-text);color:var(--pc-bg);}

/* Compare bar */
.pc-compare-bar{position:sticky;bottom:0;z-index:50;background:#111;border-top:2px solid rgba(255,255,255,0.12);padding:14px 56px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;}
.pc-compare-bar-label{font-size:10px;font-weight:700;color:rgba(255,255,255,0.4);letter-spacing:0.1em;text-transform:uppercase;white-space:nowrap;flex-shrink:0;}
.pc-compare-chips{display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:1;}
.pc-compare-chip{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);padding:5px 10px;font-size:11px;font-weight:600;color:#e2e8f0;white-space:nowrap;}
.pc-compare-chip-x{background:none;border:none;cursor:pointer;color:rgba(255,255,255,0.4);font-size:14px;padding:0;line-height:1;}
.pc-compare-chip-x:hover{color:#fff;}
.pc-compare-btn{padding:10px 24px;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:#fff;color:#000;border:none;cursor:pointer;white-space:nowrap;flex-shrink:0;font-family:inherit;}
.pc-compare-hint{font-size:11px;color:rgba(255,255,255,0.3);}
@media(max-width:768px){.pc-compare-bar{padding:14px 20px;}}

/* Comparison modal */
.pc-compare-overlay{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,0.78);display:flex;align-items:flex-start;justify-content:center;padding:60px 16px 24px;overflow-y:auto;}
.pc-compare-modal{background:var(--pc-card);max-width:1000px;width:100%;box-shadow:0 24px 80px rgba(0,0,0,0.5);}
.pc-compare-head{display:flex;align-items:center;justify-content:space-between;padding:22px 28px;border-bottom:1px solid var(--pc-border);background:var(--pc-card2);}
.pc-compare-eye{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--pc-sub);margin-bottom:4px;}
.pc-compare-title{font-size:20px;font-weight:800;color:var(--pc-text);}
.pc-compare-close{background:none;border:none;cursor:pointer;color:var(--pc-sub);font-size:24px;line-height:1;padding:0;}
.pc-compare-close:hover{color:var(--pc-text);}
.pc-compare-body{overflow-x:auto;}
.pc-compare-table{width:100%;border-collapse:collapse;min-width:540px;}
.pc-compare-table th{padding:14px 18px;text-align:left;font-size:12px;font-weight:800;color:var(--pc-text);border-bottom:1.5px solid var(--pc-border);background:var(--pc-card);}
.pc-compare-table th:first-child{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--pc-sub);width:150px;}
.pc-compare-table td{padding:13px 18px;font-size:13px;color:var(--pc-text);border-bottom:1px solid var(--pc-border);}
.pc-compare-table tr:last-child td{border-bottom:none;}
.pc-compare-table tr:nth-child(even) td{background:var(--pc-stripe);}
.pc-compare-table td:first-child{font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--pc-label);}
.pc-compare-actions{display:flex;align-items:center;justify-content:space-between;padding:20px 28px;border-top:1px solid var(--pc-border);background:var(--pc-card2);flex-wrap:wrap;gap:12px;}
.pc-compare-cta{font-size:13px;color:var(--pc-sub);}
.pc-compare-cta strong{color:var(--pc-text);}
.pc-compare-login{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:var(--pc-text);color:var(--pc-bg);border:none;cursor:pointer;font-family:inherit;}
.pc-compare-login:hover{opacity:0.8;}
.pc-compare-clear{background:none;border:none;cursor:pointer;color:var(--pc-sub);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;padding:0;font-family:inherit;}
.pc-compare-clear:hover{color:var(--pc-red);}

/* Features */
.pc-features-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--pc-border);border-bottom:1px solid var(--pc-border);}
.pc-feature-card{padding:40px 32px;background:var(--pc-card);border-right:1px solid var(--pc-border);}
.pc-feature-card:last-child{border-right:none;}
.pc-feature-icon{font-size:28px;margin-bottom:16px;}
.pc-feature-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--pc-sub);margin-bottom:8px;}
.pc-feature-title{font-size:17px;font-weight:700;color:var(--pc-text);margin-bottom:10px;line-height:1.3;}
.pc-feature-body{font-size:13px;color:var(--pc-sub);line-height:1.65;}
@media(max-width:900px){.pc-features-grid{grid-template-columns:1fr;}.pc-feature-card{border-right:none;border-bottom:1px solid var(--pc-border);}}

/* CTA strip */
.pc-cta-strip{background:#000;padding:56px;display:flex;align-items:center;justify-content:space-between;gap:32px;flex-wrap:wrap;}
.pc-cta-strip-copy{}
.pc-cta-strip-label{font-size:9px;font-weight:800;letter-spacing:0.25em;text-transform:uppercase;color:rgba(255,255,255,0.35);margin-bottom:10px;}
.pc-cta-strip-title{font-size:28px;font-weight:800;color:#fff;max-width:480px;line-height:1.2;}
.pc-cta-strip-sub{font-size:13px;color:rgba(255,255,255,0.38);margin-top:8px;max-width:420px;line-height:1.6;}
.pc-cta-strip-btns{display:flex;gap:12px;flex-wrap:wrap;}
.pc-cta-btn{padding:14px 36px;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer;font-family:inherit;transition:all 0.15s;white-space:nowrap;}
.pc-cta-btn--solid{background:#fff;color:#000;border:1.5px solid #fff;}
.pc-cta-btn--solid:hover{background:rgba(255,255,255,0.88);}
.pc-cta-btn--ghost{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,0.25);}
.pc-cta-btn--ghost:hover{background:#fff;color:#000;border-color:#fff;}
@media(max-width:768px){.pc-cta-strip{padding:36px 20px;}.pc-cta-strip-title{font-size:22px;}}

/* Empty state */
.pc-empty{text-align:center;padding:64px 24px;background:var(--pc-card);border:1.5px solid var(--pc-border);}
.pc-empty-icon{font-size:44px;margin-bottom:16px;}
.pc-empty-title{font-size:17px;font-weight:700;margin-bottom:8px;color:var(--pc-text);}
.pc-empty-sub{font-size:13px;color:var(--pc-sub);}

/* Loading */
.pc-loading{text-align:center;padding:80px 24px;color:var(--pc-sub);font-size:13px;}
`;

/* ═══ MAIN COMPONENT ═══ */
export default function PublicCardsPage() {
  const navigate = useNavigate();

  const [products, setProducts]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [featured, setFeatured]       = useState(null);
  const [search, setSearch]           = useState("");
  const [activeFamily, setActiveFamily] = useState("ALL");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [compareList, setCompareList] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const fmt = (n) => n ? `₹${Number(n).toLocaleString("en-IN")}` : "—";

  useEffect(() => {
    loadProducts()
      .then(data => {
        const sorted = sortCardsByNetworkPriority(Array.isArray(data) ? data : []);
        setProducts(sorted);
        if (sorted.length > 0) setFeatured(sorted[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const amexTrio = useMemo(() => buildAmexTrio(products), [products]);

  const catalogProducts = useMemo(() => {
    return products.filter(p => {
      if (normalizeNetworkBrand(p.networkBrand) === "AMEX") return false;
      const matchFamily = activeFamily === "ALL" || (p.cardFamily || "").toUpperCase() === activeFamily;
      const matchCat = activeCategory === "ALL" || p.category === activeCategory;
      const hay = `${p.productName} ${p.shortDescription} ${p.networkBrand} ${p.cardFamily} ${p.category}`.toLowerCase();
      const matchSearch = !search || hay.includes(search.toLowerCase());
      return matchFamily && matchCat && matchSearch;
    });
  }, [products, activeFamily, activeCategory, search]);

  const toggleCompare = (product) => {
    setCompareList(prev => {
      const exists = prev.some(p => p.productId === product.productId);
      if (exists) return prev.filter(p => p.productId !== product.productId);
      if (prev.length >= 3) return prev;
      return [...prev, product];
    });
  };

  const goToApply = (slug) => {
    if (slug) navigate(`/cards/${slug}`);
    else navigate("/login");
  };

  /* ═══ RENDER ═══ */
  return (
    <div className="pc-shell">
      <style>{CSS}</style>

      {/* ── Comparison Modal ── */}
      {showCompare && (
        <div className="pc-compare-overlay" onClick={() => setShowCompare(false)}>
          <div className="pc-compare-modal" onClick={e => e.stopPropagation()}>
            <div className="pc-compare-head">
              <div>
                <div className="pc-compare-eye">◈ Comparison Engine</div>
                <div className="pc-compare-title">Card Side-by-Side</div>
              </div>
              <button className="pc-compare-close" onClick={() => setShowCompare(false)}>✕</button>
            </div>
            <div className="pc-compare-body">
              <table className="pc-compare-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    {compareList.map(p => <th key={p.productId}>{p.productName}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Network",          p => p.networkBrand],
                    ["Card Family",      p => p.cardFamily],
                    ["Category",         p => p.category],
                    ["Annual Fee",       p => fmt(p.annualFee)],
                    ["Joining Fee",      p => fmt(p.joiningFee)],
                    ["Default Limit",    p => p.defaultCreditLimit ? fmt(p.defaultCreditLimit) : "—"],
                    ["Max Limit",        p => p.maxCreditLimit ? fmt(p.maxCreditLimit) : "—"],
                    ["Min Credit Score", p => p.minCreditScore > 0 ? String(p.minCreditScore) : "Not Required"],
                    ["Credit Check",     p => p.creditCheckRequired ? "Required" : "Not Required"],
                    ["Virtual Card",     p => p.virtualCardEnabled ? "Available" : "—"],
                    ["EMI",              p => p.emiEnabled ? "Available" : "—"],
                    ["Forex",            p => p.forexEnabled ? "Available" : "—"],
                    ["Benefits",         p => p.benefitsSummary || "—"],
                  ].map(([label, fn]) => (
                    <tr key={label}>
                      <td>{label}</td>
                      {compareList.map(p => <td key={p.productId}>{fn(p)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pc-compare-actions">
              <div className="pc-compare-cta">
                <strong>Ready to apply?</strong> Sign in to submit your card application instantly.
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <button className="pc-compare-clear" onClick={() => { setCompareList([]); setShowCompare(false); }}>Clear All</button>
                <button className="pc-compare-login" onClick={() => navigate("/login")}>Sign In to Apply →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Navbar activeTab="cards" />

      {/* ── HERO ── */}
      <div className="pc-hero">
        <div className="pc-hero-label">◉ Silverstone Card Portfolio</div>
        <h1 className="pc-hero-title">Premium Cards for Every Lifestyle</h1>
        <p className="pc-hero-sub">
          From everyday cashback debit to invitation-only Centurion — discover {products.length || "25"}+ card products
          across every network, category, and spending style. Compare, explore, and apply in minutes.
        </p>
        <div className="pc-hero-stats">
          <div>
            <div className="pc-hero-stat-val">{loading ? "—" : products.length}</div>
            <div className="pc-hero-stat-lbl">Card Products</div>
          </div>
          <div>
            <div className="pc-hero-stat-val">4</div>
            <div className="pc-hero-stat-lbl">Networks</div>
          </div>
          <div>
            <div className="pc-hero-stat-val">3</div>
            <div className="pc-hero-stat-lbl">Amex Tiers</div>
          </div>
          <div>
            <div className="pc-hero-stat-val">0%</div>
            <div className="pc-hero-stat-lbl">FX Markup</div>
          </div>
        </div>
        <div className="pc-hero-actions">
          <button className="pc-hero-btn pc-hero-btn--solid" onClick={() => document.getElementById("pc-catalog")?.scrollIntoView({ behavior: "smooth" })}>
            Browse Cards
          </button>
          <button className="pc-hero-btn" onClick={() => navigate("/login")} >
            Sign In to Apply
          </button>
        </div>
      </div>

      {/* ── FEATURE STRIP ── */}
      <div className="pc-features-grid">
        <div className="pc-feature-card">
          <div className="pc-feature-icon">🔒</div>
          <div className="pc-feature-tag">Security</div>
          <div className="pc-feature-title">Real-time fraud protection on every transaction</div>
          <div className="pc-feature-body">AI-powered monitoring flags suspicious activity instantly. Zero-liability coverage on all unauthorised transactions across all Silverstone cards.</div>
        </div>
        <div className="pc-feature-card">
          <div className="pc-feature-icon">🌍</div>
          <div className="pc-feature-tag">Global</div>
          <div className="pc-feature-title">Accepted in 150+ countries, zero FX markup</div>
          <div className="pc-feature-body">Use your Silverstone card at millions of merchants worldwide at mid-market exchange rates — no hidden fees, no markups, ever.</div>
        </div>
        <div className="pc-feature-card">
          <div className="pc-feature-icon">⚡</div>
          <div className="pc-feature-tag">Instant</div>
          <div className="pc-feature-title">Virtual cards issued in seconds, debit approved instantly</div>
          <div className="pc-feature-body">Get a virtual card number immediately for online purchases. Debit and prepaid cards require no credit check and are approved in real time.</div>
        </div>
      </div>

      {/* ── AMEX SHOWCASE ── */}
      <div className="pc-section">
        <div className="pc-section-eye">◈ American Express Collection</div>
        <h2 className="pc-section-title">The Silverstone Amex Trio</h2>
        <p className="pc-section-sub">
          Three tiers of the American Express experience — Gold, Platinum, and the exclusive Centurion.
          Each card is engineered for a different level of premium living.
        </p>
        <div className="pc-amex-grid">
          {amexTrio.map(product => (
            <div
              key={`amex-${product.amexSlotKey}`}
              className="pc-amex-card"
              onClick={() => { setFeatured(product); document.getElementById("pc-featured")?.scrollIntoView({ behavior: "smooth" }); }}
            >
              <div className="pc-amex-visual">
                <BrandedCard
                  product={product}
                  sizeClass="silverstone-card-compact"
                  holderName="SILVERSTONE USER"
                  maskedNumber="•••• •••• •••• 8842"
                  expiry="10/28"
                />
              </div>
              <div style={{ padding: "12px 20px 0" }}>
                <span className="pc-amex-badge">{product.amexSlotLabel}</span>
              </div>
              <div className="pc-amex-info">
                <div className="pc-amex-name">{product.productName}</div>
                <div className="pc-amex-desc">{product.shortDescription}</div>
              </div>
              <div className="pc-amex-fee">
                <div className="pc-amex-fee-lbl">Annual Fee</div>
                <div className="pc-amex-fee-val">₹{Number(product.annualFee || 0).toLocaleString("en-IN")}</div>
              </div>
              <button className="pc-amex-apply" onClick={e => { e.stopPropagation(); navigate("/login"); }}>
                Sign In to Apply →
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="pc-divider" />

      {/* ── CATALOG ── */}
      <div id="pc-catalog" className="pc-section pc-section--alt">
        <div className="pc-section-eye">◈ Discovery</div>
        <h2 className="pc-section-title">Full Card Catalog</h2>
        <p className="pc-section-sub">
          Filter by card family and category, or search by name. Select up to 3 cards
          and compare them side-by-side. Sign in to apply.
        </p>

        {/* Family filter */}
        <div className="pc-filter-row">
          {CARD_FAMILIES.map(f => (
            <button
              key={f}
              className={`pc-filter-tab${activeFamily === f ? " active" : ""}`}
              onClick={() => setActiveFamily(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Category filter */}
        <div className="pc-filter-row" style={{ marginBottom: 12 }}>
          {CATEGORIES.map(c => (
            <button
              key={c}
              className={`pc-filter-tab${activeCategory === c ? " active" : ""}`}
              onClick={() => setActiveCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="pc-search"
          placeholder="Search by card name, category, or network…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {loading ? (
          <div className="pc-loading">Loading card products…</div>
        ) : catalogProducts.length === 0 ? (
          <div className="pc-empty">
            <div className="pc-empty-icon">🔍</div>
            <div className="pc-empty-title">No cards match your filters</div>
            <div className="pc-empty-sub">Try selecting a different family or clearing the search.</div>
          </div>
        ) : (
          <div className="pc-card-grid">
            {catalogProducts.map(product => {
              const isComparing = compareList.some(p => p.productId === product.productId);
              const atMax = compareList.length >= 3 && !isComparing;
              return (
                <div
                  key={product.productId}
                  className={`pc-card-item${isComparing ? " pc-card-item--comparing" : ""}`}
                  onClick={() => { setFeatured(product); document.getElementById("pc-featured")?.scrollIntoView({ behavior: "smooth" }); }}
                >
                  <div className="pc-card-visual">
                    <BrandedCard
                      product={product}
                      sizeClass="silverstone-card-compact"
                      holderName="SILVERSTONE USER"
                      maskedNumber="•••• •••• •••• 8842"
                      expiry="10/28"
                    />
                  </div>
                  <div className="pc-card-body">
                    <div className="pc-card-name">{product.productName}</div>
                    <div className="pc-card-desc">{product.shortDescription}</div>
                    <div className="pc-card-meta">
                      <span className="pc-meta-badge">{product.cardFamily}</span>
                      <span className="pc-meta-badge">{product.networkBrand}</span>
                      <span className="pc-meta-badge">{product.category}</span>
                      {product.annualFee > 0 && (
                        <span className="pc-meta-badge">₹{Number(product.annualFee).toLocaleString("en-IN")}/yr</span>
                      )}
                      {!product.creditCheckRequired && (
                        <span className="pc-meta-badge" style={{ color: "var(--pc-green)", borderColor: "rgba(22,163,74,0.3)" }}>No Credit Check</span>
                      )}
                    </div>
                  </div>
                  <div className="pc-card-footer">
                    <button
                      className="pc-card-foot-btn pc-card-foot-btn--apply"
                      onClick={e => { e.stopPropagation(); navigate("/login"); }}
                    >
                      Sign In to Apply
                    </button>
                    <button
                      className={`pc-card-foot-btn pc-card-foot-btn--compare${isComparing ? " active" : ""}`}
                      disabled={atMax}
                      onClick={e => { e.stopPropagation(); toggleCompare(product); }}
                    >
                      {isComparing ? "✓ Selected" : atMax ? "Max 3" : "+ Compare"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── STICKY COMPARE BAR ── */}
      {compareList.length >= 1 && (
        <div className="pc-compare-bar">
          <span className="pc-compare-bar-label">Compare ({compareList.length}/3)</span>
          <div className="pc-compare-chips">
            {compareList.map(p => (
              <div key={p.productId} className="pc-compare-chip">
                {p.productName.length > 22 ? p.productName.substring(0, 22) + "…" : p.productName}
                <button className="pc-compare-chip-x" onClick={() => toggleCompare(p)}>✕</button>
              </div>
            ))}
          </div>
          {compareList.length >= 2
            ? <button className="pc-compare-btn" onClick={() => setShowCompare(true)}>Compare {compareList.length} Cards →</button>
            : <span className="pc-compare-hint">Select {2 - compareList.length} more to compare</span>
          }
        </div>
      )}

      {/* ── FEATURED CARD ── */}
      {featured && (
        <div id="pc-featured" className="pc-section">
          <div className="pc-section-eye">◈ Featured Card</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56, alignItems: "center" }}>
            <div>
              <h2 style={{ fontSize: 26, fontWeight: 800, color: "var(--pc-text)", margin: "0 0 10px", letterSpacing: "-0.01em", lineHeight: 1.2 }}>
                {featured.productName}
              </h2>
              <p style={{ fontSize: 13, color: "var(--pc-sub)", lineHeight: 1.65, marginBottom: 24 }}>{featured.shortDescription}</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
                {[
                  ["Network",    featured.networkBrand],
                  ["Family",     featured.cardFamily],
                  ["Category",   featured.category],
                  ["Annual Fee", fmt(featured.annualFee)],
                  featured.defaultCreditLimit > 0 && ["Default Limit", fmt(featured.defaultCreditLimit)],
                  featured.minCreditScore > 0 && ["Min Credit Score", String(featured.minCreditScore)],
                  featured.creditCheckRequired !== undefined && ["Credit Check", featured.creditCheckRequired ? "Required" : "Not Required"],
                  featured.virtualCardEnabled && ["Virtual Card", "Available"],
                ].filter(Boolean).map(([lbl, val]) => (
                  <div key={lbl} style={{ background: "var(--pc-card2)", border: "1px solid var(--pc-border)", padding: "10px 14px" }}>
                    <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--pc-label)", marginBottom: 3 }}>{lbl}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--pc-text)" }}>{val}</div>
                  </div>
                ))}
              </div>
              {featured.benefitsSummary && (
                <div style={{ marginBottom: 24, padding: "12px 16px", background: "var(--pc-card2)", border: "1px solid var(--pc-border)", fontSize: 12, color: "var(--pc-sub)", lineHeight: 1.6 }}>
                  <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--pc-label)", marginBottom: 6 }}>Benefits</div>
                  {featured.benefitsSummary}
                </div>
              )}
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  style={{ padding: "12px 28px", fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", background: "var(--pc-text)", color: "var(--pc-bg)", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                  onClick={() => navigate("/login")}
                >
                  Sign In to Apply →
                </button>
                <button
                  style={{ padding: "12px 20px", fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", background: "transparent", border: "1.5px solid var(--pc-border)", color: "var(--pc-sub)", cursor: "pointer", fontFamily: "inherit" }}
                  onClick={() => toggleCompare(featured)}
                >
                  {compareList.some(p => p.productId === featured.productId) ? "✓ In Comparison" : "+ Compare"}
                </button>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BrandedCard
                product={featured}
                holderName="CARDHOLDER NAME"
                maskedNumber="•••• •••• •••• 4532"
                expiry="12/27"
              />
            </div>
          </div>
        </div>
      )}

      {/* ── CTA STRIP ── */}
      <div className="pc-cta-strip">
        <div className="pc-cta-strip-copy">
          <div className="pc-cta-strip-label">◉ Ready to get started?</div>
          <div className="pc-cta-strip-title">
            Open your Silverstone account and apply for any card — instantly.
          </div>
          <div className="pc-cta-strip-sub">
            Existing customers: sign in to access your card workspace, view issued cards,
            and apply with pre-filled details. New to Silverstone? Create an account in minutes.
          </div>
        </div>
        <div className="pc-cta-strip-btns">
          <button className="pc-cta-btn pc-cta-btn--solid" onClick={() => navigate("/login")}>
            Sign In
          </button>
          <button className="pc-cta-btn pc-cta-btn--ghost" onClick={() => navigate("/register")}>
            Create Account
          </button>
        </div>
      </div>

      {/* ── WHY SILVERSTONE ── */}
      <div className="pc-section">
        <div className="pc-section-eye">◈ Why Silverstone</div>
        <h2 className="pc-section-title">Built for Modern Banking</h2>
        <p className="pc-section-sub">Every Silverstone card is backed by institutional-grade infrastructure, real-time controls, and premium support.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 1, border: "1px solid var(--pc-border)" }}>
          {[
            { icon: "💳", label: "25+ Card Products", sub: "Across VISA, Mastercard, AMEX, and Discover — for every lifestyle segment." },
            { icon: "🏦", label: "RBI-regulated", sub: "Fully compliant with Reserve Bank of India guidelines and data protection standards." },
            { icon: "📱", label: "Instant Virtual Cards", sub: "Get a digital card number in seconds for immediate online use." },
            { icon: "✈️", label: "Global Acceptance", sub: "Accepted at 50M+ merchant locations across 150+ countries." },
            { icon: "🎁", label: "Rewards & Cashback", sub: "Earn points, miles, and cashback on every eligible transaction." },
            { icon: "🛡️", label: "Zero Liability", sub: "Full protection on unauthorised transactions. Contact support any time, 24/7." },
          ].map(item => (
            <div
              key={item.label}
              style={{ padding: "28px 24px", background: "var(--pc-card)", borderRight: "1px solid var(--pc-border)", borderBottom: "1px solid var(--pc-border)" }}
            >
              <div style={{ fontSize: 24, marginBottom: 10 }}>{item.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--pc-text)", marginBottom: 6 }}>{item.label}</div>
              <div style={{ fontSize: 12, color: "var(--pc-sub)", lineHeight: 1.55 }}>{item.sub}</div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
