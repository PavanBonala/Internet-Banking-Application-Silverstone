import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BrandedCard from "../components/BrandedCard";
import { clearSession } from "../utils/auth";
import { generateCardBenefits, generateCardFeatures, generateEligibilityCriteria } from "../services/contentGenerator";
import { getCardTheme } from "../services/cardVisuals";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function request(path, method = "GET", body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();
  if (!response.ok) {
    const message = typeof data === "string" ? data : data?.message || "Request failed";
    throw new Error(message);
  }
  return data;
}

/* ── Status badge ── */
function StatusBadge({ status }) {
  const map = {
    ACTIVE:    { bg: "rgba(16,185,129,0.14)", color: "#059669", label: "Active" },
    INACTIVE:  { bg: "rgba(234,179,8,0.14)",  color: "#b45309", label: "Inactive" },
    BLOCKED:   { bg: "rgba(239,68,68,0.14)",  color: "#dc2626", label: "Blocked" },
    PENDING:   { bg: "rgba(99,102,241,0.14)", color: "#4338ca", label: "Pending" },
    CANCELLED: { bg: "rgba(156,163,175,0.18)",color: "#6b7280", label: "Cancelled" },
  };
  const s = map[status] || { bg: "rgba(156,163,175,0.18)", color: "#6b7280", label: status };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 40, background: s.bg,
      color: s.color, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em"
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.color, display: "inline-block" }}/>
      {s.label}
    </span>
  );
}

export default function CardDetails({ customerId, accounts = [], creditProfile = null }) {
  const navigate = useNavigate();
  const { slug } = useParams();

  const [product, setProduct]     = useState(null);
  const [issuedCards, setIssuedCards] = useState([]);
  const [message, setMessage]     = useState("");
  const [msgType, setMsgType]     = useState("info");
  const [loading, setLoading]     = useState(false);
  const [benefits, setBenefits]   = useState([]);
  const [features, setFeatures]   = useState([]);
  const [eligibility, setEligibility] = useState([]);

  const [form, setForm] = useState({
    linkedAccountId: "",
    requestedLimit: "",
    initialLoadAmount: "",
    embossName: "",
    virtualCard: true,
  });

  const loadData = async () => {
    try {
      const [productData, cardsData] = await Promise.all([
        request(`/api/cards/products/${slug}`),
        customerId ? request(`/api/cards/${customerId}`) : Promise.resolve([]),
      ]);
      setProduct(productData);
      setIssuedCards(Array.isArray(cardsData) ? cardsData : []);
      setBenefits(generateCardBenefits(productData.cardFamily));
      setFeatures(generateCardFeatures(productData.tier || "STANDARD"));
      setEligibility(generateEligibilityCriteria(productData.cardFamily));
      if (!form.embossName) {
        setForm((prev) => ({ ...prev, embossName: prev.embossName || "SILVERSTONE USER" }));
      }
    } catch (error) {
      console.error("Error loading card details:", error);
      setMessage(`Unable to load: ${error.message}`);
      setMsgType("error");
      setTimeout(() => {
        setProduct({
          productId: 0, productName: "Card Details Loading...",
          shortDescription: "Loading card information", cardFamily: "CREDIT",
          networkBrand: "Silverstone", tier: "STANDARD", annualFee: 0,
        });
      }, 100);
    }
  };

  useEffect(() => { if (slug) loadData().catch((e) => setMessage(e.message)); }, [slug]);
  useEffect(() => {
    if (accounts.length > 0 && !form.linkedAccountId) {
      setForm((prev) => ({ ...prev, linkedAccountId: String(accounts[0].accountId) }));
    }
  }, [accounts]);

  const score   = creditProfile?.creditScore ?? 700;
  const theme   = getCardTheme(product || {});

  const canApply = useMemo(() => {
    if (!product) return false;
    if ((product.cardFamily === "CREDIT" || product.cardFamily === "EMI") && score < (product.minCreditScore || 0)) return false;
    return true;
  }, [product, score]);

  const apply = async () => {
    try {
      setLoading(true);
      setMessage("");
      const payload = {
        productId: product.productId,
        linkedAccountId: form.linkedAccountId ? Number(form.linkedAccountId) : null,
        requestedLimit:    form.requestedLimit    ? Number(form.requestedLimit)    : null,
        initialLoadAmount: form.initialLoadAmount ? Number(form.initialLoadAmount): null,
        embossName:  form.embossName || product.productName,
        virtualCard: form.virtualCard,
      };
      const result = await request(`/api/cards/apply/${customerId}`, "POST", payload);
      setMessage(`Application submitted — Status: ${result.status}`);
      setMsgType("success");
      await loadData();
    } catch (error) {
      setMessage(error.message);
      setMsgType("error");
    } finally {
      setLoading(false);
    }
  };

  const activate = async (cardId) => {
    try {
      await request(`/api/cards/${cardId}/activate`, "POST");
      setMessage("Card activated successfully.");
      setMsgType("success");
      await loadData();
    } catch (error) {
      setMessage(error.message);
      setMsgType("error");
    }
  };

  const block = async (cardId) => {
    try {
      await request(`/api/cards/${cardId}/block`, "POST");
      setMessage("Card blocked successfully.");
      setMsgType("success");
      await loadData();
    } catch (error) {
      setMessage(error.message);
      setMsgType("error");
    }
  };

  const logout = () => { clearSession(); navigate("/login"); };

  const needsLinked   = product && (product.linkedAccountRequired || product.cardFamily === "DEBIT" || product.cardFamily === "FOREX");
  const needsLimit    = product && (product.cardFamily === "CREDIT" || product.cardFamily === "EMI");
  const needsLoadAmt  = product && (product.cardFamily === "PREPAID" || product.cardFamily === "FOREX");

  /* ── Skeleton / loading state ── */
  if (!product) {
    return (
      <div className="home-shell">
        <Navbar activeTab="cards" onLogout={logout} />
        <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", border: "3px solid var(--accent-blue, #3b82f6)", borderTopColor: "transparent", animation: "spin 0.9s linear infinite" }} />
          <p style={{ color: "var(--text-secondary, #6b7280)", fontSize: "0.92rem" }}>Loading card details…</p>
          {message && <p style={{ color: "#ef4444", fontSize: "0.85rem" }}>{message}</p>}
        </div>
        <Footer />
      </div>
    );
  }

  /* ── Hero gradient by network ── */
  const heroGradients = {
    VISA:       "linear-gradient(135deg, #0d1c5c 0%, #1a3278 55%, #243ea8 100%)",
    MASTERCARD: "linear-gradient(135deg, #0f0f14 0%, #3d140e 55%, #5e2010 100%)",
    DISCOVER:   "linear-gradient(135deg, #0e1e38 0%, #152d52 55%, #f76520 100%)",
    AMEX:       theme.amexVariant === "gold"
      ? "linear-gradient(135deg, #7a5c0e 0%, #b8860b 45%, #d4a820 100%)"
      : theme.amexVariant === "centurion"
        ? "linear-gradient(135deg, #0a0a0c 0%, #1a1a1e 55%, #242428 100%)"
        : "linear-gradient(135deg, #505055 0%, #9090a0 55%, #d0d0d8 100%)",
  };
  const heroGrad = heroGradients[theme.network] || heroGradients.VISA;

  return (
    <div className="home-shell">
      <Navbar activeTab="cards" onLogout={logout} />

      {/* ════ HERO — Card preview + meta ════ */}
      <section style={{
        background: heroGrad,
        minHeight: 380,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 0,
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Ambient glow */}
        <div aria-hidden style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.05) 0%, transparent 50%)", pointerEvents: "none" }} />

        {/* Left — Card visual */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 40px", position: "relative", zIndex: 1 }}>
          <div style={{ filter: "drop-shadow(0 32px 64px rgba(0,0,0,0.62)) drop-shadow(0 8px 20px rgba(0,0,0,0.38))", transform: "perspective(900px) rotateY(-8deg) rotateX(3deg)" }}>
            <BrandedCard
              product={product}
              sizeClass="silverstone-card-large"
              holderName={form.embossName || "SILVERSTONE USER"}
              maskedNumber="•••• •••• •••• 4532"
              expiry="12/27"
            />
          </div>
        </div>

        {/* Right — Product info */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "60px 48px 60px 24px", gap: 24, position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ padding: "4px 12px", background: "rgba(255,255,255,0.14)", backdropFilter: "blur(8px)", borderRadius: 40, fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.12em", color: "rgba(255,255,255,0.88)", textTransform: "uppercase" }}>
              {product.networkBrand}
            </span>
            <span style={{ padding: "4px 12px", background: "rgba(255,255,255,0.10)", backdropFilter: "blur(8px)", borderRadius: 40, fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.12em", color: "rgba(255,255,255,0.78)", textTransform: "uppercase" }}>
              {product.cardFamily}
            </span>
          </div>

          <div>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans','Manrope',sans-serif", fontSize: "clamp(1.5rem,3vw,2.4rem)", fontWeight: 800, color: "#fff", margin: "0 0 10px", lineHeight: 1.15, letterSpacing: "-.01em" }}>
              {product.productName}
            </h1>
            <p style={{ color: "rgba(255,255,255,0.72)", fontSize: "1rem", lineHeight: 1.55, margin: 0, maxWidth: 420 }}>
              {product.shortDescription}
            </p>
          </div>

          {/* Fee strip */}
          <div style={{ display: "flex", gap: 24, padding: "16px 0", borderTop: "1px solid rgba(255,255,255,0.12)", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
            <div>
              <div style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.55)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Annual Fee</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#fff" }}>₹{product.annualFee || "0"}</div>
            </div>
            {product.minCreditScore > 0 && (
              <div>
                <div style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.55)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Min. Credit Score</div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#fff" }}>{product.minCreditScore}</div>
              </div>
            )}
          </div>

          {/* CTAs */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              onClick={() => document.getElementById("apply-section")?.scrollIntoView({ behavior: "smooth" })}
              disabled={!canApply}
              style={{
                padding: "12px 28px", borderRadius: 8, border: "none", cursor: canApply ? "pointer" : "not-allowed",
                background: canApply ? "#fff" : "rgba(255,255,255,0.25)",
                color: canApply ? "#0d1c5c" : "rgba(255,255,255,0.55)",
                fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "0.88rem", fontWeight: 700,
              }}
            >
              {canApply ? "Apply Now" : "Not Eligible"}
            </button>
            <button
              onClick={() => navigate("/cards")}
              style={{
                padding: "12px 28px", borderRadius: 8, cursor: "pointer",
                background: "transparent", border: "1px solid rgba(255,255,255,0.45)", color: "rgba(255,255,255,0.9)",
                fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "0.88rem", fontWeight: 600,
              }}
            >
              Back to Catalog
            </button>
          </div>
        </div>
      </section>

      {/* ════ HIGHLIGHTS STRIP ════ */}
      <div style={{
        background: "var(--ff-card,#fff)", borderBottom: "1px solid var(--ff-border,#e2e8f0)",
        display: "flex", flexWrap: "wrap", gap: 0,
      }}>
        {[
          { label: "Annual Fee",     value: product.annualFee ? `₹${Number(product.annualFee).toLocaleString("en-IN")}` : "Nil" },
          { label: "Joining Fee",    value: product.joiningFee ? `₹${Number(product.joiningFee).toLocaleString("en-IN")}` : "Nil" },
          { label: "Card Type",      value: product.cardFamily || "CREDIT" },
          { label: "Network",        value: product.networkBrand || "—" },
          { label: "Category",       value: product.category || "PREMIUM" },
          { label: "Min. Score",     value: product.minCreditScore > 0 ? String(product.minCreditScore) : "Not Required" },
          { label: "Virtual Card",   value: product.virtualCardEnabled ? "Available" : "Physical Only" },
          { label: "EMI",            value: product.emiEnabled ? "Eligible" : "Not Available" },
        ].map(({ label, value }) => (
          <div key={label} style={{
            flex: "1 1 140px", padding: "18px 24px",
            borderRight: "1px solid var(--ff-border,#e2e8f0)",
            display: "flex", flexDirection: "column", gap: 4, minWidth: 0,
          }}>
            <div style={{ fontSize: "0.67rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-secondary,#6b7280)" }}>{label}</div>
            <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "0.88rem", fontWeight: 800, color: "var(--text-primary,#111827)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{value}</div>
          </div>
        ))}
      </div>

      {/* ════ BENEFITS GRID ════ */}
      <div className="section-intro" style={{ padding: "56px 38px 0" }}>
        <p className="kicker">Advantages</p>
        <h2>Key Benefits</h2>
      </div>
      <section className="home-pulse-grid">
        {benefits.slice(0, 3).map((benefit, idx) => (
          <article key={idx}>
            <p className="kicker">Benefit {idx + 1}</p>
            <h3>{benefit.title}</h3>
            <p>{benefit.description}</p>
          </article>
        ))}
      </section>

      {/* ════ FEATURES + ELIGIBILITY ════ */}
      <div className="editorial-stack">
        <section className="editorial-section alt dark">
          <div className="editorial-copy">
            <p className="kicker">Features</p>
            <h2>What You Get</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
              {features.map((feat, idx) => (
                <li key={idx} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: "0.92rem", lineHeight: 1.55, padding: "8px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 8, border: "1px solid rgba(255,255,255,0.06)" }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <svg viewBox="0 0 12 12" fill="none" width="10" height="10"><path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  {feat}
                </li>
              ))}
            </ul>
          </div>
          <div className="editorial-copy">
            <p className="kicker">Requirements</p>
            <h2>Eligibility Criteria</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
              {eligibility.map((crit, idx) => (
                <li key={idx} style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: "0.92rem", lineHeight: 1.55, padding: "8px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 8, border: "1px solid rgba(255,255,255,0.06)" }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 10, fontWeight: 800, color: "#fff", fontFamily: "monospace" }}>{idx + 1}</span>
                  {crit}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* ════ QUICK APPLY TEASER / CTA STRIP ════ */}
      <div style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)",
        padding: "40px 56px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 24
      }}>
        <div>
          <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.45)", marginBottom: 8 }}>Ready to Apply?</div>
          <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "1.5rem", fontWeight: 800, color: "#fff", marginBottom: 6 }}>{product.productName}</div>
          <div style={{ fontSize: "0.88rem", color: "rgba(255,255,255,0.6)" }}>Annual Fee: ₹{Number(product.annualFee||0).toLocaleString("en-IN")} · {canApply ? "You are eligible" : `Requires credit score ≥ ${product.minCreditScore}`}</div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => document.getElementById("apply-section")?.scrollIntoView({ behavior: "smooth" })}
            disabled={!canApply}
            style={{ padding: "13px 32px", borderRadius: 8, border: "none", cursor: canApply ? "pointer" : "not-allowed", background: canApply ? "#fff" : "rgba(255,255,255,0.2)", color: canApply ? "#0f172a" : "rgba(255,255,255,0.4)", fontWeight: 800, fontSize: "0.88rem", letterSpacing: "0.04em" }}
          >
            {canApply ? "Apply Now" : "Not Eligible"}
          </button>
          <button onClick={() => navigate("/cards")} style={{ padding: "13px 32px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)", background: "transparent", color: "rgba(255,255,255,0.85)", fontWeight: 700, fontSize: "0.88rem", cursor: "pointer" }}>
            Back to Catalog
          </button>
        </div>
      </div>

      {/* ════ APPLY SECTION ════ */}
      {customerId && (
        <section id="apply-section" style={{ padding: "56px 38px", maxWidth: 680, margin: "0 auto", width: "100%" }}>
          <div className="section-intro" style={{ padding: "0 0 32px" }}>
            <p className="kicker">Application</p>
            <h2>Apply for {product.productName}</h2>
            {!canApply && (product.cardFamily === "CREDIT" || product.cardFamily === "EMI") && (
              <p style={{ color: "#ef4444", marginTop: 8, fontSize: "0.9rem" }}>
                Your credit score ({score}) is below the minimum required score of {product.minCreditScore}.
              </p>
            )}
          </div>

          <div className="ff-form" style={{ background: "var(--ff-card, #fff)", border: "1px solid var(--ff-border, #e2e8f0)", borderRadius: 16, padding: "32px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>

            {/* Linked Account */}
            {needsLinked && (
              <div className="ff-field">
                <label className="ff-label">Linked Account</label>
                <select
                  className="ff-select"
                  value={form.linkedAccountId}
                  onChange={(e) => setForm((p) => ({ ...p, linkedAccountId: e.target.value }))}
                >
                  <option value="">Select account</option>
                  {accounts.map((acc) => (
                    <option key={acc.accountId} value={acc.accountId}>
                      {acc.accountNumber} — {acc.accountType}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Requested Limit */}
            {needsLimit && (
              <div className="ff-field">
                <label className="ff-label">Requested Credit Limit</label>
                <div className="ff-amount-wrap">
                  <span className="ff-currency">₹</span>
                  <input
                    className="ff-input ff-amount-input"
                    type="number"
                    placeholder="50000"
                    value={form.requestedLimit}
                    onChange={(e) => setForm((p) => ({ ...p, requestedLimit: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {/* Initial Load Amount */}
            {needsLoadAmt && (
              <div className="ff-field">
                <label className="ff-label">Initial Load Amount</label>
                <div className="ff-amount-wrap">
                  <span className="ff-currency">₹</span>
                  <input
                    className="ff-input ff-amount-input"
                    type="number"
                    placeholder="10000"
                    value={form.initialLoadAmount}
                    onChange={(e) => setForm((p) => ({ ...p, initialLoadAmount: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {/* Emboss Name */}
            <div className="ff-field">
              <label className="ff-label">Name on Card (emboss)</label>
              <input
                className="ff-input"
                type="text"
                placeholder="SILVERSTONE USER"
                value={form.embossName}
                onChange={(e) => {
                  setForm((p) => ({ ...p, embossName: e.target.value.toUpperCase() }));
                }}
                maxLength={23}
              />
              <span style={{ fontSize: "0.72rem", color: "var(--ff-label-muted,#9ca3af)", marginTop: 4, display: "block" }}>
                Appears on the physical card. Max 23 chars.
              </span>
            </div>

            {/* Virtual Card checkbox */}
            <div className="ff-check-field" style={{ marginTop: 8 }}>
              <input
                type="checkbox"
                id="virtualCard"
                checked={form.virtualCard}
                onChange={(e) => setForm((p) => ({ ...p, virtualCard: e.target.checked }))}
              />
              <label htmlFor="virtualCard">Also issue a Virtual Card (digital wallet ready)</label>
            </div>

            {/* Card preview strip */}
            <div className="ff-account-preview" style={{ marginTop: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, overflow: "hidden" }}>
                <BrandedCard
                  product={product}
                  holderName={form.embossName || "SILVERSTONE USER"}
                  maskedNumber="•••• •••• •••• ----"
                  expiry="MM/YY"
                />
                <div>
                  <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, fontSize: "0.88rem", marginBottom: 4 }}>Live Preview</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--ff-sub,#6b7280)", lineHeight: 1.5 }}>
                    The name you enter above will appear on your physical card exactly as shown.
                  </div>
                </div>
              </div>
            </div>

            {/* Message */}
            {message && (
              <div className={`ff-msg ${msgType}`} style={{ marginTop: 16, borderRadius: 8 }}>
                {message}
              </div>
            )}

            {/* Submit */}
            <button
              className="ff-submit"
              style={{ marginTop: 24 }}
              onClick={apply}
              disabled={loading || !canApply}
            >
              {loading ? "Submitting Application…" : "Submit Application"}
            </button>
          </div>
        </section>
      )}

      {/* ════ ISSUED CARDS ════ */}
      {issuedCards.length > 0 && (
        <section style={{ padding: "0 38px 56px", maxWidth: 900, margin: "0 auto", width: "100%" }}>
          <div className="section-intro" style={{ padding: "0 0 24px" }}>
            <p className="kicker">Your Cards</p>
            <h2>Issued {product.productName} Cards</h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {issuedCards.map((card) => (
              <div key={card.cardId} className="issued-card-item" style={{
                display: "grid", gridTemplateColumns: "auto 1fr auto",
                gap: 20, alignItems: "center", padding: "20px 24px",
                background: "var(--ff-card,#fff)", borderRadius: 14,
                border: "1px solid var(--ff-border,#e2e8f0)",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              }}>
                {/* Small card preview */}
                <BrandedCard
                  product={product}
                  sizeClass="silverstone-card-compact"
                  holderName={(card.embossName || "CARDHOLDER").toUpperCase()}
                  maskedNumber={card.cardNumberMasked || "•••• •••• •••• ----"}
                  expiry={card.expiryMonth && card.expiryYear ? `${String(card.expiryMonth).padStart(2,"0")}/${String(card.expiryYear).slice(-2)}` : "MM/YY"}
                />

                {/* Card info */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <span style={{ fontFamily: "'Courier New',monospace", fontWeight: 700, fontSize: "0.95rem", letterSpacing: "0.12em" }}>
                      {card.cardNumberMasked || "•••• •••• •••• ----"}
                    </span>
                    <StatusBadge status={card.status} />
                  </div>
                  <div style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: "0.8rem", color: "var(--ff-sub,#6b7280)" }}>
                    <span>Network: <strong>{card.networkBrand || product.networkBrand}</strong></span>
                    <span>Expiry: <strong>{card.expiryMonth}/{card.expiryYear}</strong></span>
                    {card.creditLimit && <span>Limit: <strong>₹{Number(card.creditLimit).toLocaleString("en-IN")}</strong></span>}
                    {card.virtualCard && <span style={{ color: "#6366f1", fontWeight: 600 }}>Virtual</span>}
                  </div>
                </div>

                {/* Action buttons */}
                <div style={{ display: "flex", gap: 8 }}>
                  {card.status === "INACTIVE" && (
                    <button
                      onClick={() => activate(card.cardId)}
                      style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer",
                        background: "#10b981", color: "#fff", fontWeight: 700, fontSize: "0.82rem" }}
                    >
                      Activate
                    </button>
                  )}
                  {card.status === "ACTIVE" && (
                    <button
                      onClick={() => block(card.cardId)}
                      style={{ padding: "8px 18px", borderRadius: 8, border: "1px solid #ef4444", cursor: "pointer",
                        background: "transparent", color: "#ef4444", fontWeight: 700, fontSize: "0.82rem" }}
                    >
                      Block
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
