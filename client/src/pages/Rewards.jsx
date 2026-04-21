import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import PageHero from "../components/PageHero";
import Footer from "../components/Footer";
import { clearSession, getSession } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function request(path, method = "GET", body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : await response.text();
  if (!response.ok) {
    const message = typeof data === "string" ? data : data?.message || "Request failed";
    throw new Error(message);
  }
  return data;
}

const EMPTY_EARN_FORM = {
  points: "",
  sourceType: "CARD_SPEND",
  categoryOrTag: "",
  sourceReference: "",
  description: "",
  pending: false,
};

const EMPTY_REDEEM_FORM = {
  catalogId: "",
  quantity: 1,
  targetAccountId: "",
  stepUpVerified: false,
  notes: "",
};

export default function Rewards() {
  const navigate = useNavigate();
  const session = getSession();

  if (!session?.userId) return <Navigate to="/login" replace />;

  const userId = Number(session.userId);
  const logout = () => { clearSession(); navigate("/login"); };

  const [customerId, setCustomerId] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [balance, setBalance] = useState(null);
  const [history, setHistory] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [rules, setRules] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [earnForm, setEarnForm] = useState(EMPTY_EARN_FORM);
  const [redeemForm, setRedeemForm] = useState(EMPTY_REDEEM_FORM);

  const selectedCatalog = useMemo(
    () => catalog.find((item) => String(item.catalogId) === String(redeemForm.catalogId)) || null,
    [catalog, redeemForm.catalogId]
  );

  useEffect(() => {
    const init = async () => {
      const profile = await request(`/api/customers/by-user/${userId}`);
      setCustomerId(String(profile.customerId));
      const accts = await request(`/api/accounts/customer/${profile.customerId}`);
      setAccounts(Array.isArray(accts) ? accts : []);
    };
    init().catch(e => setMessage(e.message));
  }, []);

  const loadAll = async () => {
    const [balanceData, historyData, catalogData, rulesData, redemptionsData] = await Promise.all([
      request(`/api/rewards/${customerId}`),
      request(`/api/rewards/history/${customerId}`),
      request("/api/rewards/catalog"),
      request("/api/rewards/rules"),
      request(`/api/rewards/redemptions/${customerId}`),
    ]);
    setBalance(balanceData);
    setHistory(Array.isArray(historyData) ? historyData : []);
    setCatalog(Array.isArray(catalogData) ? catalogData : []);
    setRules(Array.isArray(rulesData) ? rulesData : []);
    setRedemptions(Array.isArray(redemptionsData) ? redemptionsData : []);
  };

  useEffect(() => { if (customerId) loadAll().catch(e => setMessage(e.message)); }, [customerId]);

  const updateEarn = (field, value) => setEarnForm(prev => ({ ...prev, [field]: value }));
  const updateRedeem = (field, value) => setRedeemForm(prev => ({ ...prev, [field]: value }));

  const award = async () => {
    try {
      setLoading(true); setMessage("");
      await request(`/api/rewards/${customerId}`, "POST", {
        points: Number(earnForm.points), sourceType: earnForm.sourceType,
        categoryOrTag: earnForm.categoryOrTag, sourceReference: earnForm.sourceReference,
        description: earnForm.description, pending: Boolean(earnForm.pending),
      });
      setMessage("Reward points added"); setEarnForm(EMPTY_EARN_FORM); await loadAll();
    } catch (e) { setMessage(e.message); } finally { setLoading(false); }
  };

  const releasePending = async () => {
    try {
      setLoading(true); setMessage("");
      await request(`/api/rewards/${customerId}/release-pending`, "POST");
      setMessage("Pending points released"); await loadAll();
    } catch (e) { setMessage(e.message); } finally { setLoading(false); }
  };

  const redeem = async () => {
    try {
      setLoading(true); setMessage("");
      await request("/api/rewards/redeem", "POST", {
        customerId: Number(customerId), catalogId: Number(redeemForm.catalogId),
        quantity: Number(redeemForm.quantity || 1),
        targetAccountId: redeemForm.targetAccountId ? Number(redeemForm.targetAccountId) : null,
        stepUpVerified: Boolean(redeemForm.stepUpVerified), notes: redeemForm.notes,
      });
      setMessage("Redemption completed"); setRedeemForm(EMPTY_REDEEM_FORM); await loadAll();
    } catch (e) { setMessage(e.message); } finally { setLoading(false); }
  };

  return (
    <div className="home-shell">
      <Navbar activeTab="rewards" onLogout={logout} />

      <PageHero
        eyebrow="Loyalty & Benefits"
        title="Rewards, Points & Cashback"
        subtitle="Earn on every transaction, redeem across 1000+ partners, and track your loyalty portfolio."
        accentColor="#ec4899"
        stats={[
          { val: balance?.availablePoints ?? 0, label: "Available points" },
          { val: balance?.pendingPoints ?? 0, label: "Pending points" },
          { val: balance?.lifetimeEarnedPoints ?? 0, label: "Lifetime earned" },
        ]}
        actions={
          <>
            <button className="ph2-btn-solid" onClick={() => navigate("/dashboard")}>Dashboard</button>
            <button className="ph2-btn" onClick={() => navigate("/cards")}>Browse Cards</button>
          </>
        }
      />

      {/* ── CINEMATIC VIDEO BANNER ── */}
      <section style={{
        position: "relative", height: 420, overflow: "hidden",
        background: "var(--ff-surface, #0a0a0a)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <video autoPlay muted loop playsInline style={{
          position: "absolute", inset: 0, width: "100%", height: "100%",
          objectFit: "cover", opacity: 0.45,
        }}>
          <source src="https://videos.pexels.com/video-files/4065446/4065446-hd_1920_1080_25fps.mp4" type="video/mp4" />
          <source src="https://videos.pexels.com/video-files/7578545/7578545-hd_1920_1080_25fps.mp4" type="video/mp4" />
        </video>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,rgba(236,72,153,.4) 0%,rgba(0,0,0,.75) 100%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1, textAlign: "center", color: "#fff", padding: "0 40px" }}>
          <p style={{ fontSize: 12, letterSpacing: 5, textTransform: "uppercase", opacity: 0.75, marginBottom: 14 }}>Silverstone Loyalty Programme</p>
          <h2 style={{ fontSize: "clamp(28px,4vw,54px)", fontWeight: 800, marginBottom: 18, lineHeight: 1.1 }}>
            {balance ? `${(balance.availablePoints || 0).toLocaleString()} Points Available` : "Earn. Redeem. Repeat."}
          </h2>
          <p style={{ fontSize: 16, opacity: 0.82, maxWidth: 560, margin: "0 auto 24px" }}>
            {balance
              ? `Tier: ${balance.tier || "Standard"} · Total earned: ${(balance.lifetimeEarnedPoints || 0).toLocaleString()} pts · ${redemptions.length} redemptions made`
              : "Earn points on every transaction and redeem across 1,000+ partner rewards."}
          </p>
          <div style={{ display: "flex", gap: 28, justifyContent: "center", flexWrap: "wrap" }}>
            {[
              { val: (balance?.availablePoints || 0).toLocaleString(), label: "Available points" },
              { val: (balance?.pendingPoints || 0).toLocaleString(), label: "Pending" },
              { val: history.length, label: "Reward transactions" },
            ].map((stat) => (
              <div key={stat.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "clamp(22px,3vw,36px)", fontWeight: 800, lineHeight: 1 }}>{stat.val}</div>
                <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", opacity: 0.65, marginTop: 4 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TIER & POINTS DASHBOARD ── */}
      {balance && (() => {
        const TIERS = [
          { name: "SILVER",   min: 0,      max: 10000,  color: "#94a3b8", bg: "rgba(148,163,184,0.1)",  next: "Gold" },
          { name: "GOLD",     min: 10000,  max: 50000,  color: "#f59e0b", bg: "rgba(245,158,11,0.1)",   next: "Platinum" },
          { name: "PLATINUM", min: 50000,  max: 100000, color: "#60a5fa", bg: "rgba(96,165,250,0.1)",   next: "Black" },
          { name: "BLACK",    min: 100000, max: null,   color: "#e2e8f0", bg: "rgba(255,255,255,0.05)", next: null },
        ];
        const tier = TIERS.find(t => t.name === (balance.tier || "SILVER")) || TIERS[0];
        const nextTier = TIERS[TIERS.indexOf(tier) + 1];
        const lifetime = balance.lifetimeEarnedPoints || 0;
        const progress = tier.max ? Math.min(100, ((lifetime - tier.min) / (tier.max - tier.min)) * 100) : 100;
        const ptsToNext = tier.max ? Math.max(0, tier.max - lifetime) : 0;
        const cashEquiv = (pts) => `₹${(pts * 0.25).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
        return (
          <div style={{ padding: "48px 38px 0" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, border: "1.5px solid var(--rwd-card-border)", background: "var(--rwd-card-bg)" }}>
              {/* Left – tier card */}
              <div style={{ padding: "32px 32px", borderRight: "1.5px solid var(--rwd-card-border)", display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 52, height: 52, border: `2px solid ${tier.color}`, background: tier.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={tier.color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.22em", textTransform: "uppercase", color: tier.color }}>{tier.name} TIER</div>
                    <div style={{ fontSize: 26, fontWeight: 300, color: "var(--rwd-text-primary)", letterSpacing: "-0.02em" }}>
                      {(balance.availablePoints || 0).toLocaleString()} <span style={{ fontSize: 13, opacity: 0.5, fontWeight: 400 }}>pts</span>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--rwd-text-muted)" }}>{cashEquiv(balance.availablePoints || 0)} cash equivalent</div>
                  </div>
                </div>

                {nextTier && (
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--rwd-text-muted)", marginBottom: 8 }}>
                      <span>{tier.name}</span>
                      <span style={{ color: nextTier.color }}>{tier.next} at {tier.max?.toLocaleString()} pts</span>
                    </div>
                    <div style={{ height: 6, background: "var(--rwd-track-bg)", borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${progress}%`, background: `linear-gradient(90deg,${tier.color},${nextTier.color})`, borderRadius: 99, transition: "width 0.6s ease" }} />
                    </div>
                    <div style={{ marginTop: 8, fontSize: 11, color: "var(--rwd-text-muted)" }}>
                      {ptsToNext > 0 ? `${ptsToNext.toLocaleString()} pts to ${tier.next}` : `${tier.next} tier unlocked!`}
                    </div>
                  </div>
                )}
              </div>

              {/* Right – stats grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: "none" }}>
                {[
                  { label: "Available", val: (balance.availablePoints || 0).toLocaleString(), sub: cashEquiv(balance.availablePoints || 0), accent: "#f59e0b" },
                  { label: "Pending",   val: (balance.pendingPoints || 0).toLocaleString(),   sub: "Awaiting clearance", accent: "#94a3b8" },
                  { label: "Lifetime",  val: (balance.lifetimeEarnedPoints || 0).toLocaleString(), sub: "Total ever earned", accent: "#60a5fa" },
                  { label: "Redemptions", val: redemptions.length, sub: "Rewards claimed", accent: "#4ade80" },
                ].map((s, i) => (
                  <div key={s.label} style={{
                    padding: "24px 24px", borderRight: i % 2 === 0 ? "1.5px solid var(--rwd-stat-cell-border)" : "none",
                    borderBottom: i < 2 ? "1.5px solid var(--rwd-stat-cell-border)" : "none", display: "flex", flexDirection: "column", gap: 4,
                  }}>
                    <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--rwd-text-muted)" }}>{s.label}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: s.accent, letterSpacing: "-0.02em" }}>{s.val}</div>
                    <div style={{ fontSize: 11, color: "var(--rwd-text-muted)" }}>{s.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      <div className="section-intro" style={{ padding: "60px 38px 0" }}>
        <p className="kicker">Earn & Redeem</p>
        <h2>Manage your rewards portfolio</h2>
        <p>Earn points from spending, redeem from the catalog, and track all activity.</p>
      </div>

      <div className="editorial-stack">
        <section className="editorial-section">
          <div className="editorial-copy">
            <p className="kicker">Points Ledger</p>
            <h2>Earn Points</h2>
            <div className="ff-form">
              <div className="ff-row">
                <div className="ff-field">
                  <label className="ff-label">Points to Award <span className="ff-required">*</span></label>
                  <input
                    className="ff-input"
                    type="number"
                    min="1"
                    value={earnForm.points}
                    onChange={e => updateEarn("points", e.target.value)}
                    placeholder="e.g. 100"
                  />
                </div>
                <div className="ff-field">
                  <label className="ff-label">Source Type <span className="ff-required">*</span></label>
                  <select className="ff-select" value={earnForm.sourceType} onChange={e => updateEarn("sourceType", e.target.value)}>
                    <option value="CARD_SPEND">Card Spend</option>
                    <option value="PAYMENT">Bill Payment</option>
                    <option value="TRAVEL">Travel Booking</option>
                    <option value="INSURANCE">Insurance Purchase</option>
                    <option value="BILLPAY">Bill Pay</option>
                    <option value="MANUAL">Manual Award</option>
                    <option value="ADJUSTMENT">Adjustment</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
              <div className="ff-field">
                <label className="ff-label">Category / Tag <span className="ff-optional">(optional)</span></label>
                <input
                  className="ff-input"
                  value={earnForm.categoryOrTag}
                  onChange={e => updateEarn("categoryOrTag", e.target.value)}
                  placeholder="e.g. DINING, TRAVEL, FUEL"
                />
              </div>
              <div className="ff-field">
                <label className="ff-label">Description <span className="ff-optional">(optional)</span></label>
                <input
                  className="ff-input"
                  value={earnForm.description}
                  onChange={e => updateEarn("description", e.target.value)}
                  placeholder="Describe the earning event"
                />
              </div>
              <div className="ff-check-field">
                <input type="checkbox" id="earn-pending" checked={earnForm.pending} onChange={e => updateEarn("pending", e.target.checked)} />
                <label className="ff-check-label" htmlFor="earn-pending">
                  <strong>Mark as Pending</strong> — points held pending review before becoming available.
                </label>
              </div>
              <div className="ff-submit-row">
                <button className="ff-submit" onClick={award} disabled={loading || !earnForm.points}>
                  {loading ? "Adding…" : "Add Points →"}
                </button>
                <button style={{ padding: "13px 24px", background: "transparent", border: "1.5px solid var(--ff-border)", color: "var(--ff-label)", fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", cursor: "pointer", fontFamily: '"Plus Jakarta Sans","Manrope",sans-serif' }} onClick={releasePending} disabled={loading}>
                  Release Pending
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="editorial-section alt dark" style={{ gridTemplateColumns: "1fr" }}>
          <div className="editorial-copy">
            <p className="kicker">Catalog</p>
            <h2>Redeem Rewards</h2>
            <div className="ff-form">
              <div className="ff-field">
                <label className="ff-label">Reward Catalog Item <span className="ff-required">*</span></label>
                <select className="ff-select" value={redeemForm.catalogId} onChange={e => updateRedeem("catalogId", e.target.value)}>
                  <option value="">— Choose a reward to redeem —</option>
                  {catalog.map(item => (
                    <option key={item.catalogId} value={item.catalogId}>
                      {item.title} — {item.pointsCost} pts → ₹{item.cashValue}
                    </option>
                  ))}
                </select>
                {selectedCatalog && (
                  <div className="ff-product-preview">
                    <div className="ff-product-preview-name">{selectedCatalog.title}</div>
                    <div className="ff-product-preview-meta">
                      {selectedCatalog.description}<br />
                      <strong>Cost:</strong> {selectedCatalog.pointsCost} points &nbsp;·&nbsp;
                      <strong>Value:</strong> ₹{selectedCatalog.cashValue} &nbsp;·&nbsp;
                      <strong>Type:</strong> {selectedCatalog.redemptionType}
                    </div>
                  </div>
                )}
              </div>

              <div className="ff-field">
                <label className="ff-label">Target Account <span className="ff-optional">(for cashback redemptions)</span></label>
                <select className="ff-select" value={redeemForm.targetAccountId} onChange={e => updateRedeem("targetAccountId", e.target.value)}>
                  <option value="">— Select account to credit —</option>
                  {accounts.map(a => (
                    <option key={a.accountId} value={a.accountId}>
                      {a.accountType} · {a.accountNumber}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ff-field">
                <label className="ff-label">Notes <span className="ff-optional">(optional)</span></label>
                <input
                  className="ff-input"
                  value={redeemForm.notes}
                  onChange={e => updateRedeem("notes", e.target.value)}
                  placeholder="Optional notes for this redemption"
                />
              </div>

              {balance && redeemForm.catalogId && selectedCatalog && (
                <div className="ff-product-preview" style={{ borderLeft: "3px solid var(--ff-accent)" }}>
                  <div className="ff-product-preview-name">Redemption Preview</div>
                  <div className="ff-product-preview-meta">
                    <strong>Available Points:</strong> {balance.availablePoints?.toLocaleString()} &nbsp;·&nbsp;
                    <strong>Cost:</strong> {selectedCatalog.pointsCost} pts &nbsp;·&nbsp;
                    <strong>Remaining After:</strong> {Math.max(0, (balance.availablePoints || 0) - selectedCatalog.pointsCost).toLocaleString()} pts
                  </div>
                </div>
              )}

              <div className="ff-submit-row">
                <button className="ff-submit" onClick={redeem} disabled={loading || !redeemForm.catalogId}>
                  {loading ? "Redeeming…" : "Redeem Now →"}
                </button>
              </div>
              {message && (
                <div className={`ff-msg ${message.toLowerCase().includes("error") || message.toLowerCase().includes("fail") ? "error" : "success"}`}>
                  {message}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ── EARN RULES GRID ── */}
      {rules.length > 0 && (
        <>
          <div className="section-intro" style={{ padding: "60px 38px 0" }}>
            <p className="kicker">Ways to Earn</p>
            <h2>Earning multipliers &amp; rules</h2>
            <p>Every spend category has a unique multiplier. Use the right card in the right place.</p>
          </div>
          <div style={{ padding: "0 38px 0" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 0, borderTop: "1px solid rgba(255,255,255,0.08)", borderLeft: "1px solid rgba(255,255,255,0.08)" }}>
              {rules.filter(r => r.active !== false).map((rule) => (
                <div key={rule.rewardRuleId || rule.code} style={{
                  padding: "24px 20px", borderRight: "1px solid rgba(255,255,255,0.08)", borderBottom: "1px solid rgba(255,255,255,0.08)",
                  background: "var(--ff-surface,#0a0a0a)", display: "flex", flexDirection: "column", gap: 8,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)" }}>
                      {rule.sourceType || "ALL"}
                    </div>
                    <div style={{
                      fontSize: 13, fontWeight: 900, letterSpacing: "-0.02em",
                      color: rule.multiplier >= 3 ? "#f59e0b" : rule.multiplier >= 2 ? "#60a5fa" : "#4ade80",
                      background: rule.multiplier >= 3 ? "rgba(245,158,11,0.1)" : rule.multiplier >= 2 ? "rgba(96,165,250,0.1)" : "rgba(74,222,128,0.08)",
                      padding: "3px 10px", border: `1px solid ${rule.multiplier >= 3 ? "rgba(245,158,11,0.25)" : rule.multiplier >= 2 ? "rgba(96,165,250,0.25)" : "rgba(74,222,128,0.2)"}`,
                    }}>
                      {rule.multiplier}x
                    </div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#e2e8f0", lineHeight: 1.3 }}>
                    {rule.categoryOrTag || rule.code}
                  </div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.38)", lineHeight: 1.5 }}>{rule.description || "Earn bonus points on qualifying spends."}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="section-intro" style={{ padding: "60px 38px 0" }}>
        <p className="kicker">Catalog &amp; Activity</p>
        <h2>Available rewards and transaction history</h2>
      </div>

      <section className="home-pulse-grid">
        {catalog.slice(0, 3).map(item => (
          <article key={item.catalogId}>
            <p className="kicker">{item.redemptionType}</p>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <p style={{ fontWeight: 700, marginTop: 8 }}>{item.pointsCost} pts → ₹{item.cashValue}</p>
            <div className="cta-row">
              <button onClick={() => updateRedeem("catalogId", String(item.catalogId))}>Select</button>
            </div>
          </article>
        ))}
      </section>

      {history.length > 0 && (
        <div style={{ padding: "0 38px", marginBottom: 48 }}>
          <h3 style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--ff-text-muted,#bbb)", marginBottom: 16, marginTop: 48 }}>Full Rewards History</h3>
          <div className="dashboard-table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Source</th><th>Points</th><th>Type</th><th>Description</th></tr>
              </thead>
              <tbody>
                {history.map((h, i) => (
                  <tr key={i}>
                    <td>{h.postedAt ? new Date(h.postedAt).toLocaleDateString("en-IN") : "—"}</td>
                    <td>{h.sourceType || "—"}</td>
                    <td><strong style={{ color: (h.pointsChange || 0) >= 0 ? "#22c55e" : "#f87171" }}>{h.pointsChange || 0}</strong></td>
                    <td>{h.transactionType || "—"}</td>
                    <td>{h.description || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {redemptions.length > 0 && (
            <>
              <h3 style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--ff-text-muted,#bbb)", marginBottom: 16, marginTop: 40 }}>Redemption History</h3>
              <div className="dashboard-table-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Item</th><th>Points Used</th><th>Cash Value</th><th>Status</th></tr></thead>
                  <tbody>
                    {redemptions.map((r, i) => (
                      <tr key={i}>
                        <td>{r.requestedAt ? new Date(r.requestedAt).toLocaleDateString("en-IN") : "—"}</td>
                        <td><strong>{r.catalogTitle || "—"}</strong></td>
                        <td>{r.pointsSpent || "—"}</td>
                        <td>{r.cashValue ? `₹${Number(r.cashValue).toLocaleString("en-IN")}` : "—"}</td>
                        <td><span style={{ color: r.status === "COMPLETED" ? "#22c55e" : "#f59e0b", fontWeight: 600 }}>{r.status || "—"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      <h2 className="section-header">Featured For You</h2>

      {/* ── LIFESTYLE IMAGE EDITORIAL STRIP ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 0, margin: "0 38px 0", border: "1px solid rgba(255,255,255,0.08)" }}>
        {[
          {
            img: "https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&w=800",
            tag: "Card Rewards",
            title: "Get rewarded on every swipe",
            body: "Every purchase you make earns points. Dining, fuel, e-commerce — it all adds up to cashback, vouchers, and more."
          },
          {
            img: "https://images.pexels.com/photos/1051075/pexels-photo-1051075.jpeg?auto=compress&w=800",
            tag: "Travel Perks",
            title: "Fly more, pay less",
            body: "Redeem your MILES rewards for flight upgrades and hotel stays, or let Silverstone book your dream trip using your points."
          },
          {
            img: "https://images.pexels.com/photos/3943716/pexels-photo-3943716.jpeg?auto=compress&w=800",
            tag: "Cashback & Vouchers",
            title: "Turn points into real money",
            body: "Statement credits, gift cards, and partner vouchers. Spend your points exactly how you want — no restrictions."
          },
        ].map((card, i) => (
          <div key={card.tag} style={{ borderRight: i < 2 ? "1px solid rgba(255,255,255,0.08)" : "none", display: "flex", flexDirection: "column" }}>
            <div style={{ height: 200, overflow: "hidden", background: "#111", position: "relative" }}>
              <img src={card.img} alt={card.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: 0.75, filter: "grayscale(15%)" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.65) 100%)" }} />
            </div>
            <div style={{ padding: "24px 24px 28px", flex: 1, background: "rgba(0,0,0,0.35)" }}>
              <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "#ec4899", marginBottom: 8 }}>{card.tag}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", lineHeight: 1.3, marginBottom: 10 }}>{card.title}</div>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.65, margin: 0 }}>{card.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mkt-grid">
        <div className="mkt-card dark">
          <p className="mkt-tag">Loyalty Program</p>
          <h3 className="mkt-title">Double points on travel bookings</h3>
          <p className="mkt-body">Book through Silverstone Travel and earn 2x reward points on every transaction this quarter.</p>
          <div className="mkt-cta"><button onClick={() => navigate("/travel")}>Explore Travel</button></div>
        </div>
        <div className="mkt-card">
          <p className="mkt-tag">Card Rewards</p>
          <h3 className="mkt-title">5% cashback on dining</h3>
          <p className="mkt-body">Use your Silverstone card at any restaurant and receive 5% cashback automatically credited.</p>
          <div className="mkt-cta"><button onClick={() => navigate("/cards")}>View Cards</button></div>
        </div>
      </div>

      <section className="home-pulse-grid">
        <article>
          <p className="kicker">PremierHub Navigator</p>
          <h3>Earn on every payment</h3>
          <p>Bill payments and transfers made via the Payments hub automatically earn reward points.</p>
          <div className="cta-row"><button onClick={() => navigate("/payments")}>Payments Hub</button></div>
        </article>
        <article>
          <p className="kicker">PremierHub Navigator</p>
          <h3>Travel with points</h3>
          <p>Redeem Silverstone points for exclusive travel offers — flights, hotels, and concierge.</p>
          <div className="cta-row"><button onClick={() => navigate("/travel")}>Travel Hub</button></div>
        </article>
        <article>
          <p className="kicker">PremierHub Navigator</p>
          <h3>Card accelerators</h3>
          <p>Upgrade your card tier in the Cards hub to unlock 3x–5x point multipliers on every spend.</p>
          <div className="cta-row"><button onClick={() => navigate("/cards")}>Cards Hub</button></div>
        </article>
      </section>

      <section className="insight-banner">
        <div>
          <p className="kicker">System Status</p>
          <h2>{message || "Connected. Rewards module is active."}</h2>
        </div>
        <div className="cta-row">
          <button onClick={logout} className="cta-primary">Sign out</button>
          <button onClick={() => navigate("/dashboard")} className="cta-secondary">Dashboard</button>
        </div>
      </section>

      <Footer />
    </div>
  );
}