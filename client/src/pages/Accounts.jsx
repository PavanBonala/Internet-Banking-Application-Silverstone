/**
 * Accounts.jsx  — Silverstone Banking · Account Workspace
 *
 * Full redesign: Chase-style expandable account cards, toast notifications,
 * filterable transaction history, quick-action tabs, PDF statement export.
 *
 * Backend endpoints used:
 *   GET  /api/customers/by-user/{userId}
 *   GET  /api/accounts/customer/{customerId}
 *   GET  /api/accounts/{accountNumber}/transactions
 *   POST /api/accounts/{accountId}/deposit          { amount }
 *   POST /api/accounts/{accountId}/withdraw         { userId, password, amount }
 *   POST /api/accounts/transfer                     { userId, password, senderAccountNumber, receiverAccountNumber, amount }
 *   POST /api/accounts                              { customerId, accountType, initialDeposit }
 *
 * Light / dark theme via CSS custom properties on [data-pub-theme].
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { clearSession } from "../utils/auth";
import logoBlack from "../assets/logo-black.png";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function request(path, method = "GET", body) {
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

/* helpers */
const toNum = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const fmt = (v) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(toNum(v));
const fmtDate = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};
const fmtDateFull = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString("en-US", { month: "long", day: "2-digit", year: "numeric" });
};
const maskAccNum = (n) => { const s = String(n || ""); return s.length > 4 ? "••••" + s.slice(-4) : s; };

const ACCOUNT_ICONS = {
  SAVINGS: "🏦", CURRENT: "💼", FIXED_DEPOSIT: "🔒", RECURRING_DEPOSIT: "🔄", BUSINESS: "🏢", JOINT: "👥", DEFAULT: "💳",
};
const STATUS_META = {
  ACTIVE:    { label: "Active",    color: "#16a34a", bg: "#dcfce7", dark_bg: "rgba(22,163,74,0.12)",    dark_color: "#4ade80" },
  PENDING:   { label: "Pending",   color: "#d97706", bg: "#fef3c7", dark_bg: "rgba(217,119,6,0.12)",    dark_color: "#fbbf24" },
  SUSPENDED: { label: "Suspended", color: "#dc2626", bg: "#fee2e2", dark_bg: "rgba(220,38,38,0.12)",    dark_color: "#f87171" },
  CLOSED:    { label: "Closed",    color: "#6b7280", bg: "#f3f4f6", dark_bg: "rgba(107,114,128,0.12)",  dark_color: "#9ca3af" },
  INACTIVE:  { label: "Inactive",  color: "#9ca3af", bg: "#f9fafb", dark_bg: "rgba(156,163,175,0.12)",  dark_color: "#6b7280" },
};
const TX_TYPE_COLORS = {
  DEPOSIT:       { light: "#16a34a", dark: "#4ade80",  sign: "+" },
  INTEREST:      { light: "#16a34a", dark: "#4ade80",  sign: "+" },
  WITHDRAWAL:    { light: "#dc2626", dark: "#f87171",  sign: "−" },
  PAYMENT:       { light: "#dc2626", dark: "#f87171",  sign: "−" },
  TRANSFER:      { light: "#2563eb", dark: "#60a5fa",  sign: "" },
  TRAVEL:        { light: "#0891b2", dark: "#22d3ee",  sign: "−" },
  SIP:           { light: "#7c3aed", dark: "#a78bfa",  sign: "−" },
  FIXED_DEPOSIT: { light: "#b45309", dark: "#fbbf24",  sign: "−" },
  BILL_PAYMENT:  { light: "#dc2626", dark: "#f87171",  sign: "−" },
  INSURANCE:     { light: "#6b7280", dark: "#9ca3af",  sign: "−" },
  LOAN_EMI:      { light: "#be185d", dark: "#f472b6",  sign: "−" },
};

/* ── TOAST SYSTEM ── */
let _tid = 0;
function useToasts() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = "info") => {
    const id = ++_tid;
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4500);
  }, []);
  const remove = useCallback((id) => setToasts(prev => prev.filter(t => t.id !== id)), []);
  return { toasts, toast: { success: m => add(m, "success"), error: m => add(m, "error"), info: m => add(m, "info") }, remove };
}

function ToastStack({ toasts, remove }) {
  return (
    <div style={{position:"fixed",top:20,left:"50%",transform:"translateX(-50%)",zIndex:9999,display:"flex",flexDirection:"column",gap:10,alignItems:"center",pointerEvents:"none",minWidth:340}}>
      {toasts.map(t => (
        <div key={t.id} className={`ac-toast ac-toast--${t.type}`} style={{pointerEvents:"all"}}>
          <span className="ac-toast-icon">{t.type==="success"?"✓":t.type==="error"?"✕":"ℹ"}</span>
          <span className="ac-toast-msg">{t.msg}</span>
          <button className="ac-toast-close" onClick={() => remove(t.id)}>×</button>
        </div>
      ))}
    </div>
  );
}

/* ── ACCOUNT CARD (expandable, Chase-style) ── */
function AccountCard({ account, allTransactions, txLoading, onSelect, isExpanded, onDeposit, onWithdraw, onTransfer }) {
  const sm   = STATUS_META[account.status] || STATUS_META.PENDING;
  const icon = ACCOUNT_ICONS[account.accountType] || ACCOUNT_ICONS.DEFAULT;
  const miniTx = useMemo(() => allTransactions.slice(0, 5), [allTransactions]);
  return (
    <div className={`ac-card${isExpanded?" ac-card--open":""}`}>
      <div className="ac-card-header" onClick={onSelect} role="button" tabIndex={0} onKeyDown={e=>e.key==="Enter"&&onSelect()}>
        <div className="ac-card-icon">{icon}</div>
        <div className="ac-card-info">
          <div className="ac-card-type">{(account.accountType||"Account").replace(/_/g," ")}</div>
          <div className="ac-card-num">{maskAccNum(account.accountNumber)}</div>
        </div>
        <div className="ac-card-right">
          <div className="ac-card-balance">{fmt(account.balance)}</div>
          <span className="ac-status-badge" style={{"--sm-bg":sm.bg,"--sm-color":sm.color,"--sm-dark-bg":sm.dark_bg,"--sm-dark-color":sm.dark_color}}>
            {sm.label}
          </span>
        </div>
        <div className="ac-card-chevron">{isExpanded?"▲":"▾"}</div>
      </div>
      {isExpanded && (
        <div className="ac-card-body">
          <div className="ac-card-details">
            <div className="ac-detail-row"><span>Account Number</span><strong>{account.accountNumber}</strong></div>
            <div className="ac-detail-row"><span>Account Type</span><strong>{(account.accountType||"").replace(/_/g," ")}</strong></div>
            <div className="ac-detail-row"><span>Status</span><strong>{sm.label}</strong></div>
            <div className="ac-detail-row"><span>Available Balance</span><strong style={{color:"var(--ac-green)"}}>{fmt(account.balance)}</strong></div>
            <div className="ac-detail-row"><span>Account ID</span><strong>#{account.accountId}</strong></div>
            <div className="ac-detail-row"><span>Currency</span><strong>INR ₹</strong></div>
          </div>
          <div className="ac-card-actions">
            <button className="ac-act-btn ac-act-btn--green" onClick={()=>onDeposit(account)}>↓ Deposit</button>
            <button className="ac-act-btn ac-act-btn--red"   onClick={()=>onWithdraw(account)}>↑ Withdraw</button>
            <button className="ac-act-btn ac-act-btn--blue"  onClick={()=>onTransfer(account)}>⇌ Transfer</button>
          </div>
          <div className="ac-mini-tx">
            <div className="ac-mini-tx-title">Recent Activity</div>
            {txLoading ? <div className="ac-mini-tx-empty">Loading…</div>
            : miniTx.length===0 ? <div className="ac-mini-tx-empty">No recent transactions.</div>
            : miniTx.map((tx,i) => {
                const meta = TX_TYPE_COLORS[tx.transactionType]||{light:"#6b7280",dark:"#9ca3af",sign:""};
                return (
                  <div key={tx.referenceId||i} className="ac-mini-tx-row">
                    <div className="ac-mini-tx-desc">
                      <span className="ac-mini-tx-type">{(tx.transactionType||"").replace(/_/g," ")}</span>
                      <span className="ac-mini-tx-note">{tx.description||"—"}</span>
                    </div>
                    <div>
                      <div className="ac-mini-tx-amt" style={{"--tx-color-l":meta.light,"--tx-color-d":meta.dark}}>
                        {meta.sign}{fmt(Math.abs(toNum(tx.amount)))}
                      </div>
                      <div className="ac-mini-tx-date">{fmtDate(tx.timestamp)}</div>
                    </div>
                  </div>
                );
              })
            }
          </div>
        </div>
      )}
    </div>
  );
}

/* ── QUICK ACTIONS PANEL ── */
function QuickActions({ accounts, userId, customerId, toast, onRefresh }) {
  const [tab, setTab]     = useState("deposit");
  const [accId, setAccId] = useState(accounts[0]?.accountId?.toString()||"");
  const [amount, setAmt]  = useState("");
  const [password, setPwd]= useState("");
  const [toAcc, setToAcc] = useState("");
  const [newType, setNT]  = useState("SAVINGS");
  const [newLoc,  setNL]  = useState("URBAN");
  const [loading, setLd]  = useState(false);

  useEffect(()=>{ if(accounts.length&&!accId) setAccId(accounts[0].accountId.toString()); },[accounts]);
  const reset = () => { setAmt(""); setPwd(""); setToAcc(""); };

  const doDeposit = async () => {
    if(!accId||!amount) return toast.error("Select an account and enter an amount.");
    if(toNum(amount)<=0) return toast.error("Amount must be greater than zero.");
    setLd(true);
    try {
      await request(`/api/accounts/${accId}/deposit`,"POST",{amount:toNum(amount)});
      toast.success(`Deposit of ${fmt(amount)} successful! Your balance has been updated.`);
      reset(); await onRefresh();
    } catch(e){ toast.error(e.message); } finally{ setLd(false); }
  };

  const doWithdraw = async () => {
    if(!accId||!amount||!password) return toast.error("Fill all fields — account, amount, and password.");
    if(toNum(amount)<=0) return toast.error("Amount must be greater than zero.");
    setLd(true);
    try {
      await request(`/api/accounts/${accId}/withdraw`,"POST",{userId:Number(userId),password,amount:toNum(amount)});
      toast.success(`Withdrawal of ${fmt(amount)} processed successfully.`);
      reset(); await onRefresh();
    } catch(e){ toast.error(e.message); } finally{ setLd(false); }
  };

  const doTransfer = async () => {
    const from = accounts.find(a=>a.accountId.toString()===accId);
    if(!from||!toAcc||!amount||!password) return toast.error("Fill all transfer fields.");
    if(toNum(amount)<=0) return toast.error("Amount must be greater than zero.");
    if(from.accountNumber===toAcc) return toast.error("Sender and receiver cannot be the same.");
    setLd(true);
    try {
      await request("/api/accounts/transfer","POST",{
        userId:Number(userId),password,senderAccountNumber:from.accountNumber,receiverAccountNumber:toAcc,amount:toNum(amount)
      });
      toast.success(`Transferred ${fmt(amount)} to ${toAcc} successfully.`);
      reset(); await onRefresh();
    } catch(e){ toast.error(e.message); } finally{ setLd(false); }
  };

  const doOpen = async () => {
    setLd(true);
    try {
      await request("/api/accounts","POST",{customerId:Number(customerId),accountType:newType,locationType:newLoc,initialDeposit:0});
      toast.success(`New ${newType.replace(/_/g," ")} account opened successfully!`);
      await onRefresh();
    } catch(e){ toast.error(e.message); } finally{ setLd(false); }
  };

  const TABS = [{id:"deposit",label:"Deposit"},{id:"withdraw",label:"Withdraw"},{id:"transfer",label:"Transfer"},{id:"open",label:"Open Account"}];

  const AccSelect = ({multi}) => (
    <div className="ac-field">
      <label className="ac-label">
        {multi===2?"From Account":multi===3?"From Account":"Select Account"}
      </label>
      <select className="ac-input" value={accId} onChange={e=>setAccId(e.target.value)}>
        {accounts.map(a=>(
          <option key={a.accountId} value={a.accountId}>
            {maskAccNum(a.accountNumber)} — {(a.accountType||"").replace(/_/g," ")} — {fmt(a.balance)}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="ac-qa-wrap">
      <div className="ac-qa-tabs">
        {TABS.map(t=>(
          <button key={t.id} id={`acqa-${t.id}`} className={`ac-qa-tab${tab===t.id?" active":""}`} onClick={()=>{setTab(t.id);reset();}}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="ac-qa-body">
        {tab==="deposit"&&(
          <div className="ac-qa-form">
            <div className="ac-qa-desc">Add funds to any linked account instantly. No fees apply.</div>
            <AccSelect multi={1}/>
            <div className="ac-field"><label className="ac-label">Amount (₹)</label><input className="ac-input" type="number" min="0" value={amount} onChange={e=>setAmt(e.target.value)} placeholder="0.00"/></div>
            <button className="ac-submit ac-submit--green" onClick={doDeposit} disabled={loading}>{loading?"Processing…":"Deposit Funds →"}</button>
          </div>
        )}
        {tab==="withdraw"&&(
          <div className="ac-qa-form">
            <div className="ac-qa-desc">Withdraw funds from your account. Transaction password required.</div>
            <AccSelect multi={1}/>
            <div className="ac-field"><label className="ac-label">Amount (₹)</label><input className="ac-input" type="number" min="0" value={amount} onChange={e=>setAmt(e.target.value)} placeholder="0.00"/></div>
            <div className="ac-field"><label className="ac-label">Transaction Password</label><input className="ac-input" type="password" value={password} onChange={e=>setPwd(e.target.value)} placeholder="Enter password" autoComplete="current-password"/></div>
            <button className="ac-submit ac-submit--red" onClick={doWithdraw} disabled={loading}>{loading?"Processing…":"Withdraw Funds →"}</button>
          </div>
        )}
        {tab==="transfer"&&(
          <div className="ac-qa-form">
            <div className="ac-qa-desc">Transfer money to any account. Enter recipient account number and your password.</div>
            <AccSelect multi={2}/>
            <div className="ac-field"><label className="ac-label">To Account Number</label><input className="ac-input" value={toAcc} onChange={e=>setToAcc(e.target.value)} placeholder="Recipient account number"/></div>
            <div className="ac-field"><label className="ac-label">Amount (₹)</label><input className="ac-input" type="number" min="0" value={amount} onChange={e=>setAmt(e.target.value)} placeholder="0.00"/></div>
            <div className="ac-field"><label className="ac-label">Transaction Password</label><input className="ac-input" type="password" value={password} onChange={e=>setPwd(e.target.value)} placeholder="Enter password" autoComplete="current-password"/></div>
            <button className="ac-submit ac-submit--blue" onClick={doTransfer} disabled={loading}>{loading?"Processing…":"Transfer Now →"}</button>
          </div>
        )}
        {tab==="open"&&(
          <div className="ac-qa-form">
            <div className="ac-qa-desc">Open an additional account linked to your profile. KYC already on file will apply. No initial deposit required.</div>
            <div className="ac-field">
              <label className="ac-label">Account Type</label>
              <select className="ac-input" value={newType} onChange={e=>setNT(e.target.value)}>
                <option value="SAVINGS">Savings Account</option>
                <option value="CURRENT">Current / Checking Account</option>
                <option value="FIXED_DEPOSIT">Fixed Deposit</option>
                <option value="RECURRING_DEPOSIT">Recurring Deposit</option>
                <option value="BUSINESS">Business Account</option>
                <option value="JOINT">Joint Account</option>
              </select>
            </div>
            <div className="ac-field">
              <label className="ac-label">Branch Location Type</label>
              <select className="ac-input" value={newLoc} onChange={e=>setNL(e.target.value)}>
                <option value="RURAL">Rural</option>
                <option value="SEMI_URBAN">Semi-Urban</option>
                <option value="URBAN">Urban</option>
                <option value="METRO">Metro</option>
              </select>
            </div>
            <button className="ac-submit" onClick={doOpen} disabled={loading}>{loading?"Opening…":"Open Account →"}</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   FINANCIAL INSIGHTS — Chase + Amex + Goldman
════════════════════════════════════════════ */
function FinancialInsights({ selectedAccount, totalBalance, totalCredits, totalDebits, interestEarned, interestCount, savingsBalance, currentBalance, fixedBalance, businessBalance, accounts, monthlyProjection }) {
  const totalGrouped = savingsBalance + currentBalance + fixedBalance + businessBalance;
  const spendPct = (totalCredits + totalDebits) > 0 ? Math.min(100, Math.round((totalDebits / (totalCredits + totalDebits)) * 100)) : 0;
  const savePct  = 100 - spendPct;
  const typeGroups = [
    { label: "Savings",          val: savingsBalance,  color: "#4ade80" },
    { label: "Current / Checking",val: currentBalance,  color: "#60a5fa" },
    { label: "Fixed Deposit",    val: fixedBalance,    color: "#a78bfa" },
    { label: "Business",         val: businessBalance, color: "#fb923c" },
  ].filter(g => g.val > 0);
  const savingsTiers = [
    { stage: "Starter",  min: 0,       max: 50000,    icon: "🌱" },
    { stage: "Builder",  min: 50000,   max: 250000,   icon: "🏗" },
    { stage: "Achiever", min: 250000,  max: 1000000,  icon: "⭐" },
    { stage: "Premier",  min: 1000000, max: Infinity, icon: "💎" },
  ];
  const bal = toNum(selectedAccount?.balance || 0);

  return (
    <div className="ac-insights-grid">

      {/* ── CHASE: Relationship View ── */}
      <div className="ac-insight-card">
        <div className="ac-insight-label">Relationship View</div>
        <div className="ac-insight-title">Total Net Worth Breakdown</div>
        <div className="ac-insight-big">{fmt(totalBalance)}</div>
        <div className="ac-insight-sub">Across {accounts.length} linked account{accounts.length!==1?"s":""}</div>

        {/* Stacked bar by account type */}
        <div className="ac-rel-bar-wrap">
          {typeGroups.length > 0 ? (
            <>
              <div className="ac-rel-bar">
                {typeGroups.map((g,i) => {
                  const pct = totalGrouped > 0 ? (g.val / totalGrouped) * 100 : 0;
                  return <div key={i} className="ac-rel-bar-seg" style={{width:`${pct}%`,background:g.color}} title={`${g.label}: ${fmt(g.val)}`} />;
                })}
              </div>
              <div className="ac-rel-legend">
                {typeGroups.map((g,i) => (
                  <div key={i} className="ac-rel-legend-item">
                    <div className="ac-rel-legend-dot" style={{background:g.color}}/>
                    <span>{g.label}</span>
                    <strong>{fmt(g.val)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="ac-insight-empty">Expand an account to view breakdown.</div>
          )}
        </div>

        {/* Deposits vs Debits split bar */}
        {(totalCredits > 0 || totalDebits > 0) && (
          <div style={{marginTop:22}}>
            <div className="ac-insight-sub" style={{marginBottom:8}}>Selected Account — Money Flow</div>
            <div className="ac-split-bar">
              <div className="ac-split-bar-in"  style={{flex:totalCredits||0.001}} title={`In: ${fmt(totalCredits)}`}/>
              <div className="ac-split-bar-out" style={{flex:totalDebits||0.001}}  title={`Out: ${fmt(totalDebits)}`}/>
            </div>
            <div className="ac-split-labels">
              <span className="ac-split-lbl ac-split-lbl--in">+{fmt(totalCredits)} In</span>
              <span className="ac-split-lbl ac-split-lbl--out">−{fmt(totalDebits)} Out</span>
            </div>
          </div>
        )}
      </div>

      {/* ── AMEX: Spending Focus ── */}
      <div className="ac-insight-card">
        <div className="ac-insight-label">Spending Focus</div>
        <div className="ac-insight-title">Spending Power & Balance</div>

        {selectedAccount ? (
          <>
            <div className="ac-amex-balance">{fmt(selectedAccount.balance)}</div>
            <div className="ac-insight-sub" style={{marginBottom:20}}>Remaining balance — {maskAccNum(selectedAccount.accountNumber)}</div>

            <div className="ac-sp-section">
              <div className="ac-sp-label-row">
                <span>Spending Utilization</span>
                <strong style={{color: spendPct>=75?"var(--ac-red)":spendPct>=50?"#d97706":"var(--ac-green)"}}>{spendPct}%</strong>
              </div>
              <div className="ac-sp-track">
                <div className="ac-sp-fill" style={{width:`${spendPct}%`}}/>
              </div>
              <div className="ac-sp-hint">
                {spendPct >= 75 ? "High utilization — consider saving more" : spendPct >= 50 ? "Moderate spend ratio" : "Healthy spending pattern"}
              </div>
            </div>

            <div className="ac-amex-stats">
              <div className="ac-amex-stat">
                <div className="ac-amex-stat-val" style={{color:"var(--ac-green)"}}>+{fmt(totalCredits)}</div>
                <div className="ac-amex-stat-lbl">Money In</div>
              </div>
              <div className="ac-amex-stat">
                <div className="ac-amex-stat-val" style={{color:"var(--ac-red)"}}>−{fmt(totalDebits)}</div>
                <div className="ac-amex-stat-lbl">Money Out</div>
              </div>
              <div className="ac-amex-stat">
                <div className="ac-amex-stat-val">{fmt(selectedAccount.balance)}</div>
                <div className="ac-amex-stat-lbl">Remaining</div>
              </div>
            </div>

            {spendPct >= 80 && <div className="ac-insight-warn">⚠ High spend ratio. Consider moving funds to savings.</div>}
            {spendPct < 30 && totalCredits > 0 && <div className="ac-insight-tip">✓ Excellent — {savePct}% of inflows retained.</div>}
          </>
        ) : (
          <div className="ac-insight-empty">Expand an account above to see spending insights.</div>
        )}
      </div>

      {/* ── GOLDMAN SACHS: Interest Tracker ── */}
      <div className="ac-insight-card ac-insight-card--dark">
        <div className="ac-insight-label" style={{color:"rgba(255,255,255,0.4)"}}>Clarity View</div>
        <div className="ac-insight-title" style={{color:"#fff"}}>Interest Earned to Date</div>

        <div className="ac-gs-earned">{fmt(interestEarned)}</div>
        <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginBottom:20}}>
          {interestCount} interest credit{interestCount!==1?"s":""} posted on selected account
        </div>

        {monthlyProjection > 0 && (
          <div className="ac-gs-proj">
            <div className="ac-gs-proj-label">Monthly projection at 4.25% APY</div>
            <div className="ac-gs-proj-val">+{fmt(monthlyProjection)}<span>/month</span></div>
          </div>
        )}

        <div className="ac-gs-meter">
          <div className="ac-gs-meter-title">Savings Growth Stage</div>
          {savingsTiers.map((tier,i) => {
            const isActive = bal >= tier.min && bal < tier.max;
            const isPast   = bal >= tier.max;
            return (
              <div key={i} className={`ac-gs-tier${isActive?" ac-gs-tier--active":isPast?" ac-gs-tier--done":""}` }>
                <span className="ac-gs-tier-icon">{tier.icon}</span>
                <div className="ac-gs-tier-info">
                  <div className="ac-gs-tier-name">{tier.stage}</div>
                  <div className="ac-gs-tier-range">{fmt(tier.min)}{tier.max===Infinity?"+":` – ${fmt(tier.max)}`}</div>
                </div>
                {isActive && <span className="ac-gs-tier-badge">You are here</span>}
                {isPast    && <span className="ac-gs-tier-done">✓</span>}
              </div>
            );
          })}
        </div>

        {interestEarned === 0 && (
          <div style={{fontSize:11,color:"rgba(255,255,255,0.3)",marginTop:16,lineHeight:1.65}}>
            No interest credits yet. Deposits to a Savings account begin earning interest.
          </div>
        )}
      </div>
    </div>
  );
}

const CSS = `
[data-pub-theme="dark"] .ac-shell{--ac-bg:#07090f;--ac-card:#111827;--ac-card2:#0d1220;--ac-border:rgba(255,255,255,0.07);--ac-text:#e2e8f0;--ac-sub:#64748b;--ac-label:#94a3b8;--ac-input-bg:#0d1220;--ac-input-border:rgba(255,255,255,0.10);--ac-accent:#60a5fa;--ac-green:#4ade80;--ac-red:#f87171;--ac-blue:#60a5fa;--ac-hover:rgba(255,255,255,0.03);--ac-hero:#000;--ac-stripe:rgba(255,255,255,0.015);}
[data-pub-theme="light"] .ac-shell,.ac-shell{--ac-bg:#f4f6fa;--ac-card:#fff;--ac-card2:#fafbfc;--ac-border:#e4e8ef;--ac-text:#111827;--ac-sub:#6b7280;--ac-label:#4b5563;--ac-input-bg:#fafbfc;--ac-input-border:#d1d5db;--ac-accent:#1d4ed8;--ac-green:#16a34a;--ac-red:#dc2626;--ac-blue:#2563eb;--ac-hover:#f8f9fb;--ac-hero:#000;--ac-stripe:#f9fafb;}
.ac-shell{background:var(--ac-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--ac-text);font-size:14px;}
.ac-hero{background:var(--ac-hero);padding:44px 56px 40px;position:relative;overflow:hidden;}
.ac-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--page-accent,#3b82f6) 0%,transparent 70%);z-index:2;}
.ac-hero::before{content:'';position:absolute;inset:0;background:url('https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=1600&q=50') center/cover;opacity:0.07;}
.ac-hero>*{position:relative;z-index:1;}
.ac-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.ac-hero-eye::before{content:'';display:inline-block;width:20px;height:1.5px;background:var(--page-accent,#3b82f6);flex-shrink:0;}
.ac-hero-title{font-size:36px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.02em;}
.ac-hero-sub{font-size:13px;color:rgba(255,255,255,0.4);margin:0 0 32px;max-width:480px;line-height:1.65;}
.ac-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.ac-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.ac-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.ac-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.ac-hero-btn{padding:10px 24px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;}
.ac-hero-btn:hover:not(:disabled){background:#fff;color:#000;border-color:#fff;}
.ac-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.ac-hero-btn--solid:hover:not(:disabled){background:rgba(255,255,255,0.85);}
.ac-hero-btn:disabled{opacity:0.4;cursor:not-allowed;}
@media(max-width:768px){.ac-hero{padding:28px 20px 24px;}.ac-hero-title{font-size:26px;}.ac-hero-stats{gap:22px;}.ac-hero-stat-val{font-size:20px;}}
.ac-section{padding:48px 56px;}
.ac-section--alt{background:var(--ac-card2);}
.ac-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--ac-sub);margin-bottom:8px;}
.ac-section-title{font-family:"Plus Jakarta Sans","Manrope",sans-serif;font-size:22px;font-weight:800;color:var(--ac-text);margin:0 0 6px;letter-spacing:-0.03em;}
.ac-section-sub{font-size:13px;color:var(--ac-sub);margin:0 0 28px;}
@media(max-width:768px){.ac-section{padding:28px 18px;}}
.ac-cards-grid{display:flex;flex-direction:column;gap:12px;}
.ac-card{background:var(--ac-card);border:1px solid var(--ac-border);overflow:hidden;transition:box-shadow 0.15s;}
.ac-card:hover{box-shadow:0 2px 16px rgba(0,0,0,0.08);}
.ac-card--open{border-color:var(--ac-accent);}
.ac-card-header{display:flex;align-items:center;gap:16px;padding:20px 24px;cursor:pointer;user-select:none;}
.ac-card-header:hover{background:var(--ac-hover);}
.ac-card-icon{font-size:26px;flex-shrink:0;}
.ac-card-info{flex:1;min-width:0;}
.ac-card-type{font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--ac-sub);margin-bottom:3px;}
.ac-card-num{font-size:16px;font-weight:700;color:var(--ac-text);font-family:monospace;letter-spacing:0.05em;}
.ac-card-right{text-align:right;flex-shrink:0;}
.ac-card-balance{font-size:22px;font-weight:300;color:var(--ac-text);letter-spacing:-0.01em;margin-bottom:5px;}
.ac-card-chevron{font-size:12px;color:var(--ac-sub);margin-left:8px;flex-shrink:0;}
.ac-status-badge{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:3px 9px;display:inline-block;background:var(--sm-bg);color:var(--sm-color);}
[data-pub-theme="dark"] .ac-status-badge{background:var(--sm-dark-bg);color:var(--sm-dark-color);}
.ac-card-body{border-top:1px solid var(--ac-border);padding:24px;display:flex;flex-direction:column;gap:20px;}
.ac-card-details{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;}
.ac-detail-row{display:flex;flex-direction:column;gap:2px;}
.ac-detail-row span{font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:var(--ac-label);}
.ac-detail-row strong{font-size:13px;color:var(--ac-text);}
.ac-card-actions{display:flex;gap:10px;flex-wrap:wrap;}
.ac-act-btn{padding:8px 20px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer;border:1.5px solid;background:transparent;transition:all 0.15s;}
.ac-act-btn--green{border-color:rgba(22,163,74,0.35);color:var(--ac-green);}
.ac-act-btn--green:hover{background:var(--ac-green);color:#fff;border-color:var(--ac-green);}
.ac-act-btn--red{border-color:rgba(220,38,38,0.35);color:var(--ac-red);}
.ac-act-btn--red:hover{background:var(--ac-red);color:#fff;border-color:var(--ac-red);}
.ac-act-btn--blue{border-color:rgba(37,99,235,0.35);color:var(--ac-blue);}
.ac-act-btn--blue:hover{background:var(--ac-blue);color:#fff;border-color:var(--ac-blue);}
.ac-mini-tx{background:var(--ac-card2);padding:16px;}
.ac-mini-tx-title{font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ac-sub);margin-bottom:12px;}
.ac-mini-tx-empty{font-size:12px;color:var(--ac-sub);text-align:center;padding:12px 0;}
.ac-mini-tx-row{display:flex;justify-content:space-between;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--ac-border);}
.ac-mini-tx-row:last-child{border-bottom:none;}
.ac-mini-tx-desc{flex:1;min-width:0;}
.ac-mini-tx-type{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--ac-sub);display:block;margin-bottom:2px;}
.ac-mini-tx-note{font-size:12px;color:var(--ac-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;}
.ac-mini-tx-amt{font-size:13px;font-weight:700;color:var(--tx-color-l);text-align:right;}
[data-pub-theme="dark"] .ac-mini-tx-amt{color:var(--tx-color-d);}
.ac-mini-tx-date{font-size:10px;color:var(--ac-sub);text-align:right;margin-top:1px;}
.ac-balance-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:0;background:var(--ac-card);border:1px solid var(--ac-border);margin-bottom:28px;}
.ac-bs-item{padding:20px 24px;border-right:1px solid var(--ac-border);}
.ac-bs-item:last-child{border-right:none;}
.ac-bs-label{font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--ac-sub);margin-bottom:6px;}
.ac-bs-val{font-size:22px;font-weight:300;color:var(--ac-text);}
.ac-bs-val--green{color:var(--ac-green);}
.ac-bs-val--red{color:var(--ac-red);}
@media(max-width:768px){.ac-balance-strip{grid-template-columns:1fr 1fr;}}
.ac-qa-wrap{background:var(--ac-card);border:1px solid var(--ac-border);max-width:640px;}
.ac-qa-tabs{display:flex;border-bottom:1px solid var(--ac-border);}
.ac-qa-tab{flex:1;padding:14px 10px;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--ac-sub);border:none;background:transparent;cursor:pointer;border-bottom:2px solid transparent;transition:all 0.15s;}
.ac-qa-tab.active{color:var(--ac-text);border-bottom-color:var(--ac-text);}
.ac-qa-tab:hover:not(.active){color:var(--ac-text);}
.ac-qa-body{padding:28px;}
.ac-qa-desc{font-size:13px;color:var(--ac-sub);margin-bottom:20px;line-height:1.6;}
.ac-qa-form{display:flex;flex-direction:column;gap:0;}
.ac-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px;}
.ac-label{font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--ac-label);}
.ac-input{padding:12px 14px;border:1.5px solid var(--ac-input-border);background:var(--ac-input-bg);color:var(--ac-text);font-size:13.5px;outline:none;width:100%;box-sizing:border-box;font-family:inherit;transition:border-color 0.15s;}
.ac-input:focus{border-color:var(--ac-accent);}
.ac-input::placeholder{color:var(--ac-sub);}
.ac-submit{width:100%;padding:14px;background:var(--ac-text);color:var(--ac-bg);border:none;font-size:11px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;cursor:pointer;transition:opacity 0.15s;margin-top:4px;}
.ac-submit:hover:not(:disabled){opacity:0.82;}
.ac-submit:disabled{opacity:0.35;cursor:not-allowed;}
.ac-submit--green{background:var(--ac-green);color:#fff;}
.ac-submit--red{background:var(--ac-red);color:#fff;}
.ac-submit--blue{background:var(--ac-blue);color:#fff;}
.ac-tx-toolbar{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:20px;}
.ac-tx-filter{display:flex;gap:6px;flex-wrap:wrap;}
.ac-tx-filter-btn{padding:6px 14px;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;border:1.5px solid var(--ac-border);background:transparent;color:var(--ac-sub);cursor:pointer;transition:all 0.15s;}
.ac-tx-filter-btn.active,.ac-tx-filter-btn:hover{border-color:var(--ac-text);color:var(--ac-text);background:var(--ac-hover);}
.ac-tx-search{flex:1;min-width:180px;padding:9px 14px;border:1.5px solid var(--ac-input-border);background:var(--ac-input-bg);color:var(--ac-text);font-size:13px;font-family:inherit;outline:none;}
.ac-tx-search:focus{border-color:var(--ac-accent);}
.ac-tx-acc-sel{display:flex;gap:12px;align-items:center;margin-bottom:24px;flex-wrap:wrap;}
.ac-tx-acc-chip{padding:8px 18px;font-size:11px;font-weight:700;letter-spacing:0.08em;cursor:pointer;border:1.5px solid var(--ac-border);background:transparent;color:var(--ac-sub);transition:all 0.15s;font-family:inherit;}
.ac-tx-acc-chip.active{border-color:var(--ac-text);color:var(--ac-text);background:var(--ac-hover);}
.ac-table-wrap{overflow-x:auto;}
.ac-table{width:100%;border-collapse:collapse;}
.ac-table th{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ac-sub);padding:10px 14px;text-align:left;border-bottom:1.5px solid var(--ac-border);white-space:nowrap;}
.ac-table td{font-size:13px;color:var(--ac-text);padding:13px 14px;border-bottom:1px solid var(--ac-border);vertical-align:middle;}
.ac-table tr:last-child td{border-bottom:none;}
.ac-table tr:hover td{background:var(--ac-hover);}
.ac-table-empty{text-align:center;padding:48px 24px;color:var(--ac-sub);font-size:13px;}
.ac-tx-amt-pos{color:var(--ac-green);font-weight:600;}
.ac-tx-amt-neg{color:var(--ac-red);font-weight:600;}
.ac-tx-amt-neu{color:var(--ac-blue);font-weight:600;}
.ac-tx-status{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:3px 8px;display:inline-block;}
.ac-tx-status--completed{background:#dcfce7;color:#166534;}
.ac-tx-status--pending{background:#fef3c7;color:#92400e;}
.ac-tx-status--failed{background:#fee2e2;color:#991b1b;}
[data-pub-theme="dark"] .ac-tx-status--completed{background:rgba(22,163,74,0.12);color:#4ade80;}
[data-pub-theme="dark"] .ac-tx-status--pending{background:rgba(217,119,6,0.12);color:#fbbf24;}
[data-pub-theme="dark"] .ac-tx-status--failed{background:rgba(220,38,38,0.12);color:#f87171;}
.ac-pagination{display:flex;gap:8px;align-items:center;justify-content:center;padding:20px 0 0;}
.ac-page-btn{padding:7px 14px;font-size:11px;font-weight:700;border:1.5px solid var(--ac-border);background:transparent;color:var(--ac-sub);cursor:pointer;transition:all 0.15s;}
.ac-page-btn.active,.ac-page-btn:hover{border-color:var(--ac-text);color:var(--ac-text);background:var(--ac-hover);}
.ac-page-btn:disabled{opacity:0.3;cursor:not-allowed;}
.ac-page-info{font-size:11px;color:var(--ac-sub);}
.ac-toast{display:flex;align-items:center;gap:12px;background:var(--ac-card);border:1px solid var(--ac-border);padding:14px 18px;box-shadow:0 8px 32px rgba(0,0,0,0.18);min-width:320px;max-width:480px;animation:acToastIn 0.25s ease;}
.ac-toast--success{border-left:3px solid var(--ac-green);}
.ac-toast--error{border-left:3px solid var(--ac-red);}
.ac-toast--info{border-left:3px solid var(--ac-blue);}
.ac-toast-icon{font-size:14px;font-weight:800;flex-shrink:0;}
.ac-toast--success .ac-toast-icon{color:var(--ac-green);}
.ac-toast--error .ac-toast-icon{color:var(--ac-red);}
.ac-toast--info .ac-toast-icon{color:var(--ac-blue);}
.ac-toast-msg{flex:1;font-size:13px;color:var(--ac-text);line-height:1.45;}
.ac-toast-close{background:none;border:none;cursor:pointer;color:var(--ac-sub);font-size:16px;padding:0 0 0 8px;flex-shrink:0;}
.ac-toast-close:hover{color:var(--ac-text);}
@keyframes acToastIn{from{opacity:0;transform:translateY(-12px);}to{opacity:1;transform:translateY(0);}}
.ac-info-row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px;}
.ac-info-chip{border:1px solid var(--ac-border);padding:14px 20px;background:var(--ac-card);flex:1;min-width:180px;}
.ac-info-chip-label{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ac-sub);margin-bottom:6px;}
.ac-info-chip-val{font-size:15px;font-weight:700;color:var(--ac-text);}
.ac-2col{display:grid;grid-template-columns:1fr 1fr;gap:48px;}
@media(max-width:900px){.ac-2col{grid-template-columns:1fr;gap:32px;}}
.ac-upgrade{background:#000;color:#fff;padding:40px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.ac-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.ac-upgrade-title{font-size:22px;font-weight:700;color:#fff;}
.ac-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.ac-upgrade-btn{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;}
.ac-upgrade-btn:hover{background:transparent;color:#fff;}
.ac-upgrade-btn.ghost{background:transparent;color:#fff;}
.ac-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.ac-upgrade{padding:28px 20px;}}
/* ── Financial Insights grid ── */
.ac-insights-grid{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--ac-border);}
.ac-insight-card{padding:28px 26px;background:var(--ac-card);border-right:1px solid var(--ac-border);display:flex;flex-direction:column;}
.ac-insight-card:last-child{border-right:none;}
.ac-insight-card--dark{background:#000 !important;}
.ac-insight-label{font-size:9px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:var(--ac-sub);margin-bottom:8px;}
.ac-insight-title{font-size:15px;font-weight:800;color:var(--ac-text);margin-bottom:16px;line-height:1.3;}
.ac-insight-big{font-size:30px;font-weight:300;color:var(--ac-text);letter-spacing:-0.02em;margin-bottom:4px;}
.ac-insight-sub{font-size:11px;color:var(--ac-sub);}
.ac-insight-empty{font-size:12px;color:var(--ac-sub);padding:16px 0;}
.ac-insight-warn{font-size:11px;background:rgba(220,38,38,0.08);border:1px solid rgba(220,38,38,0.2);color:var(--ac-red);padding:8px 12px;margin-top:14px;line-height:1.5;}
.ac-insight-tip{font-size:11px;background:rgba(22,163,74,0.07);border:1px solid rgba(22,163,74,0.2);color:var(--ac-green);padding:8px 12px;margin-top:14px;line-height:1.5;}
@media(max-width:1000px){.ac-insights-grid{grid-template-columns:1fr;}.ac-insight-card{border-right:none;border-bottom:1px solid var(--ac-border);}}
/* Chase: Relationship bars */
.ac-rel-bar-wrap{margin-top:16px;}
.ac-rel-bar{display:flex;height:10px;overflow:hidden;background:var(--ac-border);gap:2px;}
.ac-rel-bar-seg{height:100%;transition:width 0.5s ease;min-width:3px;}
.ac-rel-legend{display:flex;flex-direction:column;gap:8px;margin-top:14px;}
.ac-rel-legend-item{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--ac-text);}
.ac-rel-legend-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;}
.ac-rel-legend-item strong{font-weight:700;margin-left:auto;}
.ac-split-bar{display:flex;height:8px;overflow:hidden;background:var(--ac-border);}
.ac-split-bar-in{background:var(--ac-green);transition:flex 0.5s;}
.ac-split-bar-out{background:var(--ac-red);transition:flex 0.5s;}
.ac-split-labels{display:flex;justify-content:space-between;margin-top:6px;}
.ac-split-lbl{font-size:11px;font-weight:700;}
.ac-split-lbl--in{color:var(--ac-green);}
.ac-split-lbl--out{color:var(--ac-red);}
/* Amex: Spending Focus */
.ac-amex-balance{font-size:36px;font-weight:200;color:var(--ac-text);letter-spacing:-0.02em;margin-bottom:4px;}
.ac-sp-section{margin-bottom:20px;}
.ac-sp-label-row{display:flex;justify-content:space-between;font-size:11px;color:var(--ac-sub);margin-bottom:8px;}
.ac-sp-label-row strong{font-weight:800;font-size:13px;}
.ac-sp-track{height:8px;background:var(--ac-border);overflow:hidden;}
.ac-sp-fill{height:100%;background:linear-gradient(90deg,var(--ac-green) 0%,#fbbf24 60%,var(--ac-red) 100%);background-size:300% 100%;transition:width 0.6s ease;background-position:left;}
.ac-sp-hint{font-size:10px;color:var(--ac-sub);margin-top:6px;}
.ac-amex-stats{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--ac-border);margin-top:auto;}
.ac-amex-stat{padding:12px 8px;text-align:center;border-right:1px solid var(--ac-border);}
.ac-amex-stat:last-child{border-right:none;}
.ac-amex-stat-val{font-size:13px;font-weight:700;color:var(--ac-text);margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.ac-amex-stat-lbl{font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--ac-sub);}
/* Goldman Sachs: Interest Tracker */
.ac-gs-earned{font-size:38px;font-weight:200;color:#4ade80;letter-spacing:-0.03em;margin:12px 0 6px;}
.ac-gs-proj{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);padding:14px;margin-bottom:20px;}
.ac-gs-proj-label{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.35);margin-bottom:8px;}
.ac-gs-proj-val{font-size:22px;font-weight:700;color:#4ade80;}
.ac-gs-proj-val span{font-size:12px;color:rgba(255,255,255,0.35);margin-left:4px;}
.ac-gs-meter-title{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.35);margin-bottom:12px;}
.ac-gs-tier{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.05);}
.ac-gs-tier:last-child{border-bottom:none;}
.ac-gs-tier-icon{font-size:18px;flex-shrink:0;}
.ac-gs-tier-info{flex:1;min-width:0;}
.ac-gs-tier-name{font-size:12px;font-weight:600;color:rgba(255,255,255,0.45);}
.ac-gs-tier--active .ac-gs-tier-name{color:#fff;font-weight:800;}
.ac-gs-tier--done .ac-gs-tier-name{color:rgba(255,255,255,0.25);}
.ac-gs-tier-range{font-size:10px;color:rgba(255,255,255,0.25);}
.ac-gs-tier-badge{font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;background:rgba(74,222,128,0.15);color:#4ade80;padding:3px 9px;border:1px solid rgba(74,222,128,0.3);flex-shrink:0;}
.ac-gs-tier-done{color:#4ade80;font-weight:800;font-size:14px;flex-shrink:0;}
`;

/* ═══ MAIN COMPONENT ═══ */
export default function Accounts({ customerId, userId, onBack }) {
  const navigate = useNavigate();
  const { toasts, toast, remove } = useToasts();

  const [profile, setProfile]           = useState(null);
  const [accounts, setAccounts]         = useState([]);
  const [expandedId, setExpandedId]     = useState(null);
  const [selAccNum, setSelAccNum]        = useState("");
  const [transactions, setTransactions] = useState([]);
  const [txLoading, setTxLoading]       = useState(false);
  const [loading, setLoading]           = useState(false);
  const [txFilter, setTxFilter]         = useState("ALL");
  const [txSearch, setTxSearch]         = useState("");
  const [txPage, setTxPage]             = useState(1);
  const TX_PP = 10;

  const logout = () => { clearSession(); navigate("/login"); };

  const loadAccounts = useCallback(async () => {
    if (!customerId) return [];
    const data = await request(`/api/accounts/customer/${customerId}`);
    const arr = Array.isArray(data) ? data : [];
    setAccounts(arr);
    return arr;
  }, [customerId]);

  const loadProfile = useCallback(async () => {
    if (!userId) return;
    const data = await request(`/api/customers/by-user/${userId}`);
    setProfile(data);
  }, [userId]);

  const loadTransactions = useCallback(async (accNum) => {
    if (!accNum) { setTransactions([]); return; }
    setTxLoading(true);
    try {
      const data = await request(`/api/accounts/${accNum}/transactions`);
      setTransactions(Array.isArray(data) ? data : []);
    } catch (e) { toast.error(e.message); setTransactions([]); }
    finally { setTxLoading(false); }
  }, []);

  const onRefresh = useCallback(async () => {
    await loadAccounts();
    if (selAccNum) await loadTransactions(selAccNum);
  }, [loadAccounts, loadTransactions, selAccNum]);

  useEffect(() => {
    if (!customerId) return;
    Promise.all([loadProfile(), loadAccounts()]).catch(e => toast.error(e.message));
  }, [customerId]);

  const handleCardSelect = (account) => {
    const isSame = expandedId === account.accountId;
    if (isSame) { setExpandedId(null); return; }
    setExpandedId(account.accountId);
    setSelAccNum(account.accountNumber);
    loadTransactions(account.accountNumber);
    setTxPage(1);
  };

  useEffect(() => {
    if (selAccNum) { loadTransactions(selAccNum); setTxPage(1); }
  }, [selAccNum]);

  const totalBalance   = useMemo(() => accounts.reduce((s,a)=>s+toNum(a.balance),0), [accounts]);
  const activeAccounts = useMemo(() => accounts.filter(a=>a.status==="ACTIVE").length, [accounts]);
  const totalCredits   = useMemo(() => transactions.filter(t=>["DEPOSIT","INTEREST"].includes(t.transactionType)).reduce((s,t)=>s+toNum(t.amount),0), [transactions]);
  const totalDebits    = useMemo(() => transactions.filter(t=>["WITHDRAWAL","PAYMENT","TRANSFER","TRAVEL","SIP","FIXED_DEPOSIT","BILL_PAYMENT","INSURANCE","LOAN_EMI"].includes(t.transactionType)).reduce((s,t)=>s+toNum(t.amount),0), [transactions]);

  /* ── Insight memos ── */
  const interestEarned    = useMemo(() => transactions.filter(t=>t.transactionType==="INTEREST").reduce((s,t)=>s+toNum(t.amount),0), [transactions]);
  const interestCount     = useMemo(() => transactions.filter(t=>t.transactionType==="INTEREST").length, [transactions]);
  const savingsAccBalance = useMemo(() => accounts.filter(a=>a.accountType==="SAVINGS").reduce((s,a)=>s+toNum(a.balance),0), [accounts]);
  const currentAccBalance = useMemo(() => accounts.filter(a=>["CURRENT","JOINT"].includes(a.accountType)).reduce((s,a)=>s+toNum(a.balance),0), [accounts]);
  const fixedAccBalance   = useMemo(() => accounts.filter(a=>["FIXED_DEPOSIT","RECURRING_DEPOSIT"].includes(a.accountType)).reduce((s,a)=>s+toNum(a.balance),0), [accounts]);
  const bizAccBalance     = useMemo(() => accounts.filter(a=>a.accountType==="BUSINESS").reduce((s,a)=>s+toNum(a.balance),0), [accounts]);
  const monthlyProjection = useMemo(() => savingsAccBalance>0?(savingsAccBalance*(4.25/100))/12:0, [savingsAccBalance]);

  const filteredTx = useMemo(() => {
    let list = [...transactions];
    if (txFilter!=="ALL") list = list.filter(t=>t.transactionType===txFilter);
    if (txSearch.trim()) {
      const q = txSearch.toLowerCase();
      list = list.filter(t=>(t.description||"").toLowerCase().includes(q)||(t.referenceId||"").toLowerCase().includes(q)||(t.transactionType||"").toLowerCase().includes(q));
    }
    return list;
  }, [transactions, txFilter, txSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredTx.length/TX_PP));
  const pageTx = filteredTx.slice((txPage-1)*TX_PP, txPage*TX_PP);
  const selectedAccount = useMemo(()=>accounts.find(a=>String(a.accountNumber)===String(selAccNum))||accounts[0]||null,[accounts,selAccNum]);

  /* PDF statement export — Chase-style formal bank statement */
  const downloadPdf = async () => {
    if (!selectedAccount) return toast.error("Please expand an account first to generate its statement.");
    setLoading(true);
    try {
      const doc = new jsPDF({ unit: "pt", format: "letter" });
      const pw = doc.internal.pageSize.getWidth();
      const ph = doc.internal.pageSize.getHeight();
      const lm = 36, rm = 36;
      const visTx = Array.isArray(transactions) ? transactions : [];

      const firstDate = visTx.length ? visTx[visTx.length - 1].timestamp : null;
      const lastDate  = visTx.length ? visTx[0].timestamp : null;
      const fmtPeriod = (d) => d ? new Date(d).toLocaleDateString("en-US", { month: "long", day: "2-digit", year: "numeric" }) : "—";
      const periodStr = `${fmtPeriod(firstDate)} through ${fmtPeriod(lastDate || firstDate || new Date())}`;

      const begBal = toNum(selectedAccount.balance) - totalCredits + totalDebits;
      const creditTx = visTx.filter(t => ["DEPOSIT","INTEREST","TRANSFER_IN","CREDIT"].includes(t.transactionType));
      const debitTx  = visTx.filter(t => !["DEPOSIT","INTEREST","TRANSFER_IN","CREDIT"].includes(t.transactionType));

      /* ── White page background ── */
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, pw, ph, "F");

      /* ══════════════════════════════════════════
         HEADER BLOCK (like Chase)
         ══════════════════════════════════════════ */
      /* Bank logo area — top-left */
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(0, 71, 128);           /* Chase-like dark blue */
      doc.text("SILVERSTONE", lm, 36);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(80, 80, 80);
      doc.text("Silverstone Banking, N.A.", lm, 47);
      doc.text("PO Box 659754", lm, 56);
      doc.text("Mumbai, MH 400001", lm, 65);

      /* Period + Account number — top-right */
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(30, 30, 30);
      doc.text(periodStr, pw - rm, 30, { align: "right" });
      doc.setFont("helvetica", "bold");
      doc.text(`Account Number: ${selectedAccount.accountNumber}`, pw - rm, 42, { align: "right" });

      /* Thin horizontal rule under header */
      doc.setDrawColor(0, 71, 128);
      doc.setLineWidth(1.5);
      doc.line(lm, 72, pw - rm, 72);
      doc.setLineWidth(0.4);
      doc.setDrawColor(180, 180, 180);

      /* ── Customer info block (left side) ── */
      const custY = 90;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(20, 20, 20);
      doc.text(profile?.customerName || "Customer Name", lm, custY);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(50, 50, 50);
      const custLines = [
        profile?.addressLine1 || "123 Main Street",
        profile?.city && profile?.state
          ? `${profile.city} ${profile.state}${profile.pinCode ? ` ${profile.pinCode}` : ""}`
          : "Mumbai, MH 400001",
        profile?.country || "INDIA",
      ].filter(Boolean);
      custLines.forEach((l, i) => doc.text(l, lm, custY + 13 + i * 11));

      /* ── Customer Service Info box (right side, like Chase) ── */
      const csBoxX = pw / 2 + 20, csBoxW = pw / 2 - rm - 20, csBoxY = 78;
      doc.setDrawColor(30, 30, 30);
      doc.setLineWidth(1.2);
      doc.rect(csBoxX, csBoxY, csBoxW, 88);
      doc.setLineWidth(0.4);

      /* Header row */
      doc.setFillColor(20, 20, 20);
      doc.rect(csBoxX, csBoxY, csBoxW, 14, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text("CUSTOMER SERVICE INFORMATION", csBoxX + csBoxW / 2, csBoxY + 9.5, { align: "center" });

      const csRow = (label, value, y) => {
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(40, 40, 40);
        doc.text(label, csBoxX + 6, y);
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(20, 20, 20);
        doc.text(value, csBoxX + csBoxW - 6, y, { align: "right" });
      };
      csRow("Web site:", "silverstone.com",   csBoxY + 26);
      csRow("Service Center:", "1-800-422-7338", csBoxY + 38);
      csRow("Hearing Impaired:", "1-800-242-7383", csBoxY + 50);
      csRow("International Calls:", "1-713-262-1679", csBoxY + 62);
      csRow("IFSC Code:", "SLVR0001001",       csBoxY + 74);

      /* ── Thick separator ── */
      const sepY = 178;
      doc.setDrawColor(30, 30, 30);
      doc.setLineWidth(2);
      doc.line(lm, sepY, pw - rm, sepY);
      doc.setLineWidth(0.5);
      doc.setDrawColor(160, 160, 160);

      /* ══════════════════════════════════════════
         ACCOUNT SUMMARY BOX (like Chase "Checking Summary")
         ══════════════════════════════════════════ */
      const sumBoxY = sepY + 12;
      const sumBoxW = 260;

      /* Header label */
      doc.setFillColor(20, 20, 20);
      doc.rect(lm, sumBoxY, sumBoxW, 16, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text(`${(selectedAccount.accountType||"CHECKING").replace(/_/g," ")} SUMMARY`, lm + 6, sumBoxY + 11);

      doc.setDrawColor(30, 30, 30);
      doc.setLineWidth(0.5);

      /* Column headers */
      const sumHdrY = sumBoxY + 28;
      doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(30,30,30);
      doc.text("", lm + 4, sumHdrY);
      doc.text("INSTANCES", lm + sumBoxW - 90, sumHdrY, { align: "right" });
      doc.text("AMOUNT", lm + sumBoxW - 4, sumHdrY, { align: "right" });
      doc.setDrawColor(100, 100, 100); doc.setLineWidth(0.4);
      doc.line(lm, sumHdrY + 3, lm + sumBoxW, sumHdrY + 3);

      const sumRows = [
        { label: "Beginning Balance", instances: "", amount: fmt(begBal), bold: false },
        { label: "Deposits and Additions", instances: String(creditTx.length), amount: fmt(totalCredits), bold: false },
        { label: "Electronic Withdrawals / Debits", instances: String(debitTx.length), amount: fmt(totalDebits), bold: false },
        { label: "Ending Balance", instances: String(visTx.length), amount: fmt(selectedAccount.balance), bold: true },
      ];
      let rowY = sumHdrY + 14;
      sumRows.forEach((r, i) => {
        if (i === sumRows.length - 1) {
          doc.setDrawColor(30,30,30); doc.setLineWidth(0.5);
          doc.line(lm, rowY - 4, lm + sumBoxW, rowY - 4);
        }
        doc.setFont("helvetica", r.bold ? "bold" : "normal"); doc.setFontSize(8); doc.setTextColor(20,20,20);
        doc.text(r.label, lm + 4, rowY);
        if (r.instances) doc.text(r.instances, lm + sumBoxW - 90, rowY, { align: "right" });
        doc.text(r.amount, lm + sumBoxW - 4, rowY, { align: "right" });
        doc.setDrawColor(220, 220, 220); doc.setLineWidth(0.3);
        doc.line(lm, rowY + 4, lm + sumBoxW, rowY + 4);
        rowY += 14;
      });

      doc.setDrawColor(30, 30, 30); doc.setLineWidth(0.5);
      doc.rect(lm, sumBoxY, sumBoxW, rowY - sumBoxY);

      /* ── Monthly service fee note ── */
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(50, 50, 50);
      const noteLines = doc.splitTextToSize(
        `Your monthly service fee was waived because you maintained a balance above the minimum required during the statement period.`,
        sumBoxW
      );
      doc.text(noteLines, lm, rowY + 14);

      /* ══════════════════════════════════════════
         DEPOSIT AND ADDITIONS SECTION
         ══════════════════════════════════════════ */
      let curY = rowY + 14 + noteLines.length * 9 + 16;

      const drawSectionHeader = (title, y) => {
        doc.setDrawColor(30, 30, 30); doc.setLineWidth(1.2);
        doc.rect(lm, y, pw - lm - rm, 16);
        doc.setFillColor(240, 240, 240);
        doc.rect(lm, y, pw - lm - rm, 16, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(20, 20, 20);
        doc.text(title, lm + 6, y + 11);
        doc.setLineWidth(0.5); doc.setDrawColor(180, 180, 180);
      };

      const drawTxTable = (rows, startY) => {
        if (!rows.length) {
          doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(100, 100, 100);
          doc.text("No transactions in this category.", lm + 4, startY + 12);
          return startY + 24;
        }
        /* Column header */
        const hdrY = startY + 14;
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(30, 30, 30);
        doc.text("DATE", lm + 4, hdrY);
        doc.text("DESCRIPTION", lm + 60, hdrY);
        doc.text("AMOUNT", pw - rm - 4, hdrY, { align: "right" });
        doc.setDrawColor(30, 30, 30); doc.setLineWidth(0.5);
        doc.line(lm, hdrY + 3, pw - rm, hdrY + 3);

        let ty = hdrY + 14;
        rows.forEach((t, i) => {
          if (i % 2 === 1) {
            doc.setFillColor(248, 248, 248);
            doc.rect(lm, ty - 9, pw - lm - rm, 13, "F");
          }
          const d = t.timestamp ? new Date(t.timestamp).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit" }) : "—";
          const desc = (t.description || t.transactionType || "—").replace(/_/g, " ");
          const amt = toNum(t.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 });
          const isCredit = ["DEPOSIT","INTEREST","TRANSFER_IN","CREDIT"].includes(t.transactionType);

          doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(30, 30, 30);
          doc.text(d, lm + 4, ty);
          doc.text(doc.splitTextToSize(desc, pw - lm - rm - 120)[0], lm + 60, ty);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(...(isCredit ? [21, 128, 61] : [180, 30, 30]));
          doc.text(`$${amt}`, pw - rm - 4, ty, { align: "right" });
          doc.setTextColor(30, 30, 30);
          doc.setDrawColor(210, 210, 210); doc.setLineWidth(0.25);
          doc.line(lm, ty + 4, pw - rm, ty + 4);
          ty += 13;
        });

        /* Total row */
        const totalAmt = rows.reduce((sum, t) => sum + toNum(t.amount), 0);
        doc.setDrawColor(30, 30, 30); doc.setLineWidth(0.5);
        doc.line(lm, ty - 4, pw - rm, ty - 4);
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(20, 20, 20);
        doc.text(`Total ${rows[0] && ["DEPOSIT","INTEREST","TRANSFER_IN","CREDIT"].includes(rows[0].transactionType) ? "Deposits and Additions" : "Electronic Withdrawals"}`, lm + 4, ty + 8);
        doc.text(`$${totalAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, pw - rm - 4, ty + 8, { align: "right" });
        doc.line(lm, ty + 14, pw - rm, ty + 14);
        return ty + 22;
      };

      /* Page break helper */
      const checkPageBreak = (y, needed = 80) => {
        if (y + needed > ph - 50) {
          doc.addPage();
          doc.setFillColor(255, 255, 255);
          doc.rect(0, 0, pw, ph, "F");
          return 40;
        }
        return y;
      };

      curY = checkPageBreak(curY, 120);
      drawSectionHeader("DEPOSIT AND ADDITIONS", curY);
      curY = drawTxTable(creditTx, curY + 16);

      curY = checkPageBreak(curY + 12, 120);
      drawSectionHeader("ELECTRONIC WITHDRAWALS / DEBITS", curY);
      curY = drawTxTable(debitTx, curY + 16);

      /* ── Daily Ending Balance section ── */
      curY = checkPageBreak(curY + 16, 120);
      drawSectionHeader("DAILY ENDING BALANCE", curY);
      curY += 16;

      const byDay = {};
      visTx.forEach(t => {
        if (!t.timestamp) return;
        const day = new Date(t.timestamp).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" });
        byDay[day] = toNum(t.amount);
      });

      const debHdrY = curY + 14;
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(30,30,30);
      doc.text("DATE", lm + 4, debHdrY);
      doc.text("AMOUNT", lm + 180, debHdrY);
      doc.setDrawColor(30, 30, 30); doc.setLineWidth(0.5);
      doc.line(lm, debHdrY + 3, lm + 280, debHdrY + 3);

      let debY = debHdrY + 14;

      /* Show opener + closer */
      [
        { date: fmtPeriod(firstDate || new Date()), amount: fmt(begBal) },
        { date: fmtPeriod(lastDate  || new Date()), amount: fmt(selectedAccount.balance) },
      ].forEach(r => {
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(20,20,20);
        doc.text(r.date, lm + 4, debY);
        doc.text(r.amount, lm + 180, debY);
        doc.setDrawColor(220,220,220); doc.setLineWidth(0.25);
        doc.line(lm, debY + 4, lm + 280, debY + 4);
        debY += 13;
      });

      /* ── Footer on every page ── */
      const pageCount = doc.internal.getNumberOfPages();
      for (let p = 1; p <= pageCount; p++) {
        doc.setPage(p);
        doc.setDrawColor(30, 30, 30); doc.setLineWidth(1);
        doc.line(lm, ph - 36, pw - rm, ph - 36);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(80, 80, 80);
        doc.text(
          "Silverstone Banking, N.A.  ·  100 Banking Plaza, Mumbai 400001  ·  1-800-422-7338  ·  silverstone.com",
          pw / 2, ph - 24, { align: "center" }
        );
        doc.text(
          "This statement is computer-generated and does not require a signature.  ·  " +
          `Page ${p} of ${pageCount}`,
          pw / 2, ph - 13, { align: "center" }
        );
      }

      doc.save(`silverstone-statement-${String(selectedAccount.accountNumber).slice(-6)}-${new Date().toISOString().slice(0,10)}.pdf`);
      toast.success("Statement downloaded successfully!");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  /* Email statement via backend */
  const emailStatement = async () => {
    if (!selectedAccount) return toast.error("Please expand an account first.");
    setLoading(true);
    try {
      await request(`/api/accounts/${selectedAccount.accountId}/email-statement`, "POST");
      toast.success("Statement emailed to your registered email address!");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const scrollToQA = (tabId) => {
    setTimeout(()=>{
      document.getElementById(`acqa-${tabId}`)?.click();
      document.querySelector(".ac-qa-wrap")?.scrollIntoView({behavior:"smooth",block:"center"});
    }, 100);
  };

  return (
    <div className="ac-shell">
      <style>{CSS}</style>
      <ToastStack toasts={toasts} remove={remove} />
      <Navbar activeTab="accounts" onLogout={logout} />

      {/* ── HERO ── */}
      <div className="ac-hero" style={{ "--page-accent": "#3b82f6" }}>
        <div className="ac-hero-eye">Account Workspace</div>
        <h1 className="ac-hero-title">
          {profile?.customerName ? `${profile.customerName}'s Accounts` : "Your Accounts"}
        </h1>
        <p className="ac-hero-sub">
          Balances, transaction history, statements and full banking controls — all in one place.
        </p>
        <div className="ac-hero-stats">
          <div><div className="ac-hero-stat-val">{fmt(totalBalance)}</div><div className="ac-hero-stat-lbl">Total Net Balance</div></div>
          <div><div className="ac-hero-stat-val">{accounts.length}</div><div className="ac-hero-stat-lbl">Linked Accounts</div></div>
          <div><div className="ac-hero-stat-val">{activeAccounts}</div><div className="ac-hero-stat-lbl">Active Accounts</div></div>
          {selAccNum&&(<div><div className="ac-hero-stat-val">{transactions.length}</div><div className="ac-hero-stat-lbl">Transactions</div></div>)}
        </div>
        <div className="ac-hero-actions">
          <button className="ac-hero-btn ac-hero-btn--solid" onClick={downloadPdf} disabled={loading||!selectedAccount}>
            {loading?"Generating PDF…":"Download Statement"}
          </button>
          <button className="ac-hero-btn" onClick={emailStatement} disabled={loading||!selectedAccount}>
            {loading?"Sending…":"Email Statement"}
          </button>
          <button className="ac-hero-btn" onClick={()=>navigate("/transfer")}>Transfer Money</button>
          <button className="ac-hero-btn" onClick={()=>navigate("/payees")}>Manage Payees</button>
          {onBack&&<button className="ac-hero-btn" onClick={onBack}>← Dashboard</button>}
        </div>
      </div>

      {/* ── SECTION 1: Account Cards ── */}
      <div className="ac-section">
        <div className="ac-section-eye">Account Summary</div>
        <h2 className="ac-section-title">Your Linked Accounts</h2>
        <p className="ac-section-sub">Click any account to expand details and take quick actions. Balances update in real-time.</p>

        {selectedAccount&&(
          <div className="ac-balance-strip">
            <div className="ac-bs-item"><div className="ac-bs-label">Available Balance</div><div className="ac-bs-val">{fmt(selectedAccount.balance)}</div></div>
            <div className="ac-bs-item"><div className="ac-bs-label">Credits — Selected</div><div className="ac-bs-val ac-bs-val--green">+{fmt(totalCredits)}</div></div>
            <div className="ac-bs-item"><div className="ac-bs-label">Debits — Selected</div><div className="ac-bs-val ac-bs-val--red">\u2212{fmt(totalDebits)}</div></div>
            <div className="ac-bs-item"><div className="ac-bs-label">Total Net Worth</div><div className="ac-bs-val">{fmt(totalBalance)}</div></div>
          </div>
        )}

        {accounts.length===0?(
          <div style={{textAlign:"center",padding:"48px 24px",color:"var(--ac-sub)",background:"var(--ac-card)",border:"1px solid var(--ac-border)"}}>
            <div style={{fontSize:32,marginBottom:12}}>🏦</div>
            <div style={{fontWeight:700,marginBottom:8}}>No accounts found</div>
            <div>Use Quick Actions below to open your first account.</div>
          </div>
        ):(
          <div className="ac-cards-grid">
            {accounts.map(acc=>(
              <AccountCard
                key={acc.accountId}
                account={acc}
                allTransactions={String(acc.accountNumber)===String(selAccNum)?transactions:[]}
                txLoading={txLoading&&String(acc.accountNumber)===String(selAccNum)}
                isExpanded={expandedId===acc.accountId}
                onSelect={()=>handleCardSelect(acc)}
                onDeposit={a=>{setSelAccNum(a.accountNumber);scrollToQA("deposit");}}
                onWithdraw={a=>{setSelAccNum(a.accountNumber);scrollToQA("withdraw");}}
                onTransfer={a=>{setSelAccNum(a.accountNumber);scrollToQA("transfer");}}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── SECTION 2: Financial Insights (Chase + Amex + Goldman) ── */}
      <div className="ac-section">
        <div className="ac-section-eye">Financial Intelligence</div>
        <h2 className="ac-section-title">Relationship · Spending · Interest Insights</h2>
        <p className="ac-section-sub">
          Chase-style relationship view &middot; Amex spending focus &middot; Goldman Marcus interest tracker
          {!selectedAccount && " — expand an account above to unlock full insights"}
        </p>
        <FinancialInsights
          selectedAccount={selectedAccount}
          totalBalance={totalBalance}
          totalCredits={totalCredits}
          totalDebits={totalDebits}
          interestEarned={interestEarned}
          interestCount={interestCount}
          savingsBalance={savingsAccBalance}
          currentBalance={currentAccBalance}
          fixedBalance={fixedAccBalance}
          businessBalance={bizAccBalance}
          accounts={accounts}
          monthlyProjection={monthlyProjection}
        />
      </div>

      {/* ── SECTION 3: Transaction History ── */}
      <div className="ac-section ac-section--alt">
        <div className="ac-section-eye">Transaction History</div>
        <h2 className="ac-section-title">Activity Feed</h2>
        <p className="ac-section-sub">Full searchable, filterable transaction history for any account. Select below to switch accounts.</p>

        <div className="ac-tx-acc-sel">
          {accounts.map(acc=>(
            <button key={acc.accountId} className={`ac-tx-acc-chip${String(acc.accountNumber)===String(selAccNum)?" active":""}`} onClick={()=>setSelAccNum(String(acc.accountNumber))}>
              {maskAccNum(acc.accountNumber)} · {(acc.accountType||"").replace(/_/g," ")}
            </button>
          ))}
        </div>

        <div className="ac-tx-toolbar">
          <div className="ac-tx-filter">
            {["ALL","DEPOSIT","WITHDRAWAL","TRANSFER","PAYMENT","INTEREST"].map(f=>(
              <button key={f} className={`ac-tx-filter-btn${txFilter===f?" active":""}`} onClick={()=>{setTxFilter(f);setTxPage(1);}}>
                {f==="ALL"?"All":f.replace(/_/g," ")}
              </button>
            ))}
          </div>
          <input className="ac-tx-search" placeholder="Search description, reference ID…" value={txSearch} onChange={e=>{setTxSearch(e.target.value);setTxPage(1);}}/>
        </div>

        <div className="ac-table-wrap">
          {txLoading?(
            <div className="ac-table-empty">Loading transactions…</div>
          ):pageTx.length===0?(
            <div className="ac-table-empty">
              <div style={{fontSize:28,marginBottom:10}}>📄</div>
              {selAccNum?"No transactions match your filter.":"Select an account above to view transactions."}
            </div>
          ):(
            <table className="ac-table">
              <thead>
                <tr>
                  <th>Date</th><th>Description</th><th>Reference</th><th>Type</th>
                  <th style={{textAlign:"right"}}>Amount</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pageTx.map((tx,i)=>{
                  const isC=["DEPOSIT","INTEREST"].includes(tx.transactionType);
                  const isD=["WITHDRAWAL","PAYMENT"].includes(tx.transactionType);
                  const aC=isC?"ac-tx-amt-pos":isD?"ac-tx-amt-neg":"ac-tx-amt-neu";
                  const st=(tx.transactionStatus||"").toUpperCase();
                  const sc=st==="COMPLETED"?"ac-tx-status--completed":st==="PENDING"?"ac-tx-status--pending":st==="FAILED"?"ac-tx-status--failed":"ac-tx-status--completed";
                  return(
                    <tr key={tx.referenceId||i}>
                      <td style={{whiteSpace:"nowrap",color:"var(--ac-sub)",fontSize:12}}>{fmtDate(tx.timestamp)}</td>
                      <td>{tx.description||"—"}</td>
                      <td style={{fontFamily:"monospace",fontSize:11,color:"var(--ac-sub)"}}>{tx.referenceId||"—"}</td>
                      <td><span style={{fontSize:9,fontWeight:800,letterSpacing:"0.1em",textTransform:"uppercase",color:"var(--ac-sub)"}}>{(tx.transactionType||"—").replace(/_/g," ")}</span></td>
                      <td style={{textAlign:"right"}}><span className={aC}>{isC?"+":isD?"\u2212":""}{fmt(Math.abs(toNum(tx.amount)))}</span></td>
                      <td><span className={`ac-tx-status ${sc}`}>{tx.transactionStatus||"Posted"}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {filteredTx.length>TX_PP&&(
          <div className="ac-pagination">
            <button className="ac-page-btn" onClick={()=>setTxPage(p=>Math.max(1,p-1))} disabled={txPage===1}>← Prev</button>
            {Array.from({length:Math.min(totalPages,7)},(_,i)=>{
              const pg=totalPages<=7?i+1:txPage<=4?i+1:txPage+i-3>totalPages?totalPages-6+i:txPage+i-3;
              return pg>0&&pg<=totalPages?(<button key={pg} className={`ac-page-btn${txPage===pg?" active":""}`} onClick={()=>setTxPage(pg)}>{pg}</button>):null;
            })}
            <button className="ac-page-btn" onClick={()=>setTxPage(p=>Math.min(totalPages,p+1))} disabled={txPage===totalPages}>Next →</button>
            <span className="ac-page-info">{filteredTx.length} records</span>
          </div>
        )}
      </div>

      {/* ── SECTION 3: Quick Actions + Profile ── */}
      <div className="ac-section">
        <div className="ac-2col">
          <div>
            <div className="ac-section-eye">Banking Operations</div>
            <h2 className="ac-section-title">Quick Actions</h2>
            <p className="ac-section-sub" style={{marginBottom:24}}>Deposit, withdraw, transfer, or open a new account without leaving this workspace.</p>
            <QuickActions accounts={accounts} userId={userId} customerId={customerId} toast={toast} onRefresh={onRefresh}/>
          </div>
          <div>
            <div className="ac-section-eye">Customer Profile</div>
            <h2 className="ac-section-title">KYC & Profile Details</h2>
            <p className="ac-section-sub" style={{marginBottom:24}}>Your registered information on file with Silverstone Banking N.A.</p>
            {profile?(
              <div>
                <div className="ac-info-row">
                  {[["Full Name",profile.customerName],["Email",profile.email],["Phone",profile.phoneNumber||profile.mobile],["Customer ID",profile.customerId?`#${profile.customerId}`:"—"],["KYC Status",profile.kycStatus||profile.kyc||"Verified"],["Account Type",profile.customerType||"Individual"]].filter(([,v])=>v).map(([label,val])=>(
                    <div key={label} className="ac-info-chip">
                      <div className="ac-info-chip-label">{label}</div>
                      <div className="ac-info-chip-val">{String(val)}</div>
                    </div>
                  ))}
                </div>
                <div className="ac-table-wrap">
                  <table className="ac-table">
                    <thead><tr><th>Field</th><th>Value</th></tr></thead>
                    <tbody>
                      {Object.entries(profile).filter(([,v])=>v!==null&&v!==undefined&&v!=="").map(([k,v])=>(
                        <tr key={k}>
                          <td style={{fontWeight:600,textTransform:"capitalize",fontSize:12,color:"var(--ac-sub)"}}>{k.replace(/([A-Z])/g," $1").trim()}</td>
                          <td style={{fontSize:12}}>{String(v)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ):(
              <div style={{color:"var(--ac-sub)",textAlign:"center",padding:32,background:"var(--ac-card)",border:"1px solid var(--ac-border)"}}>Loading profile…</div>
            )}
          </div>
        </div>
      </div>

      {/* ── Upgrade Banner ── */}
      <div className="ac-upgrade">
        <div>
          <div className="ac-upgrade-label">Silverstone Premier</div>
          <div className="ac-upgrade-title">Unlock a 4.25% APY High-Yield Savings Account today.</div>
        </div>
        <div className="ac-upgrade-btns">
          <button className="ac-upgrade-btn" onClick={()=>toast.info("Contact your branch to open a Premier Savings account.")}>Open Savings Account</button>
          <button className="ac-upgrade-btn ghost" onClick={()=>navigate("/premier")}>Explore Premier Hub</button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
