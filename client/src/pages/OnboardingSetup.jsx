/**
 * OnboardingSetup.jsx  —  Post-first-login banking onboarding wizard
 *
 * Steps:
 *   1  KYC Status     — Shows all registered profile details (full KYC data), KYC pending notice
 *   2  Open Account   — Choose account type + initial deposit → POST /api/accounts (PENDING)
 *   3  All Set        — Confirmation, account number, next steps
 *
 * Theme: light (#f5f5f5 background) with black headers/accents — mirrors the new Register.jsx design.
 * Linked to the existing backend account creation module (/api/accounts).
 * Redirects to /premier if user already has accounts.
 */

import { useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getSession, clearSession } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function api(path, method = "GET", body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) throw new Error(typeof data === "string" ? data : data?.message || `Error ${res.status}`);
  return data;
}

const CSS = `
.ob-shell {
  min-height: 100vh;
  background: #f5f5f5;
  font-family: "Inter","Helvetica Neue",Arial,sans-serif;
  font-size: 14px;
  color: #111;
  display: flex;
  flex-direction: column;
}
/* ── TOP NAV — matches main workspace navbar style ── */
.ob-topbar {
  height: 56px;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.ob-brand { display:flex; align-items:center; gap:10px; text-decoration:none; color:inherit; }
.ob-brand-mark { color:#fff; font-size:20px; line-height:1; }
.ob-brand-name { font-size:15px; font-weight:900; letter-spacing:0.04em; color:#fff; }
.ob-brand-sep { width:1px; height:20px; background:rgba(255,255,255,0.18); }
.ob-brand-sub { font-size:10px; letter-spacing:0.12em; color:rgba(255,255,255,0.38); text-transform:uppercase; font-weight:700; }
.ob-signout { background:transparent; border:1px solid rgba(255,255,255,0.2); color:rgba(255,255,255,0.6); font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; padding:7px 16px; cursor:pointer; transition:all 0.15s; }
.ob-signout:hover { border-color:rgba(255,255,255,0.45); color:#fff; }
.ob-progress-rail {
  background:#000;
  padding:12px 32px;
  display:flex;
  align-items:center;
  gap:0;
  overflow-x:auto;
  scrollbar-width:none;
  border-bottom:1px solid rgba(255,255,255,0.08);
}
.ob-progress-rail::-webkit-scrollbar{display:none;}
.ob-step-pill {
  display:flex; align-items:center; gap:8px;
  font-size:9px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase;
  color:rgba(255,255,255,0.28); white-space:nowrap; padding-right:16px; flex-shrink:0;
}
.ob-step-pill.active{color:#fff;}
.ob-step-pill.done{color:#4ade80;}
.ob-step-num {
  width:24px; height:24px; border-radius:50%;
  border:1.5px solid rgba(255,255,255,0.15);
  display:flex; align-items:center; justify-content:center;
  font-size:10px; font-weight:800; flex-shrink:0;
}
.ob-step-pill.active .ob-step-num{border-color:#fff;color:#fff;background:rgba(255,255,255,0.08);}
.ob-step-pill.done .ob-step-num{border-color:#4ade80;color:#4ade80;}
.ob-connector{flex:0 0 30px;height:1px;background:rgba(255,255,255,0.1);margin:0 4px;}
.ob-content { flex:1; display:flex; align-items:flex-start; justify-content:center; padding:48px 24px 80px; }
.ob-card {
  background:#fff;
  border:1px solid #e2e6ea;
  box-shadow:0 2px 24px rgba(0,0,0,0.07);
  width:100%; max-width:700px; overflow:hidden;
}
.ob-card-head { padding:28px 36px 22px; background:#000; border-bottom:1px solid #111; }
.ob-card-eyebrow { font-size:9px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:rgba(255,255,255,0.4); margin-bottom:6px; }
.ob-card-title { font-size:22px; font-weight:900; color:#fff; margin:0 0 6px; }
.ob-card-desc { font-size:12px; color:rgba(255,255,255,0.45); line-height:1.6; margin:0; }
.ob-card-body { padding:32px 36px; }
.ob-grid { display:grid; grid-template-columns:1fr 1fr; gap:0; border:1px solid #eee; }
.ob-kv { display:flex; flex-direction:column; padding:14px 18px; border-bottom:1px solid #f2f2f2; border-right:1px solid #f2f2f2; }
.ob-kv:nth-child(even){border-right:none;}
.ob-kv:nth-last-child(-n+2){border-bottom:none;}
.ob-kv-full { grid-column:1/-1; border-right:none; }
.ob-kv-label { font-size:9px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#aaa; margin-bottom:4px; }
.ob-kv-val { font-size:14px; font-weight:600; color:#111; }
.ob-kv-val.mono { font-family:monospace; font-size:19px; color:#1d4ed8; font-weight:800; }
.ob-kv-val.muted { color:#999; font-style:italic; font-size:12px; font-weight:400; }
.ob-badge {
  display:inline-block; padding:3px 9px;
  font-size:9px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase;
  border-radius:0;
}
.ob-badge-pending { background:#fef3c7; color:#92400e; border:1px solid #fcd34d; }
.ob-badge-done    { background:#dcfce7; color:#166534; border:1px solid #86efac; }
.ob-info-banner { font-size:11.5px; background:#ebf8ff; border:1px solid #bee3f8; color:#2c5282; padding:12px 16px; line-height:1.6; margin-bottom:20px; }
.ob-warn-banner { font-size:11.5px; background:#fffff0; border:1px solid #faf089; color:#744210; padding:12px 16px; line-height:1.6; margin-bottom:24px; }
.ob-type-card {
  padding:18px 20px; border:1.5px solid #e2e6ea; cursor:pointer;
  display:flex; align-items:flex-start; gap:14px; margin-bottom:10px;
  transition:border-color 0.15s, background 0.15s;
  background:#fafbfc;
}
.ob-type-card:hover{background:#fff;border-color:#555;}
.ob-type-card.selected{border-color:#000;background:#fff;}
.ob-type-radio {
  width:18px; height:18px; border-radius:50%;
  border:2px solid #ccc; flex-shrink:0; margin-top:3px;
  display:flex; align-items:center; justify-content:center;
  transition:border-color 0.15s;
}
.ob-type-card.selected .ob-type-radio{border-color:#000;}
.ob-type-dot { width:8px; height:8px; border-radius:50%; background:#000; opacity:0; transition:opacity 0.15s; }
.ob-type-card.selected .ob-type-dot{opacity:1;}
.ob-type-name { font-size:13px; font-weight:700; color:#111; margin-bottom:3px; }
.ob-type-desc { font-size:11.5px; color:#777; line-height:1.5; }
.ob-field { display:flex; flex-direction:column; gap:6px; margin-bottom:18px; }
.ob-label { font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#555; }
.ob-input {
  padding:11px 14px; border:1.5px solid #d4d8de; background:#fafbfc;
  color:#111; font-size:13.5px; outline:none; border-radius:0;
  transition:border-color 0.15s; width:100%; box-sizing:border-box; font-family:inherit;
}
.ob-input:focus{border-color:#111;background:#fff;}
.ob-input::placeholder{color:#b0b6be;}
.ob-actions { display:flex; gap:12px; padding-top:24px; border-top:1px solid #f0f0f0; }
.ob-btn-primary { padding:13px 28px; background:#000; color:#fff; border:none; font-size:10px; font-weight:800; letter-spacing:0.16em; text-transform:uppercase; cursor:pointer; transition:opacity 0.15s; }
.ob-btn-primary:hover:not(:disabled){opacity:0.82;}
.ob-btn-primary:disabled{opacity:0.4;cursor:not-allowed;}
.ob-btn-ghost { padding:13px 20px; background:transparent; color:#555; border:1.5px solid #d4d8de; font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; cursor:pointer; transition:all 0.15s; }
.ob-btn-ghost:hover{border-color:#000;color:#000;}
.ob-err { font-size:11.5px; color:#c53030; background:#fff5f5; border:1px solid #fed7d7; padding:10px 14px; margin-top:14px; }
.ob-success-icon { width:64px; height:64px; border-radius:50%; border:2px solid #22c55e; background:rgba(34,197,94,0.06); display:flex; align-items:center; justify-content:center; font-size:28px; color:#22c55e; margin:0 auto 22px; }
.ob-account-block { background:#f8fafc; border:1px solid #e2e6ea; padding:20px 24px; margin-bottom:22px; }
.ob-account-row { display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #f0f0f0; font-size:13px; }
.ob-account-row:last-child{border-bottom:none;}
.ob-account-key{color:#777;font-weight:500;}
.ob-account-val{color:#111;font-weight:700;}
.ob-account-val.mono{font-family:monospace;font-size:15px;}
@media(max-width:600px){
  .ob-grid{grid-template-columns:1fr;}
  .ob-kv{border-right:none;}
  .ob-card-body,.ob-card-head{padding:22px 18px;}
  .ob-topbar,.ob-progress-rail{padding-left:16px;padding-right:16px;}
}
`;

const STEPS = [
  { num:1, label:"KYC Review" },
  { num:2, label:"Open Account" },
  { num:3, label:"All Set" },
];

const ACCT_TYPES = [
  { value:"SAVINGS",           label:"Savings Account",      desc:"Earn interest on your balance. Best for everyday saving and emergency funds." },
  { value:"CURRENT",           label:"Current Account",      desc:"Unlimited transactions. Ideal for business and high-frequency banking." },
  { value:"RECURRING_DEPOSIT", label:"Recurring Deposit",    desc:"Fixed monthly deposit with guaranteed returns. Great for goal-based saving." },
  { value:"FIXED_DEPOSIT",     label:"Fixed Deposit",        desc:"Deposit a lump sum for a fixed term at guaranteed rates." },
];

const slideAnim = {
  hidden:{opacity:0,x:22},
  show:{opacity:1,x:0,transition:{duration:0.32,ease:[0.22,1,0.36,1]}},
  exit:{opacity:0,x:-18,transition:{duration:0.2}},
};

function kv(label, value, mono = false) {
  const isEmpty = value === null || value === undefined || value === "" || value === "null" || value === "undefined";
  return { label, value: isEmpty ? null : String(value), mono };
}

export default function OnboardingSetup() {
  const navigate = useNavigate();
  const session  = getSession();

  if (!session?.userId) return <Navigate to="/login" replace />;
  if (session.role === "ADMIN") return <Navigate to="/admin" replace />;

  const userId = Number(session.userId);

  const [step,         setStep]        = useState(1);
  const [profile,      setProfile]     = useState(null);
  const [accounts,     setAccounts]    = useState([]);
  const [profileLoad,  setProfileLoad] = useState(true);
  const [profileErr,   setProfileErr]  = useState("");

  const [acctType,     setAcctType]    = useState("SAVINGS");
  const [locType,      setLocType]     = useState("URBAN");
  const [deposit,      setDeposit]     = useState("");
  const [creating,     setCreating]    = useState(false);
  const [createErr,    setCreateErr]   = useState("");
  const [newAccount,   setNewAccount]  = useState(null);

  // Pin to light theme
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.getAttribute("data-pub-theme");
    root.setAttribute("data-pub-theme", "light");
    return () => root.setAttribute("data-pub-theme", prev || "light");
  }, []);

  // Load profile & existing accounts
  useEffect(() => {
    (async () => {
      try {
        const p = await api(`/api/customers/by-user/${userId}`);
        setProfile(p);
        try {
          const accts = await api(`/api/accounts/customer/${p.customerId}`);
          setAccounts(Array.isArray(accts) ? accts : []);
        } catch (_) { setAccounts([]); }
      } catch (e) {
        setProfileErr(e.message);
      } finally {
        setProfileLoad(false);
      }
    })();
  }, [userId]);

  const openAccount = async () => {
    setCreateErr(""); setCreating(true);
    try {
      const amt = deposit ? Number(deposit) : 0;
      if (amt < 0) throw new Error("Deposit cannot be negative.");
      const data = await api("/api/accounts", "POST", {
        customerId:     profile.customerId,
        accountType:    acctType,
        locationType:   locType,
        initialDeposit: amt,
      });
      setNewAccount(data);
      setStep(3);
    } catch (e) { setCreateErr(e.message); }
    finally { setCreating(false); }
  };

  const logout = () => { clearSession(); navigate("/login"); };

  // Build profile fields for display
  const profileSections = profile ? [
    {
      title: "Identity",
      cols: [
        kv("User ID",        profile.userId,        true),
        kv("Customer ID",    profile.customerId,    true),
        kv("Full Name",      profile.customerName),
        kv("Email",          profile.emailId),
        kv("Mobile",         profile.phoneNo),
        kv("Gender",         profile.gender),
        kv("Date of Birth",  profile.dateOfBirth),
        kv("Age",            profile.age),
        kv("Marital Status", profile.maritalStatus),
        kv("Nationality",    profile.nationality),
      ],
    },
    {
      title: "Family",
      cols: [
        kv("Father's Name", profile.fatherName),
        kv("Mother's Name", profile.motherName),
        kv("Spouse Name",   profile.spouseName),
      ].filter(x => x.value),
    },
    {
      title: "Address",
      cols: [
        kv("Address Line 1", profile.addressLine1),
        kv("Address Line 2", profile.addressLine2),
        kv("City",           profile.city),
        kv("State",          profile.state),
        kv("PIN Code",       profile.pinCode),
        kv("Country",        profile.country),
      ].filter(x => x.value),
    },
    {
      title: "KYC Documents",
      cols: [
        kv("Primary ID Type",   profile.govtIdType),
        kv("Primary ID No.",    profile.govtIdNumber),
        kv("Secondary ID Type", profile.secondaryIdType),
        kv("Secondary ID No.",  profile.secondaryIdNumber),
      ].filter(x => x.value),
    },
    {
      title: "Financial Profile",
      cols: [
        kv("Occupation",     profile.occupation),
        kv("Annual Income",  profile.annualIncome),
        kv("Source of Funds",profile.sourceOfFunds),
      ].filter(x => x.value),
    },
  ] : [];

  return (
    <div className="ob-shell">
      <style>{CSS}</style>

      {/* Topbar — matches workspace navbar style */}
      <nav className="ob-topbar" aria-label="Onboarding navigation">
        <div className="ob-brand" aria-label="Silverstone">
          <span className="ob-brand-mark" aria-hidden="true">◉</span>
          <strong className="ob-brand-name">SILVERSTONE</strong>
          <span className="ob-brand-sep" aria-hidden="true" />
          <span className="ob-brand-sub">Account Setup</span>
        </div>
        <button type="button" className="ob-signout" onClick={logout}>Sign Out</button>
      </nav>

      {/* Progress rail */}
      <div className="ob-progress-rail" role="navigation" aria-label="Onboarding steps">
        {STEPS.map((s, i) => (
          <div key={s.num} style={{display:"flex",alignItems:"center",flexShrink:0}}>
            <div className={`ob-step-pill ${step === s.num ? "active" : step > s.num ? "done" : ""}`}>
              <div className="ob-step-num">{step > s.num ? "✓" : s.num}</div>
              {s.label}
            </div>
            {i < STEPS.length - 1 && <div className="ob-connector" aria-hidden="true" />}
          </div>
        ))}
      </div>

      <div className="ob-content">
        <AnimatePresence mode="wait">

          {/* ── STEP 1: KYC Review ── */}
          {step === 1 && (
            <motion.div key="step1" className="ob-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="ob-card-head">
                <div className="ob-card-eyebrow">◉ Step 1 of 3 — KYC Status</div>
                <h2 className="ob-card-title">Your Registered Profile</h2>
                <p className="ob-card-desc">Review all details submitted during registration. Contact support if corrections are needed before proceeding.</p>
              </div>
              <div className="ob-card-body">
                {profileLoad ? (
                  <p style={{color:"#aaa",textAlign:"center",padding:"32px 0"}}>Loading your profile…</p>
                ) : profileErr ? (
                  <div className="ob-err">Error loading profile: {profileErr}</div>
                ) : (
                  <>
                    {/* KYC status badge */}
                    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
                      <span className={`ob-badge ${profile?.kycVerified ? "ob-badge-done" : "ob-badge-pending"}`}>
                        {profile?.kycVerified ? "KYC Verified ✓" : "KYC Pending"}
                      </span>
                      {!profile?.kycVerified && (
                        <span style={{fontSize:11,color:"#888"}}>Your KYC will be reviewed by admin within 1 business day.</span>
                      )}
                    </div>

                    {accounts.length > 0 && (
                      <div className="ob-info-banner">
                        You already have <strong>{accounts.length}</strong> account{accounts.length > 1 ? "s" : ""} linked to your profile. You can proceed to Premier Hub or open an additional account below.
                      </div>
                    )}

                    {/* Profile sections */}
                    {profileSections.map(sec => sec.cols.length === 0 ? null : (
                      <div key={sec.title} style={{marginBottom:24}}>
                        <div style={{fontSize:9,fontWeight:700,letterSpacing:"0.2em",textTransform:"uppercase",color:"#aaa",paddingBottom:8,borderBottom:"1px solid #eee",marginBottom:0}}>
                          {sec.title}
                        </div>
                        <div className="ob-grid">
                          {sec.cols.map(({label, value, mono}) => (
                            <div key={label} className="ob-kv">
                              <div className="ob-kv-label">{label}</div>
                              {value
                                ? <div className={`ob-kv-val${mono?" mono":""}`}>{value}</div>
                                : <div className="ob-kv-val muted">Not provided</div>
                              }
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="ob-warn-banner">
                      If any information is incorrect, please contact Silverstone support before proceeding. Incorrect KYC information may delay account activation.
                    </div>
                  </>
                )}

                <div className="ob-actions">
                  <button className="ob-btn-primary" onClick={() => setStep(2)} disabled={profileLoad || !!profileErr}>
                    Open First Account →
                  </button>
                  <button className="ob-btn-ghost" onClick={() => navigate("/premier")}>
                    Go to Premier Hub
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── STEP 2: Open Account ── */}
          {step === 2 && (
            <motion.div key="step2" className="ob-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="ob-card-head">
                <div className="ob-card-eyebrow">◉ Step 2 of 3 — Account Opening</div>
                <h2 className="ob-card-title">Open Your First Account</h2>
                <p className="ob-card-desc">Your account request will be reviewed by the Silverstone admin team. Activation typically takes 1 business day.</p>
              </div>
              <div className="ob-card-body">
                <div className="ob-info-banner">
                  You are opening an account as <strong>{profile?.customerName}</strong> (Customer ID: <strong style={{fontFamily:"monospace"}}>{profile?.customerId}</strong>).
                </div>

                <div style={{fontSize:10,fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",color:"#555",marginBottom:12}}>Select Account Type</div>
                {ACCT_TYPES.map(t => (
                  <div
                    key={t.value}
                    className={`ob-type-card${acctType === t.value ? " selected" : ""}`}
                    onClick={() => setAcctType(t.value)}
                    role="radio"
                    aria-checked={acctType === t.value}
                    tabIndex={0}
                    onKeyDown={e => e.key === " " && setAcctType(t.value)}
                  >
                    <div className="ob-type-radio"><div className="ob-type-dot"/></div>
                    <div>
                      <div className="ob-type-name">{t.label}</div>
                      <div className="ob-type-desc">{t.desc}</div>
                    </div>
                  </div>
                ))}

                <div className="ob-field" style={{marginTop:8}}>
                  <label className="ob-label" htmlFor="ob-loctype">Branch Location Type</label>
                  <select
                    id="ob-loctype"
                    className="ob-input"
                    value={locType}
                    onChange={e => setLocType(e.target.value)}
                  >
                    <option value="RURAL">Rural</option>
                    <option value="SEMI_URBAN">Semi-Urban</option>
                    <option value="URBAN">Urban</option>
                    <option value="METRO">Metro</option>
                  </select>
                  <span style={{fontSize:10,color:"#999"}}>Select the region type of your preferred branch for account servicing.</span>
                </div>

                <div className="ob-field" style={{marginTop:8}}>
                  <label className="ob-label" htmlFor="ob-deposit">Initial Deposit (₹) — Optional</label>
                  <input
                    id="ob-deposit"
                    type="number"
                    className="ob-input"
                    value={deposit}
                    onChange={e => setDeposit(e.target.value)}
                    placeholder="e.g. 1000 — leave blank for ₹0"
                    min="0"
                  />
                  <span style={{fontSize:10,color:"#999"}}>Funds will be credited once the account is approved by admin.</span>
                </div>

                <div className="ob-warn-banner" style={{marginTop:8}}>
                  Your account will be in <strong>PENDING</strong> status until it is reviewed and approved by the admin team. You can continue using Premier Hub while you wait.
                </div>

                {createErr && <div className="ob-err">{createErr}</div>}
                <div className="ob-actions">
                  <button className="ob-btn-primary" onClick={openAccount} disabled={creating}>
                    {creating ? "Submitting…" : "Submit Account Request →"}
                  </button>
                  <button className="ob-btn-ghost" onClick={() => setStep(1)}>← Back</button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── STEP 3: All Set ── */}
          {step === 3 && newAccount && (
            <motion.div key="step3" className="ob-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="ob-card-head">
                <div className="ob-card-eyebrow">◉ Step 3 of 3 — Setup Complete</div>
                <h2 className="ob-card-title">Account Request Submitted</h2>
                <p className="ob-card-desc">Your account is under review. You will be notified once it is approved and activated.</p>
              </div>
              <div className="ob-card-body" style={{textAlign:"center"}}>
                <motion.div
                  className="ob-success-icon"
                  initial={{scale:0.4,opacity:0}} animate={{scale:1,opacity:1}}
                  transition={{type:"spring",stiffness:260,delay:0.1}}
                  aria-hidden="true"
                >✓</motion.div>

                <h3 style={{fontSize:18,fontWeight:800,color:"#111",marginBottom:6}}>Request Received!</h3>
                <p style={{fontSize:13,color:"#666",lineHeight:1.65,marginBottom:28,maxWidth:460,margin:"0 auto 28px"}}>
                  Your account application has been submitted. The admin team will review and approve it within 1 business day.
                </p>

                <div className="ob-account-block" style={{textAlign:"left"}}>
                  <div style={{fontSize:9,fontWeight:700,letterSpacing:"0.2em",textTransform:"uppercase",color:"#aaa",marginBottom:14}}>Account Details</div>
                  {[
                    ["Account Number", newAccount.accountNumber, true],
                    ["Account Type",   newAccount.accountType,   false],
                    ["Status",         newAccount.status,        false],
                    ["Customer ID",    newAccount.customerId,    false],
                  ].map(([k,v,mono]) => (
                    <div key={k} className="ob-account-row">
                      <span className="ob-account-key">{k}</span>
                      <span className={`ob-account-val${mono?" mono":""}`}>{String(v ?? "—")}</span>
                    </div>
                  ))}
                </div>

                {newAccount.status === "PENDING" && (
                  <div className="ob-warn-banner" style={{textAlign:"left"}}>
                    <strong>Status: PENDING</strong> — Your account will be activated after admin review. You will be able to deposit, withdraw, and transfer funds once the status changes to <strong>ACTIVE</strong>.
                  </div>
                )}

                <div className="ob-info-banner" style={{textAlign:"left",marginBottom:24}}>
                  You can now explore Premier Hub, check your accounts section, and complete any remaining profile steps while you wait for activation.
                </div>

                <div className="ob-actions" style={{justifyContent:"center"}}>
                  <button className="ob-btn-primary" style={{padding:"13px 36px"}} onClick={() => navigate("/premier")}>
                    Go to Premier Hub →
                  </button>
                  <button className="ob-btn-ghost" onClick={() => navigate("/accounts")}>
                    View Accounts
                  </button>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
