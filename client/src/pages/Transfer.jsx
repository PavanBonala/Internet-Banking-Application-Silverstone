/**
 * Transfer.jsx  —  Silverstone Account-to-Account Transfer
 *
 * Calls: POST /api/accounts/transfer
 * Fields required by backend TransferRequestDTO:
 *   userId, password, senderAccountNumber, receiverAccountNumber, amount
 *
 * Beneficiaries loaded from /api/beneficiaries/customer/{customerId} and
 * shown in a dropdown for quick selection.
 *
 * Light / dark mode aware using CSS custom properties.
 */

import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getSession, clearSession } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const BANK_LOGO_MAP = {
  "State Bank of India": "https://logo.clearbit.com/sbi.co.in",
  "Bank of India": "https://logo.clearbit.com/bankofindia.com",
  "Canara Bank": "https://logo.clearbit.com/canarabank.com",
  "Union Bank of India": "https://logo.clearbit.com/unionbankofindia.com",
  "IDBI Bank": "https://logo.clearbit.com/idbi.com",
  "Indian Overseas Bank": "https://logo.clearbit.com/iob.in",
  "Punjab National Bank": "https://logo.clearbit.com/pnbindia.in",
  "HDFC Bank": "https://logo.clearbit.com/hdfcbank.com",
  "ICICI Bank": "https://logo.clearbit.com/icicibank.com",
  "Axis Bank": "https://logo.clearbit.com/axisbank.com",
  "Kotak Mahindra Bank": "https://logo.clearbit.com/kotak.com",
  "Yes Bank": "https://logo.clearbit.com/yesbank.in",
  "IndusInd Bank": "https://logo.clearbit.com/indusind.com",
  "DBS Bank India": "https://logo.clearbit.com/dbs.com",
  "Citi Bank": "https://logo.clearbit.com/citibank.com",
  "HSBC Bank": "https://logo.clearbit.com/hsbc.com",
  "JPMorgan Chase": "https://logo.clearbit.com/jpmorganchase.com",
  "Bank of America": "https://logo.clearbit.com/bankofamerica.com",
  "American Express": "https://logo.clearbit.com/americanexpress.com",
};

function BankLogoChip({ bankName }) {
  const [err, setErr] = useState(false);
  const url = BANK_LOGO_MAP[bankName];
  if (!url || err) {
    return (
      <div style={{ width:22, height:22, borderRadius:3, background:"var(--tr-input-border)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:8, fontWeight:900, color:"var(--tr-sub)", flexShrink:0 }}>
        {bankName ? bankName.slice(0,2).toUpperCase() : "??"}
      </div>
    );
  }
  return <img className="tr-bene-img" src={url} alt={bankName} onError={() => setErr(true)} />;
}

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
/* ── Transfer page shell ── */
[data-pub-theme="dark"] .tr-shell  { --tr-bg:#0a0e17; --tr-card:#111827; --tr-border:rgba(255,255,255,0.08); --tr-label:#94a3b8; --tr-input-bg:#0d1220; --tr-input-border:rgba(255,255,255,0.12); --tr-text:#e2e8f0; --tr-sub:#64748b; --tr-accent:#60a5fa; --tr-btn-text:#000; --tr-timeline-line:rgba(255,255,255,0.1); --tr-step-inactive:rgba(255,255,255,0.15); }
[data-pub-theme="light"] .tr-shell, .tr-shell { --tr-bg:#f5f7fa; --tr-card:#fff; --tr-border:#e2e6ea; --tr-label:#64748b; --tr-input-bg:#fafbfc; --tr-input-border:#d4d8de; --tr-text:#111; --tr-sub:#888; --tr-accent:#1d4ed8; --tr-btn-text:#fff; --tr-timeline-line:#e2e6ea; --tr-step-inactive:#d4d8de; }

.tr-shell { background:var(--tr-bg); min-height:100vh; display:flex; flex-direction:column; font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif; }

.tr-hero {
  background:#000;
  padding: 40px 48px;
  border-bottom: 1px solid rgba(255,255,255,0.07);
  position: relative;
  overflow: hidden;
}
.tr-hero::before { content:''; position:absolute; inset:0; background:radial-gradient(ellipse at 70% 50%,rgba(14,165,233,0.09) 0%,transparent 60%); }
.tr-hero::after { content:''; position:absolute; top:0; left:0; right:0; height:2px; background:linear-gradient(90deg,var(--page-accent,#0ea5e9) 0%,transparent 70%); z-index:2; }
.tr-hero-eyebrow { font-size:9px; font-weight:800; letter-spacing:0.22em; text-transform:uppercase; color:rgba(255,255,255,0.45); margin-bottom:10px; font-family:"Plus Jakarta Sans","Manrope",sans-serif; display:flex; align-items:center; gap:8px; }
.tr-hero-eyebrow::before { content:''; display:inline-block; width:20px; height:1.5px; background:var(--page-accent,#0ea5e9); flex-shrink:0; }
.tr-hero-title { font-size:32px; font-weight:900; color:#fff; margin:0 0 8px; letter-spacing:-0.02em; font-family:"Plus Jakarta Sans","Manrope",sans-serif; }
.tr-hero-sub { font-size:13px; color:rgba(255,255,255,0.45); line-height:1.65; margin:0 0 24px; max-width:520px; }
.tr-hero-chips { display:flex; gap:10px; flex-wrap:wrap; }
.tr-chip {
  padding:7px 16px; border:1px solid rgba(255,255,255,0.18); color:rgba(255,255,255,0.7);
  font-size:11px; font-weight:600; background:transparent; cursor:pointer;
  transition:all 0.15s; letter-spacing:0.04em;
}
.tr-chip:hover,.tr-chip.active { background:#fff; color:#000; border-color:#fff; }

.tr-body { flex:1; display:flex; gap:0; padding:0; flex-wrap:wrap; }

/* Left panel — form */
.tr-form-panel {
  flex: 1; min-width: 340px;
  padding: 40px 48px;
  border-right: 1px solid var(--tr-border);
}
@media(max-width:900px){ .tr-form-panel { border-right:none; border-bottom:1px solid var(--tr-border); } }

/* Right panel — summary + history */
.tr-side-panel {
  width: 320px;
  padding: 32px 28px;
  flex-shrink: 0;
}
@media(max-width:900px){ .tr-side-panel { width:100%; } }

.tr-section-title {
  font-size:11px; font-weight:800; letter-spacing:0.18em; text-transform:uppercase;
  color:var(--tr-label); margin:0 0 18px; font-family:"Plus Jakarta Sans","Manrope",sans-serif;
}

/* Field */
.tr-field { display:flex; flex-direction:column; gap:6px; margin-bottom:20px; }
.tr-label { font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:var(--tr-label); font-family:"Plus Jakarta Sans","Manrope",sans-serif; }
.tr-input, .tr-select {
  padding:12px 14px; border:1.5px solid var(--tr-input-border);
  background:var(--tr-input-bg); color:var(--tr-text); font-size:13.5px;
  outline:none; width:100%; box-sizing:border-box; font-family:"Manrope","Inter",sans-serif;
  transition:border-color 0.15s;
}
.tr-input:focus,.tr-select:focus { border-color:var(--tr-accent); }
.tr-input::placeholder { color:var(--tr-step-inactive); }
.tr-hint { font-size:10px; color:var(--tr-sub); line-height:1.45; }

/* Separator */
.tr-or-divider {
  display:flex; align-items:center; gap:12px; margin:10px 0 16px;
  color:var(--tr-sub); font-size:10px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase;
}
.tr-or-divider::before,.tr-or-divider::after{ content:''; flex:1; height:1px; background:var(--tr-border); }

/* Beneficiary chip row */
.tr-bene-chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:6px; }
.tr-bene-chip {
  padding:7px 14px; border:1.5px solid var(--tr-input-border); background:var(--tr-input-bg);
  color:var(--tr-text); font-size:12px; font-weight:600; cursor:pointer; transition:all 0.15s;
  display:flex; align-items:center; gap:8px;
}
.tr-bene-chip:hover { border-color:var(--tr-accent); }
.tr-bene-chip.selected { border-color:var(--tr-accent); background:rgba(29,78,216,0.07); }
.tr-bene-chip-bank { font-size:10px; color:var(--tr-sub); }
.tr-bene-img { width:22px; height:22px; object-fit:contain; border-radius:3px; }

/* Confirm re-entry block */
.tr-confirm-block {
  background:var(--tr-input-bg); border:1px solid var(--tr-border);
  padding:16px 18px; margin-bottom:20px;
}
.tr-confirm-label { font-size:9px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:var(--tr-label); margin-bottom:10px; }

/* Amount row */
.tr-amount-row { display:flex; gap:10px; margin-bottom:4px; }
.tr-currency-badge {
  padding:12px 14px; background:var(--tr-input-bg); border:1.5px solid var(--tr-input-border);
  color:var(--tr-text); font-size:13px; font-weight:700; white-space:nowrap;
}

/* Submit button */
.tr-submit {
  width:100%; padding:15px; background:var(--tr-text); color:var(--tr-bg);
  border:none; font-size:10px; font-weight:800; letter-spacing:0.18em;
  text-transform:uppercase; cursor:pointer; transition:opacity 0.15s; margin-top:8px;
  font-family:"Plus Jakarta Sans","Manrope",sans-serif;
}
.tr-submit:hover:not(:disabled){opacity:0.82;}
.tr-submit:disabled{opacity:0.35;cursor:not-allowed;}

/* Banners */
.tr-err { font-size:12px; color:#dc2626; background:#fff5f5; border:1px solid #fecaca; padding:10px 14px; margin-bottom:16px; }
.tr-success { font-size:12px; color:#166534; background:#f0fdf4; border:1px solid #86efac; padding:10px 14px; margin-bottom:16px; }
.tr-warn { font-size:11.5px; color:#92400e; background:#fffbeb; border:1px solid #fcd34d; padding:10px 14px; margin-bottom:16px; line-height:1.6; }
[data-pub-theme="dark"] .tr-err { background:rgba(220,38,38,0.08); border-color:rgba(220,38,38,0.25); color:#f87171; }
[data-pub-theme="dark"] .tr-success { background:rgba(22,163,74,0.08); border-color:rgba(22,163,74,0.25); color:#4ade80; }
[data-pub-theme="dark"] .tr-warn { background:rgba(245,158,11,0.06); border-color:rgba(245,158,11,0.22); color:rgba(245,158,11,0.85); }

/* Summary card */
.tr-summary-card {
  background:var(--tr-card); border:1px solid var(--tr-border); padding:20px;
  margin-bottom:20px;
}
.tr-summary-row { display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px solid var(--tr-border); font-size:12.5px; }
.tr-summary-row:last-child { border-bottom:none; }
.tr-summary-key { color:var(--tr-sub); }
.tr-summary-val { color:var(--tr-text); font-weight:700; }

/* Info strip */
.tr-info-strip {
  background:var(--tr-input-bg); border:1px solid var(--tr-border); padding:14px 16px;
  margin-bottom:20px;
}
.tr-info-strip-title { font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:var(--tr-label); margin-bottom:8px; }
.tr-info-item { display:flex; gap:10px; align-items:flex-start; font-size:11.5px; color:var(--tr-sub); margin-bottom:6px; line-height:1.5; }
.tr-info-item strong { color:var(--tr-text); }
`;

export default function Transfer({ customerId, userId }) {
  const navigate = useNavigate();
  const session  = getSession();

  if (!session?.userId) { navigate("/login"); return null; }
  const uid = userId || Number(session.userId);

  const logout = () => { clearSession(); navigate("/login"); };

  const [myAccounts,   setMyAccounts]   = useState([]);
  const [beneficiaries,setBeneficiaries]= useState([]);
  const [loading,      setLoading]      = useState(true);

  // form
  const [senderAcc,    setSenderAcc]    = useState("");
  const [chosenBene,   setChosenBene]   = useState(null);    // selected beneficiary object
  const [manualAcc,    setManualAcc]    = useState("");      // manual account number
  const [confirmAcc,   setConfirmAcc]   = useState("");      // security re-entry
  const [amount,       setAmount]       = useState("");
  const [password,     setPassword]     = useState("");
  const [note,         setNote]         = useState("");

  const [submitting,   setSubmitting]   = useState(false);
  const [error,        setError]        = useState("");
  const [success,      setSuccess]      = useState("");

  const receiverAcc = chosenBene ? chosenBene.accountNumber : manualAcc;

  useEffect(() => {
    if (!customerId) return;
    Promise.all([
      api(`/api/accounts/customer/${customerId}`).catch(() => []),
      api(`/api/beneficiaries/customer/${customerId}`).catch(() => []),
    ]).then(([accts, benes]) => {
      const a = Array.isArray(accts) ? accts : [];
      setMyAccounts(a);
      if (a.length > 0) setSenderAcc(a[0].accountNumber || "");
      setBeneficiaries(Array.isArray(benes) ? benes : []);
    }).finally(() => setLoading(false));
  }, [customerId]);

  const selectedAccount = useMemo(() =>
    myAccounts.find(a => a.accountNumber === senderAcc) || null,
  [myAccounts, senderAcc]);

  const doTransfer = async () => {
    setError(""); setSuccess("");
    if (!senderAcc) return setError("Please select a sender account.");
    if (!receiverAcc) return setError("Please enter or select a receiver account.");
    if (receiverAcc !== confirmAcc) return setError("Account confirmation does not match. Please re-enter the receiver account number.");
    if (receiverAcc === senderAcc) return setError("Sender and receiver accounts cannot be the same.");
    if (!amount || Number(amount) <= 0) return setError("Please enter a valid transfer amount.");
    if (selectedAccount && Number(amount) > Number(selectedAccount.balance || 0))
      return setError(`Insufficient balance. Available: ₹${Number(selectedAccount.balance||0).toLocaleString("en-IN")}`);
    if (!password) return setError("Password is required for transaction verification.");

    // Confirmation step
    const confirmed = window.confirm(
      `Confirm Transfer\n\n` +
      `From: ${senderAcc}\n` +
      `To: ${receiverAcc}${chosenBene ? ` (${chosenBene.beneficiaryName})` : ""}\n` +
      `Amount: ₹${Number(amount).toLocaleString("en-IN")}\n\n` +
      `This action cannot be reversed instantly. Proceed?`
    );
    if (!confirmed) return;

    setSubmitting(true);
    try {
      await api("/api/accounts/transfer", "POST", {
        userId: uid,
        password,
        senderAccountNumber:   senderAcc,
        receiverAccountNumber: receiverAcc,
        amount: Number(amount),
      });
      setSuccess(`₹${Number(amount).toLocaleString("en-IN")} transferred successfully to ${receiverAcc}.`);
      setAmount(""); setPassword(""); setNote(""); setConfirmAcc(""); setManualAcc(""); setChosenBene(null);
    } catch (e) {
      setError(e.message || "Transfer failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tr-shell">
      <style>{CSS}</style>
      <Navbar activeTab="transfer" onLogout={logout} />

      {/* Hero */}
      <div className="tr-hero" style={{ "--page-accent": "#0ea5e9" }}>
        <div className="tr-hero-eyebrow">Fund Transfers</div>
        <h1 className="tr-hero-title">Transfer Money</h1>
        <p className="tr-hero-sub">Move money between your accounts or send to a saved beneficiary. All transfers are protected with password verification.</p>
        <div className="tr-hero-chips">
          <button className="tr-chip active" onClick={() => navigate("/transfer")}>Account Transfer</button>
          <button className="tr-chip" onClick={() => navigate("/payees")}>Manage Payees</button>
          <button className="tr-chip" onClick={() => navigate("/payments")}>Bill Payments</button>
        </div>
      </div>

      <div className="tr-body">
        {/* ── LEFT: Form ── */}
        <div className="tr-form-panel">

          {error   && <div className="tr-err">{error}</div>}
          {success && <div className="tr-success">{success}</div>}

          {/* From account */}
          <div className="tr-section-title">From Account</div>
          <div className="tr-field">
            <label className="tr-label">Select Your Account <span style={{color:"#e53e3e"}}>*</span></label>
            {loading ? (
              <div style={{color:"var(--tr-sub)",fontSize:13}}>Loading accounts…</div>
            ) : (
              <select className="tr-select" value={senderAcc} onChange={e => setSenderAcc(e.target.value)}>
                <option value="">— Select account —</option>
                {myAccounts.map(a => (
                  <option key={a.accountId} value={a.accountNumber}>
                    {a.accountType} · {a.accountNumber} · ₹{Number(a.balance || 0).toLocaleString("en-IN")}
                  </option>
                ))}
              </select>
            )}
          </div>

          {selectedAccount && (
            <div className="tr-summary-card" style={{marginBottom:28}}>
              <div className="tr-summary-row"><span className="tr-summary-key">Account Type</span><span className="tr-summary-val">{selectedAccount.accountType}</span></div>
              <div className="tr-summary-row"><span className="tr-summary-key">Account Number</span><span className="tr-summary-val" style={{fontFamily:"monospace"}}>{selectedAccount.accountNumber}</span></div>
              <div className="tr-summary-row"><span className="tr-summary-key">Available Balance</span><span className="tr-summary-val" style={{color:"var(--tr-accent)"}}>₹{Number(selectedAccount.balance||0).toLocaleString("en-IN")}</span></div>
              <div className="tr-summary-row"><span className="tr-summary-key">Status</span><span className="tr-summary-val">{selectedAccount.status}</span></div>
            </div>
          )}

          {/* To account */}
          <div className="tr-section-title" style={{marginBottom:14}}>To Account</div>

          {/* Saved beneficiaries */}
          {beneficiaries.length > 0 && (
            <>
              <div className="tr-label" style={{marginBottom:10}}>Select a Saved Payee</div>
              <div className="tr-bene-chips">
                {beneficiaries.map(b => (
                  <div
                    key={b.beneficiaryId}
                    className={`tr-bene-chip${chosenBene?.beneficiaryId === b.beneficiaryId ? " selected" : ""}`}
                    onClick={() => { setChosenBene(b); setManualAcc(""); setConfirmAcc(""); }}
                  >
                    {b.bankName && <BankLogoChip bankName={b.bankName} />}
                    <div>
                      <div style={{fontWeight:700}}>{b.nickname || b.beneficiaryName}</div>
                      <div className="tr-bene-chip-bank">{b.bankName} · ****{String(b.accountNumber).slice(-4)}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="tr-or-divider">or enter manually</div>
            </>
          )}

          {/* Manual account entry */}
          {!chosenBene && (
            <div className="tr-field">
              <label className="tr-label">Receiver Account Number <span style={{color:"#e53e3e"}}>*</span></label>
              <input
                className="tr-input"
                value={manualAcc}
                onChange={e => setManualAcc(e.target.value)}
                placeholder="Enter account number"
              />
            </div>
          )}

          {chosenBene && (
            <div className="tr-confirm-block">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div className="tr-confirm-label">Selected Payee</div>
                <button
                  style={{fontSize:10,color:"var(--tr-accent)",background:"none",border:"none",cursor:"pointer",fontWeight:700}}
                  onClick={() => { setChosenBene(null); setConfirmAcc(""); }}
                >Change ×</button>
              </div>
              <div style={{fontSize:13,fontWeight:700,color:"var(--tr-text)",marginBottom:2}}>{chosenBene.beneficiaryName}</div>
              <div style={{fontSize:12,color:"var(--tr-sub)"}}>{chosenBene.bankName} · <span style={{fontFamily:"monospace"}}>{chosenBene.accountNumber}</span></div>
              {chosenBene.ifscCode && <div style={{fontSize:11,color:"var(--tr-sub)",marginTop:2}}>IFSC: {chosenBene.ifscCode}</div>}
            </div>
          )}

          {/* Security confirmation — always required */}
          <div className="tr-field">
            <label className="tr-label">Re-enter Receiver Account Number <span style={{color:"#e53e3e"}}>*</span></label>
            <input
              className="tr-input"
              value={confirmAcc}
              onChange={e => setConfirmAcc(e.target.value)}
              placeholder="Re-enter to confirm"
              autoComplete="off"
            />
            <span className="tr-hint">Security measure — must match the account number above.</span>
          </div>

          {receiverAcc && confirmAcc && receiverAcc !== confirmAcc && (
            <div className="tr-err" style={{marginBottom:12}}>Account numbers do not match.</div>
          )}

          {/* Amount */}
          <div className="tr-field">
            <label className="tr-label">Amount <span style={{color:"#e53e3e"}}>*</span></label>
            <div className="tr-amount-row">
              <div className="tr-currency-badge">₹ INR</div>
              <input
                className="tr-input"
                type="number"
                min="1"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
                style={{flex:1}}
              />
            </div>
            {selectedAccount && amount && Number(amount) > Number(selectedAccount.balance||0) && (
              <div className="tr-err" style={{marginTop:6,padding:"6px 10px",fontSize:12}}>
                ⚠ Exceeds available balance of ₹{Number(selectedAccount.balance||0).toLocaleString("en-IN")}
              </div>
            )}
          </div>

          {/* Note */}
          <div className="tr-field">
            <label className="tr-label">Remarks / Note <span style={{color:"var(--tr-sub)",fontSize:9,fontWeight:400,textTransform:"none",letterSpacing:0}}>(optional)</span></label>
            <input className="tr-input" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Rent payment" />
          </div>

          {/* Password */}
          <div className="tr-field">
            <label className="tr-label">Transaction Password <span style={{color:"#e53e3e"}}>*</span></label>
            <input
              className="tr-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Your login password"
              autoComplete="current-password"
            />
            <span className="tr-hint">Required for verification. Never share your password.</span>
          </div>

          <button className="tr-submit" onClick={doTransfer} disabled={submitting || loading}>
            {submitting ? "Processing Transfer…" : "Confirm Transfer →"}
          </button>

          <button
            style={{width:"100%",marginTop:10,padding:"11px",background:"transparent",border:"1.5px solid var(--tr-border)",color:"var(--tr-sub)",fontSize:10,fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",cursor:"pointer"}}
            onClick={() => navigate("/payees")}
          >
            + Add New Payee
          </button>
        </div>

        {/* ── RIGHT: Summary + Info ── */}
        <div className="tr-side-panel">
          <div className="tr-section-title">Transfer Summary</div>
          <div className="tr-summary-card">
            <div className="tr-summary-row">
              <span className="tr-summary-key">From</span>
              <span className="tr-summary-val" style={{fontFamily:"monospace",fontSize:12}}>{senderAcc || "—"}</span>
            </div>
            <div className="tr-summary-row">
              <span className="tr-summary-key">To</span>
              <span className="tr-summary-val" style={{fontFamily:"monospace",fontSize:12}}>
                {receiverAcc ? `****${String(receiverAcc).slice(-4)}` : "—"}
              </span>
            </div>
            <div className="tr-summary-row">
              <span className="tr-summary-key">Payee Name</span>
              <span className="tr-summary-val">{chosenBene?.beneficiaryName || "Manual entry"}</span>
            </div>
            <div className="tr-summary-row">
              <span className="tr-summary-key">Bank</span>
              <span className="tr-summary-val">{chosenBene?.bankName || "—"}</span>
            </div>
            <div className="tr-summary-row">
              <span className="tr-summary-key">Amount</span>
              <span className="tr-summary-val" style={{color:"var(--tr-accent)",fontSize:16}}>
                {amount ? `₹${Number(amount).toLocaleString("en-IN")}` : "₹0"}
              </span>
            </div>
          </div>

          <div className="tr-info-strip">
            <div className="tr-info-strip-title">Transfer Guidelines</div>
            <div className="tr-info-item"><span style={{flexShrink:0,lineHeight:1}}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></span><span>Transfers are processed <strong>instantly</strong> for Silverstone-to-Silverstone accounts.</span></div>
            <div className="tr-info-item"><span style={{flexShrink:0,lineHeight:1}}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span><span>Your <strong>transaction password</strong> is required for every transfer.</span></div>
            <div className="tr-info-item"><span style={{flexShrink:0,lineHeight:1}}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>Always <strong>verify the account number</strong> — incorrectly entered accounts cannot be reversed instantly.</span></div>
            <div className="tr-info-item"><span style={{flexShrink:0,lineHeight:1}}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></span><span>Save frequently used accounts as <strong>Beneficiaries</strong> for quick access.</span></div>
          </div>

          <div className="tr-info-strip">
            <div className="tr-info-strip-title">Saved Payees ({beneficiaries.length})</div>
            {beneficiaries.length === 0 ? (
              <div style={{fontSize:12,color:"var(--tr-sub)"}}>No saved payees. <span style={{color:"var(--tr-accent)",cursor:"pointer",fontWeight:600}} onClick={() => navigate("/payees")}>Add one →</span></div>
            ) : beneficiaries.slice(0, 5).map(b => (
              <div key={b.beneficiaryId} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid var(--tr-border)",fontSize:12}}>
                <span style={{color:"var(--tr-text)",fontWeight:600}}>{b.nickname || b.beneficiaryName}</span>
                <span style={{color:"var(--tr-sub)"}}>{b.bankName}</span>
              </div>
            ))}
            {beneficiaries.length > 5 && (
              <span style={{fontSize:11,color:"var(--tr-accent)",cursor:"pointer",marginTop:6,display:"block"}} onClick={() => navigate("/payees")}>View all {beneficiaries.length} payees →</span>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
