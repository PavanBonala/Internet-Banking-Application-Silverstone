/**
 * Payees.jsx  —  Silverstone Beneficiary & Payee Management
 *
 * Two tabs:
 *   1. "My Payees"   — lists all saved beneficiaries with bank logo
 *   2. "Add Payee"   — multi-step: choose bank → enter details → confirm
 *
 * After adding a payee: 30-minute activation timer shown before transfers allowed.
 *
 * Backend endpoints:
 *   GET  /api/beneficiaries/customer/{customerId}
 *   POST /api/beneficiaries/customer/{customerId}   (BeneficiaryRequestDTO)
 *   DELETE /api/beneficiaries/{beneficiaryId}
 *
 * BeneficiaryRequestDTO fields:
 *   beneficiaryName, accountNumber, accountHolderName, bankName, ifscCode, nickname
 *
 * Light / dark theme aware via CSS custom properties.
 */

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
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

/* ─── All Indian + International Banks ─── */
const BANKS = [
  // Indian Public Sector
  { code: "SBI",      name: "State Bank of India",        logo: "https://logo.clearbit.com/sbi.co.in",            ifscPrefix: "SBIN", type: "Indian Public" },
  { code: "BOI",      name: "Bank of India",               logo: "https://logo.clearbit.com/bankofindia.com",       ifscPrefix: "BKID", type: "Indian Public" },
  { code: "CANARA",   name: "Canara Bank",                 logo: "https://logo.clearbit.com/canarabank.com",        ifscPrefix: "CNRB", type: "Indian Public" },
  { code: "UNIONBK",  name: "Union Bank of India",         logo: "https://logo.clearbit.com/unionbankofindia.com",  ifscPrefix: "UBIN", type: "Indian Public" },
  { code: "IDBI",     name: "IDBI Bank",                   logo: "https://logo.clearbit.com/idbi.com",              ifscPrefix: "IBKL", type: "Indian Public" },
  { code: "IOB",      name: "Indian Overseas Bank",        logo: "https://logo.clearbit.com/iob.in",                ifscPrefix: "IOBA", type: "Indian Public" },
  { code: "PNB",      name: "Punjab National Bank",        logo: "https://logo.clearbit.com/pnbindia.in",           ifscPrefix: "PUNB", type: "Indian Public" },
  // Indian Private Sector
  { code: "HDFC",     name: "HDFC Bank",                   logo: "https://logo.clearbit.com/hdfcbank.com",          ifscPrefix: "HDFC", type: "Indian Private" },
  { code: "ICICI",    name: "ICICI Bank",                  logo: "https://logo.clearbit.com/icicibank.com",         ifscPrefix: "ICIC", type: "Indian Private" },
  { code: "AXIS",     name: "Axis Bank",                   logo: "https://logo.clearbit.com/axisbank.com",          ifscPrefix: "UTIB", type: "Indian Private" },
  { code: "KOTAK",    name: "Kotak Mahindra Bank",         logo: "https://logo.clearbit.com/kotak.com",             ifscPrefix: "KKBK", type: "Indian Private" },
  { code: "YES",      name: "Yes Bank",                    logo: "https://logo.clearbit.com/yesbank.in",            ifscPrefix: "YESB", type: "Indian Private" },
  { code: "INDUSIND", name: "IndusInd Bank",               logo: "https://logo.clearbit.com/indusind.com",          ifscPrefix: "INDB", type: "Indian Private" },
  // Small Finance / Payments / Others
  { code: "DBS",      name: "DBS Bank India",              logo: "https://logo.clearbit.com/dbs.com",               ifscPrefix: "DBSS", type: "Indian Private" },
  // International
  { code: "CITI",     name: "Citi Bank",                   logo: "https://logo.clearbit.com/citibank.com",          ifscPrefix: "CITI", type: "International" },
  { code: "HSBC",     name: "HSBC Bank",                   logo: "https://logo.clearbit.com/hsbc.com",              ifscPrefix: "HSBC", type: "International" },
  { code: "CHASE",    name: "JPMorgan Chase",              logo: "https://logo.clearbit.com/jpmorganchase.com",     ifscPrefix: "CHAS", type: "International" },
  { code: "BOA",      name: "Bank of America",             logo: "https://logo.clearbit.com/bankofamerica.com",     ifscPrefix: "BOFA", type: "International" },
  { code: "AMEX",     name: "American Express",            logo: "https://logo.clearbit.com/americanexpress.com",   ifscPrefix: "AMEX", type: "International" },
  { code: "OTHER",    name: "Other Bank",                  logo: null,                                               ifscPrefix: "",     type: "Other" },
];

const BANK_TYPES = ["All", "Indian Public", "Indian Private", "International", "Other"];

/* 30-minute cooldown in milliseconds */
const COOLDOWN_MS = 30 * 60 * 1000;

const CSS = `
[data-pub-theme="dark"] .py-shell  { --py-bg:#0a0e17; --py-card:#111827; --py-border:rgba(255,255,255,0.08); --py-label:#94a3b8; --py-input-bg:#0d1220; --py-input-border:rgba(255,255,255,0.12); --py-text:#e2e8f0; --py-sub:#64748b; --py-accent:#60a5fa; --py-accent2:#a78bfa; --py-hover:rgba(255,255,255,0.04); --py-hero:#000; --py-success-bg:rgba(22,163,74,0.08); --py-success-border:rgba(22,163,74,0.25); --py-success-text:#4ade80; }
[data-pub-theme="light"] .py-shell, .py-shell { --py-bg:#f5f7fa; --py-card:#fff; --py-border:#e2e6ea; --py-label:#64748b; --py-input-bg:#fafbfc; --py-input-border:#d4d8de; --py-text:#111; --py-sub:#888; --py-accent:#1d4ed8; --py-accent2:#7c3aed; --py-hover:#f8f9fb; --py-hero:#000; --py-success-bg:#f0fdf4; --py-success-border:#86efac; --py-success-text:#166534; }

.py-shell { background:var(--py-bg); min-height:100vh; display:flex; flex-direction:column; font-family:"Manrope","Inter",sans-serif; font-size:14px; color:var(--py-text); }

/* Hero */
.py-hero { background:var(--py-hero); padding:40px 48px; border-bottom:1px solid rgba(255,255,255,0.07); }
.py-hero-eye { font-size:9px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:rgba(255,255,255,0.38); margin-bottom:10px; font-family:"Plus Jakarta Sans","Manrope",sans-serif; }
.py-hero-title { font-size:32px; font-weight:900; color:#fff; margin:0 0 8px; letter-spacing:-0.02em; font-family:"Plus Jakarta Sans","Manrope",sans-serif; }
.py-hero-sub { font-size:13px; color:rgba(255,255,255,0.45); line-height:1.65; margin:0; max-width:520px; }

/* Tabs */
.py-tabs { display:flex; border-bottom:1px solid var(--py-border); background:var(--py-card); }
.py-tab { padding:16px 28px; font-size:11px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:var(--py-label); border:none; background:transparent; cursor:pointer; border-bottom:2px solid transparent; transition:all 0.15s; font-family:"Plus Jakarta Sans","Manrope",sans-serif; }
.py-tab.active { color:var(--py-text); border-bottom-color:var(--py-text); }
.py-tab:hover:not(.active) { color:var(--py-text); }

/* Content area */
.py-content { flex:1; padding:40px 48px; }
@media(max-width:768px){ .py-content{padding:24px 18px;} .py-hero{padding:28px 18px;} }

/* ── My Payees List ── */
.py-bene-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:16px; }
.py-bene-card {
  background:var(--py-card); border:1px solid var(--py-border); padding:20px;
  display:flex; align-items:flex-start; gap:14px;
  transition:box-shadow 0.15s;
}
.py-bene-card:hover { box-shadow:0 4px 18px rgba(0,0,0,0.08); }
.py-bene-logo {
  width:44px; height:44px; border:1px solid var(--py-border); background:var(--py-input-bg);
  border-radius:6px; display:flex; align-items:center; justify-content:center; flex-shrink:0; overflow:hidden;
}
.py-bene-logo img { width:100%; height:100%; object-fit:contain; }
.py-bene-logo-fallback { font-size:18px; font-weight:900; color:var(--py-label); }
.py-bene-name { font-size:14px; font-weight:700; color:var(--py-text); margin-bottom:3px; }
.py-bene-bank { font-size:11px; color:var(--py-sub); margin-bottom:5px; }
.py-bene-acc { font-family:monospace; font-size:13px; color:var(--py-accent); font-weight:600; }
.py-bene-ifsc { font-size:11px; color:var(--py-label); margin-top:2px; }
.py-bene-badge {
  font-size:9px; font-weight:800; letter-spacing:0.1em; padding:3px 8px; text-transform:uppercase;
  display:inline-block; margin-top:6px;
}
.py-bene-badge.active-badge { background:#dcfce7; color:#166534; border:1px solid #86efac; }
.py-bene-badge.cool-badge   { background:#fef3c7; color:#92400e; border:1px solid #fcd34d; }
.py-bene-actions { display:flex; gap:8px; margin-top:10px; flex-wrap:wrap; }
.py-bene-btn {
  padding:6px 14px; font-size:10px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase;
  cursor:pointer; transition:all 0.15s; border:1px solid var(--py-border); background:transparent; color:var(--py-text);
}
.py-bene-btn:hover { background:var(--py-text); color:var(--py-bg); border-color:var(--py-text); }
.py-bene-btn.danger { border-color:rgba(220,38,38,0.35); color:#dc2626; }
.py-bene-btn.danger:hover { background:#dc2626; color:#fff; }
[data-pub-theme="dark"] .py-bene-badge.active-badge{ background:rgba(22,163,74,0.1); color:#4ade80; border-color:rgba(22,163,74,0.25); }
[data-pub-theme="dark"] .py-bene-badge.cool-badge{ background:rgba(245,158,11,0.08); color:rgba(245,158,11,0.85); border-color:rgba(245,158,11,0.25); }

/* ── Add Payee ── */
.py-add-wrap { }

/* Bank picker */
.py-bank-filter { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:20px; }
.py-bank-filter-btn {
  padding:6px 14px; font-size:10px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase;
  border:1px solid var(--py-border); background:transparent; color:var(--py-label); cursor:pointer; transition:all 0.15s;
}
.py-bank-filter-btn.active,.py-bank-filter-btn:hover { background:var(--py-text); color:var(--py-bg); border-color:var(--py-text); }

.py-bank-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:10px; margin-bottom:28px; }
.py-bank-card {
  border:1.5px solid var(--py-input-border); padding:14px 12px; background:var(--py-input-bg);
  display:flex; flex-direction:column; align-items:center; gap:8px; cursor:pointer;
  transition:all 0.15s; text-align:center;
}
.py-bank-card:hover { border-color:var(--py-accent); background:var(--py-card); }
.py-bank-card.selected { border-color:var(--py-text); background:var(--py-card); }
.py-bank-card-logo {
  width:44px; height:44px; border-radius:6px; overflow:hidden; border:1px solid var(--py-border);
  background:#fff; display:flex; align-items:center; justify-content:center; flex-shrink:0;
}
.py-bank-card-logo img { width:100%; height:100%; object-fit:contain; }
.py-bank-card-name { font-size:11px; font-weight:700; color:var(--py-text); line-height:1.3; }
.py-bank-card-type { font-size:9px; color:var(--py-sub); }

/* Form fields */
.py-field { display:flex; flex-direction:column; gap:6px; margin-bottom:18px; }
.py-label { font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:var(--py-label); font-family:"Plus Jakarta Sans","Manrope",sans-serif; }
.py-input, .py-select {
  padding:12px 14px; border:1.5px solid var(--py-input-border);
  background:var(--py-input-bg); color:var(--py-text); font-size:13.5px;
  outline:none; width:100%; box-sizing:border-box; font-family:inherit;
  transition:border-color 0.15s;
}
.py-input:focus,.py-select:focus { border-color:var(--py-accent); }
.py-input::placeholder { color:var(--py-sub); }
.py-hint { font-size:10px; color:var(--py-sub); }

.py-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
@media(max-width:600px){ .py-grid2{grid-template-columns:1fr;} }

/* Banners */
.py-err { font-size:12px; color:#dc2626; background:#fff5f5; border:1px solid #fecaca; padding:10px 14px; margin-bottom:16px; }
.py-success-banner { background:var(--py-success-bg); border:1px solid var(--py-success-border); color:var(--py-success-text); padding:18px 20px; margin-bottom:20px; }
.py-success-title { font-size:14px; font-weight:800; margin-bottom:6px; }
.py-success-msg { font-size:12.5px; line-height:1.6; }
.py-warn { font-size:11.5px; color:#92400e; background:#fffbeb; border:1px solid #fcd34d; padding:12px 16px; margin-bottom:16px; line-height:1.6; }
[data-pub-theme="dark"] .py-err{ background:rgba(220,38,38,0.08); border-color:rgba(220,38,38,0.25); color:#f87171; }
[data-pub-theme="dark"] .py-warn{ background:rgba(245,158,11,0.06); border-color:rgba(245,158,11,0.22); color:rgba(245,158,11,0.85); }

/* Cooldown timer */
.py-cooldown {
  background:var(--py-input-bg); border:1.5px solid var(--py-border); padding:20px 22px;
  margin-bottom:20px; display:flex; align-items:center; gap:18px;
}
.py-cooldown-icon { font-size:28px; flex-shrink:0; }
.py-cooldown-title { font-size:13px; font-weight:700; color:var(--py-text); margin-bottom:4px; }
.py-cooldown-msg { font-size:12px; color:var(--py-sub); line-height:1.5; }
.py-cooldown-timer { font-size:22px; font-weight:900; color:var(--py-accent); font-family:monospace; margin-top:4px; }

/* Submit */
.py-submit {
  width:100%; padding:15px; background:var(--py-text); color:var(--py-bg);
  border:none; font-size:11px; font-weight:800; letter-spacing:0.18em;
  text-transform:uppercase; cursor:pointer; transition:opacity 0.15s; margin-top:4px;
}
.py-submit:hover:not(:disabled){opacity:0.82;}
.py-submit:disabled{opacity:0.35;cursor:not-allowed;}
.py-ghost {
  width:100%; padding:12px; background:transparent; border:1.5px solid var(--py-border);
  color:var(--py-sub); font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase;
  cursor:pointer; transition:all 0.15s; margin-top:8px;
}
.py-ghost:hover{border-color:var(--py-text);color:var(--py-text);}

/* Section heading */
.py-section-title { font-size:11px; font-weight:800; letter-spacing:0.18em; text-transform:uppercase; color:var(--py-label); margin:0 0 16px; }
.py-empty { text-align:center; padding:48px 24px; color:var(--py-sub); font-size:13px; }
`;

/* ─── BankLogo image component with reliable React-state error fallback ─── */
function BankLogoImg({ src, alt, fallbackText, className, style }) {
  const [err, setErr] = useState(false);
  if (!src || err) {
    return (
      <div style={{ display:"flex", width:"100%", height:"100%", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:900, color:"#666", ...style }}>
        {fallbackText}
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} style={{ width:"100%", height:"100%", objectFit:"contain" }} onError={() => setErr(true)} />;
}

function useCooldown(addedAt) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!addedAt) return;
    const tick = () => {
      const elapsed = Date.now() - addedAt;
      const rem = Math.max(0, COOLDOWN_MS - elapsed);
      setRemaining(rem);
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [addedAt]);

  return remaining;
}

/* Format ms → mm:ss */
function fmtTime(ms) {
  const totalSec = Math.ceil(ms / 1000);
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

/* ─── BeneCard component ─── */
function BeneCard({ b, onTransfer, onDelete, addedTimes }) {
  const addedAt = addedTimes[b.beneficiaryId];
  const remaining = useCooldown(addedAt);
  const bank = BANKS.find(bk => bk.name === b.bankName) || null;
  const isCooling = remaining > 0;

  return (
    <div className="py-bene-card">
      <div className="py-bene-logo">
        <BankLogoImg
          src={bank?.logo || null}
          alt={b.bankName}
          fallbackText={b.bankName ? b.bankName.slice(0, 2).toUpperCase() : "?"}
        />
      </div>
      <div style={{flex:1}}>
        <div className="py-bene-name">{b.beneficiaryName}</div>
        {b.nickname && <div style={{fontSize:11,color:"var(--py-sub)",marginBottom:2}}>"{b.nickname}"</div>}
        <div className="py-bene-bank">{b.bankName}</div>
        <div className="py-bene-acc">****{String(b.accountNumber).slice(-4)}</div>
        {b.ifscCode && <div className="py-bene-ifsc">IFSC: {b.ifscCode}</div>}
        {isCooling ? (
          <span className="py-bene-badge cool-badge">Activating in {fmtTime(remaining)}</span>
        ) : (
          <span className="py-bene-badge active-badge">Active</span>
        )}
        <div className="py-bene-actions">
          <button
            className="py-bene-btn"
            onClick={() => onTransfer(b)}
            disabled={isCooling}
            title={isCooling ? "Wait for activation" : "Transfer to this payee"}
          >
            {isCooling ? "Awaiting activation" : "Transfer →"}
          </button>
          <button className="py-bene-btn danger" onClick={() => onDelete(b.beneficiaryId)}>Remove</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
export default function Payees({ customerId }) {
  const navigate = useNavigate();
  const session  = getSession();

  if (!session?.userId) { navigate("/login"); return null; }

  const logout = () => { clearSession(); navigate("/login"); };

  const [tab, setTab]               = useState("list");
  const [beneficiaries, setBenes]   = useState([]);
  const [loadingBenes, setLoading]  = useState(true);
  const [payeeSearch, setPayeeSearch] = useState("");  // search filter for my payees
  /* addedTimes stores { [beneficiaryId]: timestampMs } so the cooldown tracks per add */
  const [addedTimes, setAddedTimes] = useState({});

  // Bank picker state
  const [bankFilter, setBankFilter] = useState("All");
  const [selectedBank, setSelectedBank] = useState(null);

  // Form state
  const [form, setForm] = useState({
    beneficiaryName: "",
    accountHolderName: "",
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    nickname: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState("");
  const [addedBene, setAddedBene]   = useState(null);   // just-added beneficiary for success screen

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const onChange = e => set(e.target.name, e.target.value);

  const filteredBanks = bankFilter === "All"
    ? BANKS
    : BANKS.filter(b => b.type === bankFilter);

  const loadBenes = async () => {
    if (!customerId) return;
    try {
      const data = await api(`/api/beneficiaries/customer/${customerId}`);
      setBenes(Array.isArray(data) ? data : []);
    } catch (_) { setBenes([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadBenes(); }, [customerId]);

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this payee? This cannot be undone.")) return;
    try {
      await api(`/api/beneficiaries/${id}`, "DELETE");
      setBenes(prev => prev.filter(b => b.beneficiaryId !== id));
    } catch (e) { alert(e.message); }
  };

  const handleTransferTo = (b) => {
    navigate(`/transfer?bene=${b.beneficiaryId}`);
  };

  const handleAddSubmit = async () => {
    setError("");
    if (!selectedBank) return setError("Please select a bank.");
    if (!form.beneficiaryName.trim()) return setError("Beneficiary name is required.");
    if (!form.accountHolderName.trim()) return setError("Account holder name is required.");
    if (!form.accountNumber.trim()) return setError("Account number is required.");
    if (form.accountNumber !== form.confirmAccountNumber) return setError("Account numbers do not match. Please re-enter.");
    if (!form.ifscCode.trim() && selectedBank.code !== "OTHER") return setError("IFSC code is required.");

    setSubmitting(true);
    try {
      const data = await api(`/api/beneficiaries/customer/${customerId}`, "POST", {
        beneficiaryName:    form.beneficiaryName.trim(),
        accountNumber:      form.accountNumber.trim(),
        accountHolderName:  form.accountHolderName.trim(),
        bankName:           selectedBank.name,
        ifscCode:           form.ifscCode.trim() || null,
        nickname:           form.nickname.trim() || null,
      });
      // Record timestamp for 30-min cooldown
      const newId = data.beneficiaryId;
      setAddedTimes(prev => ({ ...prev, [newId]: Date.now() }));
      setAddedBene(data);
      await loadBenes();
      // Reset form
      setForm({ beneficiaryName:"", accountHolderName:"", accountNumber:"", confirmAccountNumber:"", ifscCode:"", nickname:"" });
      setSelectedBank(null);
    } catch (e) { setError(e.message || "Failed to add payee."); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="py-shell">
      <style>{CSS}</style>
      <Navbar activeTab="payees" onLogout={logout} />

      {/* Hero */}
      <div className="py-hero">
        <div className="py-hero-eye">◉ Payees & Beneficiaries</div>
        <h1 className="py-hero-title">Manage Payees</h1>
        <p className="py-hero-sub">Add and manage your saved beneficiaries for quick transfers. New payees have a 30-minute security activation period before transfers are allowed.</p>
      </div>

      {/* Tabs */}
      <div className="py-tabs">
        <button className={`py-tab${tab === "list" ? " active" : ""}`} onClick={() => { setTab("list"); setAddedBene(null); }}>
          My Payees ({beneficiaries.length})
        </button>
        <button className={`py-tab${tab === "add" ? " active" : ""}`} onClick={() => setTab("add")}>
          + Add New Payee
        </button>
        <button className={`py-tab`} onClick={() => navigate("/transfer")}>
          Make a Transfer →
        </button>
      </div>

      <div className="py-content">
        <AnimatePresence mode="wait">

          {/* ── TAB: My Payees ── */}
          {tab === "list" && (
            <motion.div key="list" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.2}}>
              {addedBene && (
                <div className="py-success-banner">
                  <div className="py-success-title">✓ Payee Added Successfully</div>
                  <div className="py-success-msg">
                    <strong>{addedBene.beneficiaryName}</strong> ({addedBene.bankName} · ****{String(addedBene.accountNumber).slice(-4)}) has been added to your payees.<br />
                    <strong>Please wait 30 minutes</strong> before making your first transfer to this payee. This is a security measure to protect your account.
                  </div>
                </div>
              )}

              {loadingBenes ? (
                <div className="py-empty">Loading payees…</div>
              ) : beneficiaries.length === 0 ? (
                <div className="py-empty">
                  <div style={{marginBottom:12,color:"var(--py-label)",lineHeight:1}}>
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                      <circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                    </svg>
                  </div>
                  <div style={{fontWeight:700,marginBottom:8}}>No saved payees</div>
                  <div>Add a payee to make quick repeat transfers.</div>
                  <button
                    style={{marginTop:18,padding:"10px 24px",background:"var(--py-text)",color:"var(--py-bg)",border:"none",fontSize:11,fontWeight:800,letterSpacing:"0.14em",textTransform:"uppercase",cursor:"pointer"}}
                    onClick={() => setTab("add")}
                  >+ Add First Payee</button>
                </div>
              ) : (
                <>
                  {/* Search bar */}
                  <div style={{ marginBottom: 16 }}>
                    <input
                      type="search"
                      placeholder="Search payees by name, bank, or account…"
                      value={payeeSearch}
                      onChange={e => setPayeeSearch(e.target.value)}
                      style={{ width: "100%", padding: "10px 14px", border: "1.5px solid var(--py-border)", fontSize: 13, background: "var(--py-card)", color: "var(--py-text)", outline: "none", boxSizing: "border-box" }}
                    />
                  </div>
                <div className="py-bene-grid">
                  {beneficiaries
                    .filter(b => {
                      if (!payeeSearch.trim()) return true;
                      const q = payeeSearch.toLowerCase();
                      return (
                        (b.beneficiaryName || "").toLowerCase().includes(q) ||
                        (b.nickname || "").toLowerCase().includes(q) ||
                        (b.bankName || "").toLowerCase().includes(q) ||
                        String(b.accountNumber || "").includes(q)
                      );
                    })
                    .map(b => (
                    <BeneCard
                      key={b.beneficiaryId}
                      b={b}
                      onTransfer={handleTransferTo}
                      onDelete={handleDelete}
                      addedTimes={addedTimes}
                    />
                  ))}
                </div>
                </>
              )}
            </motion.div>
          )}

          {/* ── TAB: Add Payee ── */}
          {tab === "add" && (
            <motion.div key="add" className="py-add-wrap" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.2}}>

              <div className="py-warn">
                <strong>Security Notice:</strong> New payees have a mandatory <strong>30-minute activation period</strong> before you can transfer money. This protects you from unauthorised additions. Choose your bank and enter details carefully.
              </div>

              {/* ── STEP 1: Choose Bank ── */}
              <div className="py-section-title">Step 1 — Select Bank</div>

              <div className="py-bank-filter">
                {BANK_TYPES.map(t => (
                  <button
                    key={t}
                    className={`py-bank-filter-btn${bankFilter === t ? " active" : ""}`}
                    onClick={() => { setBankFilter(t); setSelectedBank(null); }}
                  >{t}</button>
                ))}
              </div>

              <div className="py-bank-grid">
                {filteredBanks.map(bank => (
                  <div
                    key={bank.code}
                    className={`py-bank-card${selectedBank?.code === bank.code ? " selected" : ""}`}
                    onClick={() => setSelectedBank(bank)}
                    role="radio"
                    aria-checked={selectedBank?.code === bank.code}
                    tabIndex={0}
                    onKeyDown={e => e.key === " " && setSelectedBank(bank)}
                  >
                    <div className="py-bank-card-logo">
                      <BankLogoImg
                        src={bank.logo}
                        alt={bank.name}
                        fallbackText={bank.name.slice(0,2)}
                      />
                    </div>
                    <div className="py-bank-card-name">{bank.name}</div>
                    <div className="py-bank-card-type">{bank.type}</div>
                  </div>
                ))}
              </div>

              {selectedBank && (
                <div style={{display:"flex",alignItems:"center",gap:12,background:"var(--py-input-bg)",border:"1px solid var(--py-border)",padding:"12px 16px",marginBottom:24}}>
                  <div className="py-bank-card-logo" style={{width:36,height:36}}>
                    {selectedBank.logo && <img src={selectedBank.logo} alt={selectedBank.name} onError={e=>{e.target.style.display="none";}} style={{width:"100%",height:"100%",objectFit:"contain"}}/>}
                  </div>
                  <div>
                    <div style={{fontWeight:700,color:"var(--py-text)",fontSize:13}}>{selectedBank.name}</div>
                    <div style={{fontSize:10,color:"var(--py-sub)"}}>IFSC Prefix: {selectedBank.ifscPrefix || "—"} · {selectedBank.type}</div>
                  </div>
                  <button style={{marginLeft:"auto",fontSize:10,color:"var(--py-sub)",background:"none",border:"none",cursor:"pointer"}} onClick={() => setSelectedBank(null)}>Change ×</button>
                </div>
              )}

              {/* ── STEP 2: Payee Details ── */}
              <div className="py-section-title">Step 2 — Payee Details</div>

              <div className="py-grid2">
                <div className="py-field">
                  <label className="py-label">Payee / Beneficiary Name <span style={{color:"#e53e3e"}}>*</span></label>
                  <input name="beneficiaryName" value={form.beneficiaryName} onChange={onChange} className="py-input" placeholder="As on bank records" />
                </div>
                <div className="py-field">
                  <label className="py-label">Account Holder Name <span style={{color:"#e53e3e"}}>*</span></label>
                  <input name="accountHolderName" value={form.accountHolderName} onChange={onChange} className="py-input" placeholder="Exact name on account" />
                </div>
                <div className="py-field">
                  <label className="py-label">Account Number <span style={{color:"#e53e3e"}}>*</span></label>
                  <input name="accountNumber" value={form.accountNumber} onChange={onChange} className="py-input" placeholder="Enter account number" autoComplete="off" />
                </div>
                <div className="py-field">
                  <label className="py-label">Re-enter Account Number <span style={{color:"#e53e3e"}}>*</span></label>
                  <input name="confirmAccountNumber" value={form.confirmAccountNumber} onChange={onChange} className="py-input" placeholder="Confirm account number" autoComplete="off" />
                  {form.accountNumber && form.confirmAccountNumber && form.accountNumber !== form.confirmAccountNumber && (
                    <span style={{fontSize:10,color:"#dc2626"}}>Account numbers do not match.</span>
                  )}
                </div>
                <div className="py-field">
                  <label className="py-label">
                    IFSC Code {selectedBank?.code === "OTHER" ? <span style={{fontWeight:400,color:"var(--py-sub)",fontSize:9,textTransform:"none",letterSpacing:0}}>(optional for international)</span> : <span style={{color:"#e53e3e"}}>*</span>}
                  </label>
                  <input name="ifscCode" value={form.ifscCode} onChange={onChange} className="py-input" placeholder={selectedBank?.ifscPrefix ? `e.g. ${selectedBank.ifscPrefix}0001234` : "e.g. HDFC0001234"} />
                  {selectedBank?.ifscPrefix && <span className="py-hint">IFSC format: {selectedBank.ifscPrefix}XXXXXXX</span>}
                </div>
                <div className="py-field">
                  <label className="py-label">Nickname <span style={{fontWeight:400,color:"var(--py-sub)",fontSize:9,textTransform:"none",letterSpacing:0}}>(optional)</span></label>
                  <input name="nickname" value={form.nickname} onChange={onChange} className="py-input" placeholder="e.g. Dad, Rent Account" />
                </div>
              </div>

              {error && <div className="py-err">{error}</div>}

              <button className="py-submit" onClick={handleAddSubmit} disabled={submitting || !selectedBank}>
                {submitting ? "Adding Payee…" : "Add Payee →"}
              </button>
              <button className="py-ghost" onClick={() => setTab("list")}>← Back to My Payees</button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      <Footer />
    </div>
  );
}
