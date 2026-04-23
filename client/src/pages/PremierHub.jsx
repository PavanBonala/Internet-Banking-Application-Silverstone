import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { clearSession, getSession } from "../utils/auth";
import { saveAlert } from "../utils/alerts";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function request(path, method = "GET", body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const contentType = response.headers.get("content-type") || "";
  let data;
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }
  if (!response.ok) {
    const message = typeof data === "string" ? data : data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data;
}

/* ── live free APIs ── */
const COIN_API = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,ripple&vs_currencies=usd&include_24hr_change=true";
const NEWS_API = "https://min-api.cryptocompare.com/data/v2/news/?lang=EN&sortOrder=popular";

/* ── Inline SVG icons (replacing emojis) ── */
const SvgIcon = ({ d, color = "#64748b", size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const icons = {
  dashboard: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4",
  accounts: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  cards: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
  payments: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  investments: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
  loans: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0V15",
  insurance: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  sip: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  fixedDeposits: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
  travel: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  star: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z",
  doc: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  send: "M12 19l9 2-9-18-9 18 9-2zm0 0v-8",
  chart: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
};

const modules = [
  { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: icons.dashboard, desc: "Full overview of accounts, transactions, and portfolio." },
  { key: "accounts", label: "Accounts", path: "/accounts", icon: icons.accounts, desc: "Checking, savings, and transaction history." },
  { key: "cards", label: "Cards", path: "/cards", icon: icons.cards, desc: "Credit, debit, and premium card management." },
  { key: "payments", label: "Pay & Transfer", path: "/payments", icon: icons.payments, desc: "Bill payments, scheduled transfers, and autopay." },
  { key: "investments", label: "Investments", path: "/investments", icon: icons.investments, desc: "Stocks, ETFs, bonds, and crypto portfolio." },
  { key: "loans", label: "Loans", path: "/loans", icon: icons.loans, desc: "Personal, home, auto, and business loans." },
  { key: "insurance", label: "Insurance", path: "/insurance", icon: icons.insurance, desc: "Life, health, travel, and specialty coverage." },
  { key: "sip", label: "SIP", path: "/sip", icon: icons.sip, desc: "Systematic investment plans and goal tracking." },
  { key: "fixedDeposits", label: "Fixed Deposits", path: "/fixed-deposits", icon: icons.fixedDeposits, desc: "Term deposits with guaranteed returns." },
  { key: "travel", label: "Travel", path: "/travel", icon: icons.travel, desc: "Curated travel offers and booking." },
];

export default function PremierHub() {
  const navigate = useNavigate();
  const session = getSession();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  const userId = Number(session.userId);
  const logout = () => { clearSession(); navigate("/login"); };

  /* ── backend state ── */
  const [profile, setProfile] = useState(null);
  const [customerId, setCustomerId] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [nominees, setNominees] = useState([]);
  const [loanProfile, setLoanProfile] = useState(null);
  const [loans, setLoans] = useState([]);
  const [investmentPortfolio, setInvestmentPortfolio] = useState(null);
  const [message, setMessage] = useState("");

  /* ── issued cards ── */
  const [issuedCards, setIssuedCards] = useState([]);
  const [cardMsg, setCardMsg] = useState("");

  /* ── form state ── */
  const [accountType, setAccountType] = useState("SAVINGS");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [receiverAccountNumber, setReceiverAccountNumber] = useState("");
  const [password, setPassword] = useState("");

  /* ── separate form state per action ── */
  const [depositForm, setDepositForm]   = useState({ accountId: "", amount: "" });
  const [withdrawForm, setWithdrawForm] = useState({ accountId: "", amount: "", password: "" });
  const [transferForm, setTransferForm] = useState({ senderAccountNumber: "", receiverAccountNumber: "", amount: "", password: "" });

  /* ── toast notifications ── */
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t));
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 320);
    }, 4200);
  };

  /* ── live market state ── */
  const [crypto, setCrypto] = useState(null);
  const [news, setNews] = useState([]);

  const toNumber = (value) => { const n = Number(value); return Number.isFinite(n) ? n : 0; };

  /* ── backend data loaders ── */
  const loadProfile = async () => {
    const data = await request(`/api/customers/by-user/${userId}`);
    setProfile(data);
    setCustomerId(String(data.customerId));
    return data.customerId;
  };

  const loadAccounts = async () => {
    const data = await request(`/api/accounts/customer/${customerId}`);
    setAccounts(data);
    if (Array.isArray(data) && data.length > 0) {
      if (!accountId) setAccountId(String(data[0].accountId || ""));
      if (!accountNumber) setAccountNumber(String(data[0].accountNumber || ""));
    }
  };

  const loadBeneficiaries = async () => { setBeneficiaries(await request(`/api/beneficiaries/customer/${customerId}`)); };
  const loadNominees = async () => { setNominees(await request(`/api/nominees/${customerId}`)); };
  const loadLoans = async () => { setLoans(await request(`/api/loans/${customerId}`)); };
  const loadLoanProfile = async () => { setLoanProfile(await request(`/api/loans/credit-profile/${customerId}`)); };
  const loadInvestmentPortfolio = async () => { setInvestmentPortfolio(await request(`/api/investments/${customerId}`)); };
  const loadTransactions = async () => { setTransactions(await request(`/api/accounts/${accountNumber}/transactions`)); };

  const loadIssuedCards = async () => {
    if (!customerId) return;
    try {
      const data = await request(`/api/cards/${customerId}`);
      setIssuedCards(Array.isArray(data) ? data : []);
    } catch { setIssuedCards([]); }
  };

  const activateCard = async (cardId) => {
    try {
      await request(`/api/cards/${cardId}/activate`, "POST");
      setCardMsg("✓ Card activated.");
      await loadIssuedCards();
    } catch (err) { setCardMsg(err.message); }
  };

  const blockCard = async (cardId) => {
    try {
      await request(`/api/cards/${cardId}/block`, "POST");
      setCardMsg("Card blocked.");
      await loadIssuedCards();
    } catch (err) { setCardMsg(err.message); }
  };

  useEffect(() => { loadProfile().catch(e => setMessage(e.message)); }, []);
  useEffect(() => {
    if (customerId) {
      loadAccounts().catch(e => setMessage(e.message));
      loadBeneficiaries().catch(e => setMessage(e.message));
      loadNominees().catch(e => setMessage(e.message));
      loadLoans().catch(e => setMessage(e.message));
      loadLoanProfile().catch(e => setMessage(e.message));
      loadInvestmentPortfolio().catch(e => setMessage(e.message));
      loadIssuedCards().catch(e => setMessage(e.message));
    }
  }, [customerId]);
  useEffect(() => { if (accountNumber) loadTransactions().catch(e => setMessage(e.message)); }, [accountNumber]);

  /* ── live market data ── */
  useEffect(() => {
    const fetchCrypto = async () => { try { const r = await fetch(COIN_API); if (r.ok) setCrypto(await r.json()); } catch {} };
    const fetchNews = async () => { try { const r = await fetch(NEWS_API); if (r.ok) { const d = await r.json(); setNews((d.Data || []).slice(0, 4)); } } catch {} };
    fetchCrypto(); fetchNews();
    const iv = setInterval(fetchCrypto, 30000);
    return () => clearInterval(iv);
  }, []);

  /* ── actions ── */
  const openAccount = async () => { try { await request("/api/accounts", "POST", { customerId, accountType, initialDeposit: 0 }); await loadAccounts(); setMessage("Account created"); } catch (e) { setMessage(e.message); } };
  const deposit = async () => {
    try {
      await request(`/api/accounts/${depositForm.accountId}/deposit`, "POST", { amount: Number(depositForm.amount) });
      await loadAccounts();
      const msg = `₹${Number(depositForm.amount).toLocaleString("en-IN")} deposited successfully.`;
      addToast(msg, "success");
      saveAlert({ type: "success", title: "Deposit Successful", body: msg });
      setDepositForm({ accountId: "", amount: "" });
    } catch (e) {
      addToast(e.message, "error");
      saveAlert({ type: "error", title: "Deposit Failed", body: e.message });
    }
  };
  const withdraw = async () => {
    try {
      await request(`/api/accounts/${withdrawForm.accountId}/withdraw`, "POST", { userId, password: withdrawForm.password, amount: Number(withdrawForm.amount) });
      await loadAccounts();
      const msg = `₹${Number(withdrawForm.amount).toLocaleString("en-IN")} withdrawn successfully.`;
      addToast(msg, "success");
      saveAlert({ type: "success", title: "Withdrawal Successful", body: msg });
      setWithdrawForm({ accountId: "", amount: "", password: "" });
    } catch (e) {
      addToast(e.message, "error");
      saveAlert({ type: "error", title: "Withdrawal Failed", body: e.message });
    }
  };
  const transfer = async () => {
    try {
      await request("/api/accounts/transfer", "POST", { userId, password: transferForm.password, senderAccountNumber: transferForm.senderAccountNumber, receiverAccountNumber: transferForm.receiverAccountNumber, amount: Number(transferForm.amount) });
      await loadAccounts();
      const msg = `₹${Number(transferForm.amount).toLocaleString("en-IN")} transferred to ${transferForm.receiverAccountNumber}.`;
      addToast(msg, "success");
      saveAlert({ type: "success", title: "Transfer Successful", body: msg });
      setTransferForm({ senderAccountNumber: "", receiverAccountNumber: "", amount: "", password: "" });
    } catch (e) {
      addToast(e.message, "error");
      saveAlert({ type: "error", title: "Transfer Failed", body: e.message });
    }
  };

  /* ── computed ── */
  const totalBalance = useMemo(() => accounts.reduce((s, a) => s + toNumber(a.balance), 0), [accounts]);
  const transactionStats = useMemo(() => transactions.reduce((acc, txn) => {
    const type = String(txn.transactionType || "").toUpperCase();
    const mag = Math.abs(toNumber(txn.amount));
    const SPEND_TYPES = ["WITHDRAWAL", "PAYMENT", "TRAVEL", "SIP", "FIXED_DEPOSIT", "BILL_PAYMENT", "INSURANCE", "LOAN_EMI"];
    if (SPEND_TYPES.includes(type)) acc.withdrawals += mag;
    else if (["DEPOSIT", "INTEREST"].includes(type)) acc.deposits += mag;
    else if (type === "TRANSFER") acc.transfers += mag;
    return acc;
  }, { deposits: 0, withdrawals: 0, transfers: 0 }), [transactions]);
  const recentTransactions = useMemo(() => (Array.isArray(transactions) ? transactions.slice(0, 8) : []), [transactions]);
  const investmentSummary = useMemo(() => investmentPortfolio ? `${investmentPortfolio.holdings?.length || 0} holding(s), gain/loss: ${investmentPortfolio.gainLoss}` : "No portfolio loaded.", [investmentPortfolio]);

  const formatPrice = (n) => n ? `$${Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}` : "—";
  const formatChange = (n) => n ? `${n > 0 ? "+" : ""}${Number(n).toFixed(2)}%` : "—";

  return (
    <div className="home-shell premier-hub-shell">
      <style>{`
        /* ── Premier Hub: dark Navbar on light page ── */
        .premier-hub-shell .workspace-nav {
          background: #0A0E17; border-bottom: 1px solid rgba(255,255,255,0.08); color: #fff;
        }
        .premier-hub-shell .workspace-nav-brand,
        .premier-hub-shell .workspace-nav-brand strong { color: #fff; }
        .premier-hub-shell .workspace-brand-meta { color: rgba(255,255,255,0.4); }
        .premier-hub-shell .workspace-nav-mark { color: rgba(255,255,255,0.5); }
        .premier-hub-shell .workspace-icon-btn,
        .premier-hub-shell .workspace-signout {
          background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.12); color: #ccc;
        }
        .premier-hub-shell .workspace-icon-btn:hover,
        .premier-hub-shell .workspace-signout:hover {
          background: #fff; color: #000; border-color: #fff;
        }
        .premier-hub-shell .workspace-nav-tabs { border-top-color: rgba(255,255,255,0.06); }
        .premier-hub-shell .workspace-nav-tab { color: rgba(255,255,255,0.45); }
        .premier-hub-shell .workspace-nav-tab:hover { color: #fff; }
        .premier-hub-shell .workspace-nav-tab.is-active { color: #fff; border-bottom-color: #fff; }
        .premier-hub-shell .workspace-subnav { border-top-color: rgba(255,255,255,0.04); }
        .premier-hub-shell .workspace-subnav-tab { color: rgba(255,255,255,0.35); }
        .premier-hub-shell .workspace-subnav-tab:hover { color: rgba(255,255,255,0.8); }

        /* ── Light page body ── */
        .premier-hub-shell { background: #F4F5F7; }
        .premier-hub-shell .hero-section,
        .premier-hub-shell .stats-band,
        .premier-hub-shell .editorial-section,
        .premier-hub-shell .home-pulse-grid,
        .premier-hub-shell .insight-banner,
        .premier-hub-shell .mkt-grid,
        .premier-hub-shell .upgrade-banner { display: none !important; }

        /* ── Chase-style boxy layout ── */
        .ph-page { max-width: 1480px; margin: 0 auto; padding: 28px 24px 60px; }

        .ph-main-grid {
          display: grid; grid-template-columns: 1.65fr 0.95fr; gap: 24px;
        }
        @media (max-width: 1100px) { .ph-main-grid { grid-template-columns: 1fr; } }

        .ph-box {
          background: #fff; border: 1.5px solid #D5DAE3; border-radius: 4px;
          padding: 24px 28px; position: relative; overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.04);
          transition: box-shadow 0.3s ease, transform 0.3s ease;
        }
        .ph-box:hover {
          box-shadow: 0 4px 16px rgba(0,0,0,0.1), 0 12px 40px rgba(0,0,0,0.07);
        }
        .ph-box-dark {
          background: linear-gradient(135deg, #0A0E17 0%, #111827 50%, #000 100%);
          border-color: rgba(255,255,255,0.08); color: #fff;
          box-shadow: 0 3px 12px rgba(0,0,0,0.25), 0 12px 48px rgba(0,0,0,0.3);
        }

        .ph-kicker {
          font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase;
          color: #94a3b8; font-weight: 600; margin-bottom: 8px;
        }
        .ph-box-dark .ph-kicker { color: rgba(255,255,255,0.4); }

        .ph-heading { font-size: 18px; font-weight: 700; color: #111; margin: 0 0 4px; }
        .ph-box-dark .ph-heading { color: #fff; }

        .ph-sub { font-size: 13px; color: #64748b; line-height: 1.5; }
        .ph-box-dark .ph-sub { color: rgba(255,255,255,0.45); }

        .ph-big-number {
          font-size: 36px; font-weight: 700; color: #111; letter-spacing: -0.02em;
          margin: 12px 0 4px;
        }
        .ph-box-dark .ph-big-number { color: #fff; }

        /* stat cards row */
        .ph-stat-row {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 20px;
        }
        @media (max-width: 860px) { .ph-stat-row { grid-template-columns: repeat(2, 1fr); } }

        .ph-stat {
          background: #F8F9FB; border: 1.5px solid #D5DAE3; border-radius: 4px;
          padding: 16px; box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .ph-stat-label { font-size: 9px; letter-spacing: 0.18em; text-transform: uppercase; color: #94a3b8; margin-bottom: 6px; }
        .ph-stat-value { font-size: 18px; font-weight: 700; color: #111; }
        .ph-stat-hint { font-size: 11px; color: #94a3b8; margin-top: 3px; }

        .ph-box-dark .ph-stat {
          background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.06);
        }
        .ph-box-dark .ph-stat-value { color: #fff; }

        /* action buttons */
        .ph-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; padding-top: 18px; border-top: 1px solid #E9ECF2; }
        .ph-box-dark .ph-actions { border-top-color: rgba(255,255,255,0.06); }

        .ph-btn {
          display: inline-flex; align-items: center; gap: 6px;
          background: #F4F5F7; border: 1.5px solid #D5DAE3; border-radius: 4px;
          padding: 10px 16px; font-size: 12px; font-weight: 600; color: #334155;
          cursor: pointer; transition: all 0.2s; text-decoration: none;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .ph-btn:hover { background: #111; color: #fff; border-color: #111; transform: translateY(-1px); box-shadow: 0 8px 20px rgba(0,0,0,0.12); }

        .ph-box-dark .ph-btn { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.1); color: #e2e8f0; }
        .ph-box-dark .ph-btn:hover { background: #fff; color: #000; border-color: #fff; }

        /* offers row */
        .ph-offers-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 24px; }
        @media (max-width: 760px) { .ph-offers-row { grid-template-columns: 1fr; } }

        .ph-offer-card {
          background: #fff; border: 1.5px solid #D5DAE3; border-radius: 4px;
          padding: 22px 24px; display: flex; align-items: flex-start; gap: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05); transition: all 0.25s;
        }
        .ph-offer-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); transform: translateY(-2px); }
        .ph-offer-icon {
          width: 48px; height: 48px; border-radius: 4px; flex-shrink: 0;
          background: #F4F5F7; border: 1.5px solid #D5DAE3; display: flex; align-items: center; justify-content: center;
          font-size: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .ph-offer-title { font-size: 14px; font-weight: 700; color: #111; margin-bottom: 4px; }
        .ph-offer-body { font-size: 12px; color: #64748b; line-height: 1.5; }
        .ph-offer-cta { font-size: 12px; font-weight: 600; color: #111; margin-top: 10px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
        .ph-offer-cta:hover { text-decoration: underline; }

        /* transaction table */
        .ph-tx-wrap {
          border: 1.5px solid #D5DAE3; border-radius: 4px; overflow: hidden;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04); margin-top: 18px;
        }
        .ph-tx-head {
          display: grid; grid-template-columns: 100px 1fr 100px 90px 90px; gap: 8px;
          padding: 12px 16px; background: #F8F9FB; border-bottom: 1px solid #E9ECF2;
          font-size: 9px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #94a3b8;
        }
        .ph-tx-row {
          display: grid; grid-template-columns: 100px 1fr 100px 90px 90px; gap: 8px;
          padding: 14px 16px; align-items: center; border-bottom: 1px solid #F2F4F7;
          transition: background 0.15s; cursor: pointer;
        }
        .ph-tx-row:last-child { border-bottom: none; }
        .ph-tx-row:hover { background: #F8F9FB; }
        .ph-tx-date { font-size: 12px; color: #94a3b8; }
        .ph-tx-desc { font-size: 13px; font-weight: 500; color: #334155; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ph-tx-type { font-size: 11px; color: #94a3b8; }
        .ph-tx-amt { font-size: 13px; font-weight: 600; text-align: right; }

        /* sidebar cards */
        .ph-side-stack { display: flex; flex-direction: column; gap: 24px; }

        .ph-account-card {
          position: relative; overflow: hidden; background: linear-gradient(135deg, #0A0E17 0%, #1e293b 50%, #000 100%);
          border: 1.5px solid rgba(255,255,255,0.08); border-radius: 4px; padding: 22px 24px;
          box-shadow: 0 3px 12px rgba(0,0,0,0.25), 0 12px 48px rgba(0,0,0,0.3); color: #fff; transition: all 0.3s;
        }
        .ph-account-card:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.35), 0 18px 60px rgba(0,0,0,0.4); }
        .ph-acct-name { font-size: 13px; color: #cbd5e1; display: flex; align-items: center; gap: 6px; }
        .ph-acct-num { font-size: 10px; letter-spacing: 0.16em; color: #475569; margin-top: 3px; text-transform: uppercase; }
        .ph-acct-bal { font-size: 32px; font-weight: 600; letter-spacing: -0.02em; margin-top: 18px; }
        .ph-acct-change { font-size: 12px; color: #6ee7b7; margin-top: 4px; }

        .ph-sec-row {
          display: flex; align-items: center; justify-content: space-between;
          border: 1.5px solid #D5DAE3; border-radius: 4px; padding: 14px 16px;
          background: #F8F9FB; font-size: 13px; color: #334155;
        }
        .ph-sec-badge {
          font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 999px;
        }
        .ph-sec-on { background: rgba(22,163,74,0.08); color: #16a34a; }
        .ph-sec-off { background: #F4F5F7; color: #94a3b8; }

        .ph-progress-bar { height: 6px; border-radius: 3px; background: #D5DAE3; overflow: hidden; }
        .ph-progress-fill { height: 100%; border-radius: 3px; background: linear-gradient(90deg, #94a3b8, #334155); }

        /* modules grid (smaller in sidebar-ish layout) */
        .ph-modules-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; margin-top: 18px;
        }
        .ph-mod-card {
          background: #fff; border: 1.5px solid #D5DAE3; border-radius: 4px; padding: 20px 18px;
          text-decoration: none; color: inherit; transition: all 0.25s; display: block;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04); position: relative; overflow: hidden;
        }
        .ph-mod-card:hover {
          transform: translateY(-3px); border-color: #bbb;
          box-shadow: 0 4px 16px rgba(0,0,0,0.1);
        }
        .ph-mod-icon { font-size: 24px; margin-bottom: 10px; display: block; }
        .ph-mod-title { font-size: 13px; font-weight: 700; color: #111; margin-bottom: 3px; }
        .ph-mod-desc { font-size: 11px; color: #94a3b8; line-height: 1.4; }

        /* ticker */
        .ph-live-ticker {
          display: flex; background: #fff; border: 1.5px solid #D5DAE3; border-radius: 4px;
          overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.04); margin-bottom: 24px;
        }
        .ph-live-ticker-item {
          flex: 1; padding: 16px 18px; border-right: 1px solid #E9ECF2;
          display: flex; align-items: center; justify-content: space-between;
        }
        .ph-live-ticker-item:last-child { border-right: none; }

        /* news */
        .ph-news-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; margin-top: 18px; }
        .ph-news-item {
          background: #fff; border: 1.5px solid #D5DAE3; border-radius: 4px; overflow: hidden;
          text-decoration: none; color: inherit; transition: all 0.25s;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .ph-news-item:hover { border-color: #bbb; box-shadow: 0 4px 16px rgba(0,0,0,0.1); transform: translateY(-2px); }
        .ph-news-item img { width: 100%; height: 130px; object-fit: cover; }
        .ph-news-body { padding: 14px 16px; }
        .ph-news-src { font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: #94a3b8; margin-bottom: 5px; }
        .ph-news-title { font-size: 13px; font-weight: 600; color: #334155; line-height: 1.4; }

        .premier-hub-shell .site-footer { background: #111 !important; animation: none !important; }

        /* ── Dark Theme ── */
        [data-theme="dark"] .premier-hub-shell { background: #0d0f14; }
        [data-theme="dark"] .ph-box { background: #12151e; border-color: rgba(255,255,255,0.08); }
        [data-theme="dark"] .ph-box .ph-heading { color: #f0f4ff; }
        [data-theme="dark"] .ph-box .ph-sub { color: rgba(255,255,255,0.45); }
        [data-theme="dark"] .ph-box .ph-kicker { color: rgba(255,255,255,0.35); }
        [data-theme="dark"] .ph-box .ph-big-number { color: #f0f4ff; }
        [data-theme="dark"] .ph-box .ph-actions { border-top-color: rgba(255,255,255,0.07); }
        [data-theme="dark"] .ph-box .ph-btn { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.1); color: #dde2f0; }
        [data-theme="dark"] .ph-box .ph-btn:hover { background: #fff; color: #000; border-color: #fff; }
        [data-theme="dark"] .ph-stat { background: #181c27; border-color: rgba(255,255,255,0.07); }
        [data-theme="dark"] .ph-stat-label { color: rgba(255,255,255,0.32); }
        [data-theme="dark"] .ph-box .ph-stat-value { color: #f0f4ff; }
        [data-theme="dark"] .ph-stat-hint { color: rgba(255,255,255,0.28); }
        [data-theme="dark"] .ph-offer-card { background: #12151e; border-color: rgba(255,255,255,0.08); }
        [data-theme="dark"] .ph-offer-title { color: #f0f4ff; }
        [data-theme="dark"] .ph-offer-body { color: rgba(255,255,255,0.45); }
        [data-theme="dark"] .ph-offer-cta { color: #60a5fa; }
        [data-theme="dark"] .ph-offer-icon { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.08); }
        [data-theme="dark"] .ph-tx-wrap { border-color: rgba(255,255,255,0.07); }
        [data-theme="dark"] .ph-tx-head { background: #0d0f14; border-bottom-color: rgba(255,255,255,0.06); color: rgba(255,255,255,0.32); }
        [data-theme="dark"] .ph-tx-row { border-bottom-color: rgba(255,255,255,0.04); }
        [data-theme="dark"] .ph-tx-row:hover { background: rgba(255,255,255,0.03); }
        [data-theme="dark"] .ph-tx-desc { color: #d0d4e8; }
        [data-theme="dark"] .ph-tx-sub { color: rgba(255,255,255,0.32); }
        [data-theme="dark"] .ph-mod-card { background: #12151e; border-color: rgba(255,255,255,0.07); }
        [data-theme="dark"] .ph-mod-title { color: #f0f4ff; }
        [data-theme="dark"] .ph-mod-desc { color: rgba(255,255,255,0.32); }
        [data-theme="dark"] .ph-live-ticker { background: #12151e; border-color: rgba(255,255,255,0.07); }
        [data-theme="dark"] .ph-live-ticker-item { border-right-color: rgba(255,255,255,0.04); }
        [data-theme="dark"] .ph-news-item { background: #12151e; border-color: rgba(255,255,255,0.07); }
        [data-theme="dark"] .ph-news-src { color: rgba(255,255,255,0.28); }
        [data-theme="dark"] .ph-news-title { color: #d0d4e8; }
        [data-theme="dark"] .ph-sec-off { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.32); }
        [data-theme="dark"] .ph-progress-bar { background: rgba(255,255,255,0.1); }

        /* ── Toast notifications ── */
        .ph-toast-wrap {
          position: fixed; top: 22px; right: 22px; z-index: 9999;
          display: flex; flex-direction: column; gap: 10px; pointer-events: none;
          max-width: 360px; width: calc(100vw - 44px);
        }
        .ph-toast {
          display: flex; align-items: flex-start; gap: 12px;
          padding: 14px 18px; border-radius: 0;
          pointer-events: all; cursor: default;
          border: 1.5px solid; font-size: 13px; font-weight: 500;
          font-family: "Plus Jakarta Sans","Manrope","Inter",sans-serif;
          animation: ph-toastIn 0.28s cubic-bezier(.22,1,.36,1) both;
          box-shadow: 0 8px 28px rgba(0,0,0,0.14), 0 2px 8px rgba(0,0,0,0.08);
          line-height: 1.45;
        }
        .ph-toast.leaving { animation: ph-toastOut 0.28s ease both; }
        .ph-toast--success { background: #f0fdf4; border-color: rgba(22,163,74,0.35); color: #14532d; }
        .ph-toast--error   { background: #fef2f2; border-color: rgba(220,38,38,0.35);  color: #7f1d1d; }
        .ph-toast--info    { background: #eff6ff; border-color: rgba(37,99,235,0.28);  color: #1e3a5f; }
        .ph-toast-icon { font-size: 15px; flex-shrink: 0; line-height: 1.3; }
        @keyframes ph-toastIn  { from { opacity:0; transform:translateX(30px) scale(.95); } to { opacity:1; transform:translateX(0) scale(1); } }
        @keyframes ph-toastOut { from { opacity:1; transform:translateX(0);  } to { opacity:0; transform:translateX(30px) scale(.95); } }

        /* ── Action section cards ── */
        .ph-action-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
        @media (max-width: 1100px) { .ph-action-grid { grid-template-columns: 1fr; } }

        .ph-action-box {
          background: #fff; border: 1.5px solid #D5DAE3; border-radius: 4px;
          padding: 26px 26px 22px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        .ph-action-box-header {
          display: flex; align-items: center; gap: 12px; margin-bottom: 20px;
          padding-bottom: 16px; border-bottom: 1.5px solid #E9ECF2;
        }
        .ph-action-box-icon {
          width: 40px; height: 40px; border-radius: 4px; display: flex;
          align-items: center; justify-content: center; flex-shrink: 0;
          font-size: 16px; font-weight: 800;
        }
        .ph-action-box-title { font-size: 15px; font-weight: 700; color: #111; }
        .ph-action-box-sub   { font-size: 12px; color: #64748b; margin-top: 2px; }
        .ph-action-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
        .ph-action-label { font-size: 9px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #94a3b8; }
        .ph-action-input, .ph-action-select {
          padding: 10px 13px; border: 1.5px solid #D5DAE3; background: #F8F9FB;
          color: #111; font-size: 13px; font-family: "Manrope","Inter",sans-serif;
          outline: none; width: 100%; box-sizing: border-box; border-radius: 0;
          transition: border-color 0.15s; -webkit-appearance: none; appearance: none;
        }
        .ph-action-input:focus, .ph-action-select:focus { border-color: #111; }
        .ph-action-input::placeholder { color: #94a3b8; }
        .ph-action-submit {
          width: 100%; padding: 12px; background: #111; color: #fff; border: none;
          font-size: 10px; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase;
          font-family: "Plus Jakarta Sans","Manrope",sans-serif; cursor: pointer;
          margin-top: 8px; transition: opacity 0.15s; border-radius: 0;
        }
        .ph-action-submit:hover:not(:disabled) { opacity: 0.82; }
        .ph-action-submit:disabled { opacity: 0.38; cursor: not-allowed; }
        .ph-action-submit.ph-submit--green { background: #16a34a; }
        .ph-action-submit.ph-submit--blue  { background: #2563eb; }

        [data-theme="dark"] .ph-action-box { background: #12151e; border-color: rgba(255,255,255,0.08); }
        [data-theme="dark"] .ph-action-box-header { border-bottom-color: rgba(255,255,255,0.07); }
        [data-theme="dark"] .ph-action-box-title { color: #f0f4ff; }
        [data-theme="dark"] .ph-action-box-sub   { color: rgba(255,255,255,0.38); }
        [data-theme="dark"] .ph-action-label      { color: rgba(255,255,255,0.28); }
        [data-theme="dark"] .ph-action-input,
        [data-theme="dark"] .ph-action-select     { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.1); color: #f0f4ff; }
        [data-theme="dark"] .ph-action-input::placeholder { color: rgba(255,255,255,0.3); }
        [data-theme="dark"] .ph-toast--success { background: #052e16; border-color: rgba(22,163,74,0.4); color: #6ee7b7; }
        [data-theme="dark"] .ph-toast--error   { background: #450a0a; border-color: rgba(220,38,38,0.4); color: #fca5a5; }
        [data-theme="dark"] .ph-toast--info    { background: #0c1a45; border-color: rgba(37,99,235,0.4); color: #93c5fd; }
      `}</style>

      {/* ── Toast overlay ── */}
      <div className="ph-toast-wrap" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`ph-toast ph-toast--${t.type}${t.leaving ? " leaving" : ""}`}>
            <span className="ph-toast-icon">{t.type === "success" ? "✓" : t.type === "error" ? "✕" : "ℹ"}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      <Navbar activeTab="premier" onLogout={logout} />

      <div className="ph-page">

        {/* ── Onboarding Banner — shown only when user has no accounts ── */}
        {!profile ? null : accounts.length === 0 && (
          <div style={{
            background: "#fff",
            border: "1px solid #e2e6ea",
            borderLeft: "4px solid #111",
            padding: "22px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 18,
            marginBottom: 4,
            boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
              <div style={{ width: 44, height: 44, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "#fff", flexShrink: 0 }}>◉</div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 800, color: "#111", margin: "0 0 5px", letterSpacing: "0.02em" }}>
                  Welcome to Silverstone — complete your account setup
                </p>
                <p style={{ fontSize: 12, color: "#666", margin: 0, lineHeight: 1.6 }}>
                  You have no accounts yet. Open your first account — Savings, Current, Recurring Deposit, or Fixed Deposit. Your request will be reviewed by our admin team within 1 business day.
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate("/onboarding")}
              style={{
                padding: "12px 24px",
                background: "#000",
                color: "#fff",
                border: "none",
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                cursor: "pointer",
                flexShrink: 0,
                whiteSpace: "nowrap",
              }}
            >
              Open First Account →
            </button>
          </div>
        )}

        {/* ── Live Market Ticker ── */}
        {crypto && (
          <div className="ph-live-ticker">
            {[
              { sym: "BTC", data: crypto.bitcoin },
              { sym: "ETH", data: crypto.ethereum },
              { sym: "SOL", data: crypto.solana },
              { sym: "XRP", data: crypto.ripple },
            ].map((c, i) => (
              <div key={i} className="ph-live-ticker-item">
                <div>
                  <p style={{ fontSize: 10, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase" }}>{c.sym}</p>
                  <p style={{ fontSize: 15, fontWeight: 600, color: "#111", marginTop: 2 }}>{formatPrice(c.data?.usd)}</p>
                </div>
                <span style={{
                  fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 4,
                  background: (c.data?.usd_24h_change ?? 0) >= 0 ? "rgba(22,163,74,0.08)" : "rgba(220,38,38,0.08)",
                  color: (c.data?.usd_24h_change ?? 0) >= 0 ? "#16a34a" : "#dc2626",
                }}>
                  {formatChange(c.data?.usd_24h_change)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ── Main 2-column grid ── */}
        <div className="ph-main-grid">

          {/* ── LEFT COLUMN ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* Overview box */}
            <div className="ph-box ph-box-dark">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
                <div>
                  <p className="ph-kicker">◉ Overview</p>
                  <p className="ph-big-number">₹{totalBalance.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
                  <p className="ph-sub">Available relationship balance</p>
                </div>
                <button className="ph-btn" onClick={() => navigate("/accounts")} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#e2e8f0" }}>
                  Hide balance
                </button>
              </div>

              <div className="ph-stat-row">
                <div className="ph-stat">
                  <p className="ph-stat-label">Deposits</p>
                  <p className="ph-stat-value">+₹{transactionStats.deposits.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
                  <p className="ph-stat-hint">this month</p>
                </div>
                <div className="ph-stat">
                  <p className="ph-stat-label">Withdrawals</p>
                  <p className="ph-stat-value">-₹{transactionStats.withdrawals.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
                  <p className="ph-stat-hint">this month</p>
                </div>
                <div className="ph-stat">
                  <p className="ph-stat-label">Accounts</p>
                  <p className="ph-stat-value">{accounts.length}</p>
                  <p className="ph-stat-hint">linked</p>
                </div>
                <div className="ph-stat">
                  <p className="ph-stat-label">Credit Score</p>
                  <p className="ph-stat-value">{loanProfile?.creditScore ?? "N/A"}</p>
                  <p className="ph-stat-hint">last check</p>
                </div>
              </div>

              <div className="ph-actions">
                <button className="ph-btn" onClick={() => navigate("/accounts")}><SvgIcon d={icons.doc} size={14} color="#e2e8f0" /> Statements</button>
                <button className="ph-btn" onClick={() => navigate("/payments")}><SvgIcon d={icons.send} size={14} color="#e2e8f0" /> Transfer Money</button>
                <button className="ph-btn" onClick={() => navigate("/cards")}><SvgIcon d={icons.cards} size={14} color="#e2e8f0" /> Cards</button>
                <button className="ph-btn" onClick={() => navigate("/rewards")}><SvgIcon d={icons.star} size={14} color="#e2e8f0" /> Rewards</button>
              </div>
            </div>

            {/* Offers row */}
            <div className="ph-offers-row">
              <div className="ph-offer-card">
                <div className="ph-offer-icon"><SvgIcon d={icons.shield} size={22} color="#334155" /></div>
                <div>
                  <p className="ph-offer-title">Security Alerts Active</p>
                  <p className="ph-offer-body">Real-time fraud monitoring with anomaly detection across all your accounts.</p>
                  <p className="ph-offer-cta" onClick={() => navigate("/privacy")}>Review settings →</p>
                </div>
              </div>
              <div className="ph-offer-card">
                <div className="ph-offer-icon"><SvgIcon d={icons.star} size={22} color="#334155" /></div>
                <div>
                  <p className="ph-offer-title">Silverstone Offers</p>
                  <p className="ph-offer-body">Add deals, shop and earn cashback on qualifying purchases.</p>
                  <p className="ph-offer-cta" onClick={() => navigate("/rewards")}>Browse offers →</p>
                </div>
              </div>
            </div>

            {/* Transactions box */}
            <div className="ph-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 4 }}>
                <div>
                  <p className="ph-heading">Transactions</p>
                  <p className="ph-sub">Recent activity across your Silverstone accounts.</p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input value={accountNumber} onChange={e => setAccountNumber(e.target.value)} placeholder="Account #" style={{ padding: "8px 12px", border: "1px solid #E2E6EE", borderRadius: 8, fontSize: 12, width: 130, background: "#F8F9FB" }} />
                  <button className="ph-btn" onClick={loadTransactions}>Refresh</button>
                </div>
              </div>

              <div className="ph-tx-wrap">
                <div className="ph-tx-head">
                  <span>Date</span><span>Description</span><span>Type</span><span style={{ textAlign: "right" }}>Amount</span><span style={{ textAlign: "right" }}>Status</span>
                </div>
                {recentTransactions.length > 0 ? recentTransactions.map((txn, i) => {
                  const amt = toNumber(txn.amount ?? txn.transactionAmount);
                  return (
                    <div key={`${txn.transactionId || "t"}-${i}`} className="ph-tx-row">
                      <span className="ph-tx-date">{txn.timestamp ? new Date(txn.timestamp).toLocaleDateString("en-IN") : "-"}</span>
                      <span className="ph-tx-desc">{txn.description || txn.note || "Transaction"}</span>
                      <span className="ph-tx-type">{txn.transactionType || txn.type || "-"}</span>
                      <span className="ph-tx-amt" style={{ color: ["WITHDRAWAL","PAYMENT","TRAVEL","SIP","FIXED_DEPOSIT","BILL_PAYMENT","INSURANCE","LOAN_EMI"].includes((txn.transactionType||"").toUpperCase()) ? "#dc2626" : (txn.transactionType||"").toUpperCase() === "TRANSFER" ? "#60a5fa" : "#16a34a" }}>
                        {["WITHDRAWAL","PAYMENT","TRAVEL","SIP","FIXED_DEPOSIT","BILL_PAYMENT","INSURANCE","LOAN_EMI"].includes((txn.transactionType||"").toUpperCase()) ? "−" : "+"}₹{Math.abs(toNumber(txn.amount)).toLocaleString("en-IN")}
                      </span>
                      <span className="ph-tx-type" style={{ textAlign: "right" }}>{txn.status || "Posted"}</span>
                    </div>
                  );
                }) : (
                  <div style={{ padding: "28px 16px", textAlign: "center", color: "#94a3b8", fontSize: 13 }}>
                    No transactions yet. Enter an account number and refresh.
                  </div>
                )}
              </div>
            </div>

            {/* ── ACTION SECTIONS: Deposit / Withdraw / Transfer ── */}
            <div>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 4 }}>Quick Actions</p>
              <p style={{ fontSize: 18, fontWeight: 700, color: "var(--text-color,#111)", margin: "0 0 18px" }}>Move Money</p>
              <div className="ph-action-grid">

                {/* Deposit */}
                <div className="ph-action-box">
                  <div className="ph-action-box-header">
                    <div className="ph-action-box-icon" style={{ background: "rgba(22,163,74,0.1)", color: "#16a34a" }}>↓</div>
                    <div>
                      <p className="ph-action-box-title">Deposit</p>
                      <p className="ph-action-box-sub">Add funds to your account</p>
                    </div>
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">Account</label>
                    <select
                      className="ph-action-select"
                      value={depositForm.accountId}
                      onChange={e => setDepositForm(f => ({ ...f, accountId: e.target.value }))}
                    >
                      <option value="">— Select account —</option>
                      {accounts.map(a => (
                        <option key={a.accountId} value={a.accountId}>
                          {a.accountType} · ••{String(a.accountNumber || "").slice(-4)} · ₹{toNumber(a.balance).toLocaleString("en-IN")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">Amount (₹)</label>
                    <input
                      className="ph-action-input"
                      type="number"
                      min="1"
                      placeholder="e.g. 5000"
                      value={depositForm.amount}
                      onChange={e => setDepositForm(f => ({ ...f, amount: e.target.value }))}
                    />
                  </div>
                  <button
                    className="ph-action-submit ph-submit--green"
                    onClick={deposit}
                    disabled={!depositForm.accountId || !depositForm.amount}
                  >
                    Deposit Funds →
                  </button>
                </div>

                {/* Withdraw */}
                <div className="ph-action-box">
                  <div className="ph-action-box-header">
                    <div className="ph-action-box-icon" style={{ background: "rgba(220,38,38,0.08)", color: "#dc2626" }}>↑</div>
                    <div>
                      <p className="ph-action-box-title">Withdraw</p>
                      <p className="ph-action-box-sub">Take funds from your account</p>
                    </div>
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">Account</label>
                    <select
                      className="ph-action-select"
                      value={withdrawForm.accountId}
                      onChange={e => setWithdrawForm(f => ({ ...f, accountId: e.target.value }))}
                    >
                      <option value="">— Select account —</option>
                      {accounts.map(a => (
                        <option key={a.accountId} value={a.accountId}>
                          {a.accountType} · ••{String(a.accountNumber || "").slice(-4)} · ₹{toNumber(a.balance).toLocaleString("en-IN")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">Amount (₹)</label>
                    <input
                      className="ph-action-input"
                      type="number"
                      min="1"
                      placeholder="e.g. 2000"
                      value={withdrawForm.amount}
                      onChange={e => setWithdrawForm(f => ({ ...f, amount: e.target.value }))}
                    />
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">Password</label>
                    <input
                      className="ph-action-input"
                      type="password"
                      placeholder="Your login password"
                      value={withdrawForm.password}
                      onChange={e => setWithdrawForm(f => ({ ...f, password: e.target.value }))}
                    />
                  </div>
                  <button
                    className="ph-action-submit"
                    style={{ background: "#dc2626" }}
                    onClick={withdraw}
                    disabled={!withdrawForm.accountId || !withdrawForm.amount || !withdrawForm.password}
                  >
                    Withdraw Funds →
                  </button>
                </div>

                {/* Transfer */}
                <div className="ph-action-box">
                  <div className="ph-action-box-header">
                    <div className="ph-action-box-icon" style={{ background: "rgba(37,99,235,0.08)", color: "#2563eb" }}>⇄</div>
                    <div>
                      <p className="ph-action-box-title">Transfer</p>
                      <p className="ph-action-box-sub">Send money to another account</p>
                    </div>
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">From account</label>
                    <select
                      className="ph-action-select"
                      value={transferForm.senderAccountNumber}
                      onChange={e => setTransferForm(f => ({ ...f, senderAccountNumber: e.target.value }))}
                    >
                      <option value="">— Select your account —</option>
                      {accounts.map(a => (
                        <option key={a.accountId} value={a.accountNumber}>
                          {a.accountType} · {a.accountNumber} · ₹{toNumber(a.balance).toLocaleString("en-IN")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">To account number</label>
                    <input
                      className="ph-action-input"
                      placeholder="Recipient account number"
                      value={transferForm.receiverAccountNumber}
                      onChange={e => setTransferForm(f => ({ ...f, receiverAccountNumber: e.target.value }))}
                    />
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">Amount (₹)</label>
                    <input
                      className="ph-action-input"
                      type="number"
                      min="1"
                      placeholder="e.g. 10000"
                      value={transferForm.amount}
                      onChange={e => setTransferForm(f => ({ ...f, amount: e.target.value }))}
                    />
                  </div>
                  <div className="ph-action-field">
                    <label className="ph-action-label">Password</label>
                    <input
                      className="ph-action-input"
                      type="password"
                      placeholder="Your login password"
                      value={transferForm.password}
                      onChange={e => setTransferForm(f => ({ ...f, password: e.target.value }))}
                    />
                  </div>
                  <button
                    className="ph-action-submit ph-submit--blue"
                    onClick={transfer}
                    disabled={!transferForm.senderAccountNumber || !transferForm.receiverAccountNumber || !transferForm.amount || !transferForm.password}
                  >
                    Send Transfer →
                  </button>
                </div>

              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN (Sidebar) ── */}
          <div className="ph-side-stack">

            {/* Account cards */}
            <div className="ph-box" style={{ padding: "24px 24px" }}>
              <p className="ph-kicker">Accounts</p>
              <p className="ph-heading">Your accounts</p>
              <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 14 }}>
                {accounts.length > 0 ? accounts.map((acct, i) => (
                  <div key={acct.accountId || i} className="ph-account-card">
                    <p className="ph-acct-name"><SvgIcon d={icons.accounts} size={14} color="#cbd5e1" /> {acct.accountType || "Account"}</p>
                    <p className="ph-acct-num">Account ••{String(acct.accountNumber || "").slice(-4)}</p>
                    <p className="ph-acct-bal">₹{toNumber(acct.balance).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
                    <p className="ph-acct-change">Active</p>
                  </div>
                )) : (
                  <p className="ph-sub">No accounts linked yet.</p>
                )}
              </div>
            </div>

            {/* Security panel */}
            <div className="ph-box ph-box-dark">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p className="ph-kicker">Security</p>
                  <p className="ph-heading" style={{ color: "#fff" }}>Protected banking</p>
                </div>
                <span style={{ fontSize: 18 }}><SvgIcon d={icons.shield} size={20} color="#60a5fa" /></span>
              </div>
              <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                <div className="ph-sec-row" style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.06)", color: "#cbd5e1" }}>
                  <span>Login alerts</span>
                  <span className="ph-sec-badge ph-sec-on">On</span>
                </div>
                <div className="ph-sec-row" style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.06)", color: "#cbd5e1" }}>
                  <span>2-factor auth</span>
                  <span className="ph-sec-badge ph-sec-on">Enabled</span>
                </div>
                <div className="ph-sec-row" style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.06)", color: "#cbd5e1" }}>
                  <span>Card freeze</span>
                  <span className="ph-sec-badge ph-sec-off">Available</span>
                </div>
              </div>
            </div>

            {/* Insights panel */}
            <div className="ph-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p className="ph-kicker">Insights</p>
                  <p className="ph-heading">Monthly snapshot</p>
                </div>
                <span style={{ fontSize: 18 }}><SvgIcon d={icons.chart} size={20} color="#334155" /></span>
              </div>
              <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#334155", marginBottom: 6 }}>
                    <span>Spending</span>
                    <span>₹{transactionStats.withdrawals.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="ph-progress-bar">
                    <div className="ph-progress-fill" style={{ width: "72%" }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#334155", marginBottom: 6 }}>
                    <span>Deposits</span>
                    <span>₹{transactionStats.deposits.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="ph-progress-bar">
                    <div className="ph-progress-fill" style={{ width: "46%" }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#334155", marginBottom: 6 }}>
                    <span>Investments</span>
                    <span>{investmentSummary}</span>
                  </div>
                  <div className="ph-progress-bar">
                    <div className="ph-progress-fill" style={{ width: "35%", background: "linear-gradient(90deg, #6ee7b7, #16a34a)" }} />
                  </div>
                </div>
              </div>
            </div>

            {/* ── Issued Cards panel ── */}
            <div className="ph-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <p className="ph-kicker">Cards</p>
                  <p className="ph-heading">My Issued Cards</p>
                </div>
                <button className="ph-btn" onClick={() => navigate("/cards")} style={{ fontSize: 11, padding: "8px 12px" }}>Apply →</button>
              </div>
              {cardMsg && (
                <div style={{ marginBottom: 12, padding: "8px 12px", background: cardMsg.startsWith("✓") ? "rgba(22,163,74,0.08)" : "rgba(220,38,38,0.08)", border: `1px solid ${cardMsg.startsWith("✓") ? "rgba(22,163,74,0.25)" : "rgba(220,38,38,0.25)"}`, color: cardMsg.startsWith("✓") ? "#16a34a" : "#dc2626", fontSize: 11 }}>
                  {cardMsg}
                </div>
              )}
              {issuedCards.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {issuedCards.map(card => (
                    <div key={card.cardId} style={{ border: "1.5px solid #D5DAE3", padding: "14px 16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#111" }}>{card.productName || card.cardFamily}</div>
                          <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>{card.last4Digits ? `•••• ${card.last4Digits}` : "-"} · {card.networkBrand}</div>
                        </div>
                        <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", padding: "3px 8px", background: card.status === "ACTIVE" ? "rgba(22,163,74,0.1)" : card.status === "BLOCKED" ? "rgba(220,38,38,0.1)" : "rgba(100,116,139,0.1)", color: card.status === "ACTIVE" ? "#16a34a" : card.status === "BLOCKED" ? "#dc2626" : "#64748b" }}>{card.status || "INACTIVE"}</span>
                      </div>
                      {card.creditLimit > 0 && (
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#64748b", marginBottom: 8 }}>
                          <span>Limit: ₹{toNumber(card.creditLimit).toLocaleString("en-IN")}</span>
                          {card.availableLimit != null && <span>Available: ₹{toNumber(card.availableLimit).toLocaleString("en-IN")}</span>}
                        </div>
                      )}
                      <div style={{ display: "flex", gap: 6 }}>
                        {card.status === "INACTIVE" && (
                          <button onClick={() => activateCard(card.cardId)} style={{ flex: 1, padding: "7px 10px", background: "transparent", border: "1.5px solid rgba(22,163,74,0.4)", color: "#16a34a", fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer" }}>Activate</button>
                        )}
                        {card.status === "ACTIVE" && (
                          <button onClick={() => blockCard(card.cardId)} style={{ flex: 1, padding: "7px 10px", background: "transparent", border: "1.5px solid rgba(220,38,38,0.4)", color: "#dc2626", fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer" }}>Block</button>
                        )}
                        <button onClick={() => navigate("/cards")} style={{ padding: "7px 10px", background: "transparent", border: "1.5px solid #D5DAE3", color: "#64748b", fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer" }}>Details →</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "20px 10px", color: "#94a3b8", fontSize: 12 }}>
                  No cards yet. <span style={{ color: "#2563eb", cursor: "pointer", fontWeight: 600 }} onClick={() => navigate("/cards")}>Apply now →</span>
                </div>
              )}
            </div>

            {/* Portfolio quick links */}
            <div className="ph-box">
              <p className="ph-kicker">Portfolio</p>
              <p className="ph-heading">Financial products</p>
              <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                {[
                  { label: "Investments", val: `${investmentPortfolio?.holdings?.length || 0} positions`, path: "/investments" },
                  { label: "Loans", val: `${loans.length} active`, path: "/loans" },
                  { label: "Beneficiaries", val: `${beneficiaries.length} saved`, path: "/accounts" },
                  { label: "Nominees", val: `${nominees.length} designated`, path: "/accounts" },
                ].map(item => (
                  <div key={item.label} className="ph-sec-row" style={{ cursor: "pointer" }} onClick={() => navigate(item.path)}>
                    <span>{item.label}</span>
                    <span style={{ fontSize: 12, color: "#64748b" }}>{item.val} →</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Banking Modules ── */}
        <div style={{ marginTop: 32 }}>
          <p className="ph-kicker" style={{ marginBottom: 4 }}>Quick Access</p>
          <p className="ph-heading" style={{ marginBottom: 18 }}>All Banking Modules</p>
          <div className="ph-modules-grid">
            {modules.map(m => (
              <Link key={m.key} to={m.path} className="ph-mod-card">
                <span className="ph-mod-icon"><SvgIcon d={m.icon} size={24} /></span>
                <p className="ph-mod-title">{m.label}</p>
                <p className="ph-mod-desc">{m.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Live Financial News ── */}
        {news.length > 0 && (
          <div style={{ marginTop: 32 }}>
            <p className="ph-kicker" style={{ marginBottom: 4 }}>Live News</p>
            <p className="ph-heading" style={{ marginBottom: 0 }}>Financial Markets</p>
            <div className="ph-news-row">
              {news.map((article, i) => (
                <a key={i} href={article.url} target="_blank" rel="noopener noreferrer" className="ph-news-item">
                  {article.imageurl && <img src={article.imageurl} alt="" loading="lazy" />}
                  <div className="ph-news-body">
                    <p className="ph-news-src">{article.source}</p>
                    <p className="ph-news-title">{article.title}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* ── System Status ── */}
        <div className="ph-box ph-box-dark" style={{ marginTop: 32, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <p className="ph-kicker">System Status</p>
            <p className="ph-heading" style={{ color: "#fff" }}>{message || "Connected. All API modules are active."}</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="ph-btn" onClick={logout}>Sign out</button>
            <button className="ph-btn" onClick={() => navigate("/dashboard")}>Full Dashboard</button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
