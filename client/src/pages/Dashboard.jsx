import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageHero from "../components/PageHero";
import BrandedCard from "../components/BrandedCard";
import { clearSession, getSession } from "../utils/auth";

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
    const message =
      typeof data === "string"
        ? data
        : data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const session = getSession();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  const userId = Number(session.userId);

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  const [profile, setProfile] = useState(null);
  const [customerId, setCustomerId] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [nominees, setNominees] = useState([]);
  const [loanProfile, setLoanProfile] = useState(null);
  const [loans, setLoans] = useState([]);
  const [investmentPortfolio, setInvestmentPortfolio] = useState(null);
  const [issuedCards, setIssuedCards] = useState([]);
  const [cardMsg, setCardMsg] = useState("");
  const [txFilter, setTxFilter] = useState("ALL");

  const [message, setMessage] = useState("");

  const [accountType, setAccountType] = useState("SAVINGS");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [receiverAccountNumber, setReceiverAccountNumber] = useState("");
  const [password, setPassword] = useState("");

  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [beneficiaryAcc, setBeneficiaryAcc] = useState("");

  const [nomineeName, setNomineeName] = useState("");
  const [relationship, setRelationship] = useState("");

  const toNumber = (value) => {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : 0;
  };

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
      if (!accountId) {
        setAccountId(String(data[0].accountId || ""));
      }
      if (!accountNumber) {
        setAccountNumber(String(data[0].accountNumber || ""));
      }
    }
  };

  const loadBeneficiaries = async () => {
    const data = await request(`/api/beneficiaries/customer/${customerId}`);
    setBeneficiaries(data);
  };

  const loadNominees = async () => {
    const data = await request(`/api/nominees/${customerId}`);
    setNominees(data);
  };

  const loadLoans = async () => {
    const data = await request(`/api/loans/${customerId}`);
    setLoans(data);
  };

  const loadLoanProfile = async () => {
    const data = await request(`/api/loans/credit-profile/${customerId}`);
    setLoanProfile(data);
  };

  const loadInvestmentPortfolio = async () => {
    const data = await request(`/api/investments/${customerId}`);
    setInvestmentPortfolio(data);
  };

  const loadIssuedCards = useCallback(async () => {
    if (!customerId) return;
    try {
      const data = await request(`/api/cards/${customerId}`);
      setIssuedCards(Array.isArray(data) ? data : []);
    } catch { setIssuedCards([]); }
  }, [customerId]);

  const activateCard = async (cardId) => {
    try {
      await request(`/api/cards/${cardId}/activate`, "POST");
      setCardMsg("✓ Card activated successfully.");
      await loadIssuedCards();
    } catch (err) { setCardMsg(err.message); }
  };

  const blockCard = async (cardId) => {
    try {
      await request(`/api/cards/${cardId}/block`, "POST");
      setCardMsg("Card has been blocked.");
      await loadIssuedCards();
    } catch (err) { setCardMsg(err.message); }
  };

  useEffect(() => {
    loadProfile().catch((error) => setMessage(error.message));
  }, []);

  useEffect(() => {
    if (customerId) {
      loadAccounts().catch((error) => setMessage(error.message));
      loadBeneficiaries().catch((error) => setMessage(error.message));
      loadNominees().catch((error) => setMessage(error.message));
      loadLoans().catch((error) => setMessage(error.message));
      loadLoanProfile().catch((error) => setMessage(error.message));
      loadInvestmentPortfolio().catch((error) => setMessage(error.message));
      loadIssuedCards().catch((error) => setMessage(error.message));
    }
  }, [customerId]);

  useEffect(() => {
    if (accountNumber) {
      loadTransactions().catch((error) => setMessage(error.message));
    }
  }, [accountNumber]);

  const openAccount = async () => {
    try {
      await request("/api/accounts", "POST", {
        customerId,
        accountType,
        initialDeposit: 0,
      });
      await loadAccounts();
      setMessage("Account created");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deposit = async () => {
    try {
      await request(`/api/accounts/${accountId}/deposit`, "POST", {
        amount: Number(amount),
      });
      await loadAccounts();
      setMessage("Deposit successful");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const withdraw = async () => {
    try {
      await request(`/api/accounts/${accountId}/withdraw`, "POST", {
        userId,
        password,
        amount: Number(amount),
      });
      await loadAccounts();
      setMessage("Withdrawal successful");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const transfer = async () => {
    try {
      await request("/api/accounts/transfer", "POST", {
        userId,
        password,
        senderAccountNumber: accountNumber,
        receiverAccountNumber,
        amount: Number(amount),
      });
      await loadAccounts();
      setMessage("Transfer successful");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const loadTransactions = async () => {
    try {
      const data = await request(`/api/accounts/${accountNumber}/transactions`);
      setTransactions(data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const addBeneficiary = async () => {
    try {
      await request(`/api/beneficiaries/customer/${customerId}`, "POST", {
        beneficiaryName,
        accountNumber: beneficiaryAcc,
        accountHolderName: beneficiaryName,
        bankName: "Demo Bank",
      });
      await loadBeneficiaries();
      setMessage("Beneficiary added");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const addNominee = async () => {
    try {
      await request(`/api/nominees/${customerId}`, "POST", {
        nomineeName,
        relationship,
        contactNumber: "9999999999",
        email: "nominee@test.com",
        address: "India",
      });
      await loadNominees();
      setMessage("Nominee added");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const investmentSummary = useMemo(() => {
    if (!investmentPortfolio) return "No investment portfolio loaded yet.";
    return `${investmentPortfolio.holdings?.length || 0} holding(s), gain/loss: ${investmentPortfolio.gainLoss}`;
  }, [investmentPortfolio]);

  const primaryAccount = useMemo(() => {
    if (!Array.isArray(accounts) || accounts.length === 0) return null;
    return accounts[0];
  }, [accounts]);

  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, item) => sum + toNumber(item.balance), 0);
  }, [accounts]);

  const transactionStats = useMemo(() => {
    return transactions.reduce(
      (acc, txn) => {
        const typeValue = String(txn.transactionType || "").toUpperCase();
        const magnitude = Math.abs(toNumber(txn.amount));
        if (["WITHDRAWAL", "PAYMENT"].includes(typeValue)) acc.withdrawals += magnitude;
        else if (["DEPOSIT", "INTEREST"].includes(typeValue)) acc.deposits += magnitude;
        else if (typeValue === "TRANSFER") acc.transfers += magnitude;
        return acc;
      },
      { deposits: 0, withdrawals: 0, transfers: 0 }
    );
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    if (!Array.isArray(transactions)) return [];
    if (txFilter === "ALL") return transactions;
    return transactions.filter(t => t.transactionType === txFilter);
  }, [transactions, txFilter]);

  const recentTransactions = useMemo(() => filteredTransactions.slice(0, 15), [filteredTransactions]);

  const mockOffers = [
    { title: "Card spend reward", text: "5% cashback on utility payments for this billing cycle." },
    { title: "FX corridor offer", text: "Reduced transfer margin on USD and EUR remittance lanes." },
  ];

  const mockAlerts = [
    "Fraud monitoring active with real-time anomaly checks.",
    "Two-factor protection enabled on this profile.",
    "Travel notice is off. Enable before international card usage.",
  ];

  return (
    <div className="home-shell">
      <style>{`
        /* ── Chase-style Account Overview (Dark) ── */
        .dash-overview {
          background: linear-gradient(135deg, #000 0%, #07090f 100%);
          padding: 40px 48px 0; border-bottom: 1px solid rgba(255,255,255,0.06); color: #fff;
          position: relative; overflow: hidden;
        }
        .dash-overview::before {
          content:''; position:absolute; inset:0;
          background-image:url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=60');
          background-size:cover; background-position:center; opacity:0.08; z-index:0;
        }
        .dash-overview > * { position: relative; z-index: 1; }
        @media (max-width: 860px) { .dash-overview { padding: 28px 20px 0; } }

        .dash-acct-header {
          text-align: center; padding-bottom: 10px; margin-bottom: 24px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .dash-acct-header h2 {
          font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.7);
          letter-spacing: 0.06em; text-transform: uppercase; margin: 0;
        }

        .dash-balance-row {
          display: flex; align-items: flex-start; justify-content: space-between;
          flex-wrap: wrap; gap: 16px; margin-bottom: 24px;
        }
        .dash-balance-main h1 {
          font-size: 42px; font-weight: 300; color: #fff; margin: 0 0 2px;
          letter-spacing: -0.02em; line-height: 1;
        }
        .dash-balance-label {
          font-size: 13px; color: rgba(255,255,255,0.4); text-decoration: underline;
          text-decoration-style: dotted; text-underline-offset: 3px;
        }
        .dash-acct-routing {
          font-size: 13px; color: #60a5fa; font-weight: 500; cursor: pointer;
          display: flex; align-items: center; gap: 6px;
        }
        .dash-acct-routing:hover { text-decoration: underline; }

        .dash-stats-row {
          display: flex; gap: 0; border-bottom: 1px dashed rgba(255,255,255,0.08);
          padding-bottom: 20px; margin-bottom: 20px; flex-wrap: wrap;
        }
        .dash-stat-item { flex: 1; min-width: 180px; }
        .dash-stat-item + .dash-stat-item { border-left: 1px solid rgba(255,255,255,0.08); padding-left: 28px; }
        .dash-stat-value { font-size: 18px; font-weight: 400; color: #fff; margin-bottom: 2px; }
        .dash-stat-desc {
          font-size: 12px; color: rgba(255,255,255,0.35); text-decoration: underline;
          text-decoration-style: dotted; text-underline-offset: 3px;
        }

        .dash-toggles-row {
          display: flex; gap: 48px; padding-bottom: 20px; margin-bottom: 20px;
          border-bottom: 1px dashed rgba(255,255,255,0.08); flex-wrap: wrap;
        }
        .dash-toggle { display: flex; align-items: center; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.6); }
        .dash-toggle-status { font-weight: 600; color: rgba(255,255,255,0.35); }
        .dash-toggle-link { font-size: 13px; color: #60a5fa; font-weight: 500; cursor: pointer; }
        .dash-toggle-link:hover { text-decoration: underline; }
        .dash-toggle-label { font-size: 12px; color: rgba(255,255,255,0.3); text-decoration: underline; text-decoration-style: dotted; text-underline-offset: 3px; }

        .dash-action-btns { display: flex; gap: 12px; flex-wrap: wrap; padding-bottom: 32px; }
        .dash-action-btn {
          padding: 10px 28px; font-size: 13px; font-weight: 500; color: #60a5fa;
          background: transparent; border: 1.5px solid rgba(96,165,250,0.4); border-radius: 999px;
          cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 6px;
        }
        .dash-action-btn:hover { background: #60a5fa; color: #0A0E17; border-color: #60a5fa; }

        /* ── Alert + Offers Row (Dark) ── */
        .dash-promo-row {
          display: grid; grid-template-columns: 1fr; gap: 0;
          background: #0d1220; border-top: 1px solid rgba(255,255,255,0.04);
        }

        .dash-alert-card {
          padding: 28px 36px; display: flex; align-items: flex-start; gap: 18px;
          border-right: 1px solid rgba(255,255,255,0.06);
        }
        @media (max-width: 860px) { .dash-alert-card { border-right: none; border-bottom: 1px solid rgba(255,255,255,0.06); } }
        .dash-alert-icon {
          width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0;
          background: #2563eb; display: flex; align-items: center; justify-content: center;
          font-size: 20px; color: #fff;
        }
        .dash-alert-title { font-size: 15px; font-weight: 600; color: #fff; margin-bottom: 4px; }
        .dash-alert-body { font-size: 12px; color: rgba(255,255,255,0.45); line-height: 1.5; }
        .dash-alert-link { font-size: 12px; color: #60a5fa; font-weight: 500; cursor: pointer; margin-top: 6px; display: inline-block; }
        .dash-alert-link:hover { text-decoration: underline; }

        .dash-offers-card { padding: 28px 36px; }
        .dash-offers-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .dash-offers-title { font-size: 15px; font-weight: 700; color: #fff; }
        .dash-offers-badge { background: #2563eb; color: #fff; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px; }
        .dash-offers-sub { font-size: 12px; color: rgba(255,255,255,0.4); margin-bottom: 14px; }
        .dash-offer-items { display: flex; gap: 14px; }
        .dash-offer-item {
          flex: 1; border: 1px solid rgba(255,255,255,0.08); border-radius: 10px;
          padding: 14px; background: rgba(255,255,255,0.03); display: flex; align-items: center; gap: 12px;
        }
        .dash-offer-item-icon {
          width: 36px; height: 36px; border-radius: 6px; background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center;
          font-size: 16px; flex-shrink: 0;
        }
        .dash-offer-item-title { font-size: 13px; font-weight: 600; color: #fff; }
        .dash-offer-item-sub { font-size: 11px; color: rgba(255,255,255,0.35); margin-top: 2px; }
        .dash-offer-item-new {
          display: inline-block; background: #dc2626; color: #fff; font-size: 9px;
          font-weight: 700; padding: 1px 6px; border-radius: 3px; margin-left: 4px; vertical-align: middle;
        }

        /* ── Transactions section ── */
        .dash-tx-section { padding: 0 48px; margin-top: 32px; }
        @media (max-width: 860px) { .dash-tx-section { padding: 0 20px; } }
        .dash-tx-header {
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 12px; margin-bottom: 16px;
        }
        .dash-tx-title { font-size: 18px; font-weight: 600; color: #111; }
        .dash-tx-controls { display: flex; align-items: center; gap: 12px; }
        .dash-tx-select {
          padding: 8px 14px; border: 1px solid #E2E6EE; border-radius: 6px;
          font-size: 13px; color: #334155; background: #fff; min-width: 200px;
        }
        .dash-tx-icon-btn {
          width: 34px; height: 34px; border: 1px solid #E2E6EE; border-radius: 6px;
          background: #fff; display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #64748b; font-size: 15px; transition: all 0.15s;
        }
        .dash-tx-icon-btn:hover { background: #F4F5F7; color: #111; }

        /* ── Dark Theme ── */
        [data-pub-theme="dark"] .dash-tx-title { color: #f0f4ff; }
        [data-pub-theme="dark"] .dash-tx-select {
          background: #181c27; border-color: rgba(255,255,255,0.1);
          color: #d0d4e8;
        }
        [data-pub-theme="dark"] .dash-tx-icon-btn {
          background: #181c27; border-color: rgba(255,255,255,0.1); color: #94a3b8;
        }
        [data-pub-theme="dark"] .dash-tx-icon-btn:hover { background: rgba(255,255,255,0.08); color: #fff; }
      `}</style>

      <Navbar activeTab="dashboard" onLogout={logout} userName={profile?.customerName} />

      {/* ── Global error banner ── */}
      {message && (
        <div style={{ background: "#fef2f2", borderBottom: "1px solid #fca5a5", padding: "10px 48px", fontSize: 13, color: "#dc2626", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>⚠ {message}</span>
          <button onClick={() => setMessage("")} style={{ background: "none", border: "none", color: "#dc2626", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</button>
        </div>
      )}

      <PageHero
        accentColor="#2563eb"
        eyebrow={profile?.customerName ? `Welcome back, ${profile.customerName}` : "Account Overview"}
        title={primaryAccount
          ? `${primaryAccount.accountType || "Premier"} Account`
          : "Silverstone Dashboard"}
        subtitle="Your complete financial workspace — balances, transfers, analytics, and account controls in one view."
        image="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=70"
        stats={[
          { value: `₹${totalBalance.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, label: "Total balance" },
          { value: `+₹${transactionStats.deposits.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, label: "Deposits" },
          { value: `-₹${transactionStats.withdrawals.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, label: "Withdrawals" },
          { value: accounts.length, label: "Linked accounts" },
        ]}
        actions={<>
          <button className="ph2-btn ph2-btn-solid" onClick={() => navigate("/transfer")}>Transfer Money</button>
          <button className="ph2-btn" onClick={() => navigate("/payees")}>Manage Payees</button>
          <button className="ph2-btn" onClick={() => navigate("/payments")}>Pay Bills</button>
          <button className="ph2-btn" onClick={() => navigate("/accounts")}>Statements</button>
          <button className="ph2-btn" onClick={() => navigate("/cards")}>Card Controls</button>
        </>}
      />

      {/* ── Offers Row ── */}
      <div className="dash-promo-row">
        <div className="dash-offers-card">
          <div className="dash-offers-header">
            <span className="dash-offers-title">Silverstone Offers</span>
            <span className="dash-offers-badge">{mockOffers.length}</span>
          </div>
          <p className="dash-offers-sub">Add deals, shop and get cash back</p>
          <div className="dash-offer-items">
            {mockOffers.map((offer, i) => (
              <div key={i} className="dash-offer-item">
                <div className="dash-offer-item-icon">{i === 0 ? "💳" : "🌐"}</div>
                <div>
                  <p className="dash-offer-item-title">{offer.title}<span className="dash-offer-item-new">New</span></p>
                  <p className="dash-offer-item-sub">{offer.text.slice(0, 40)}…</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── My Accounts Overview ── */}
      <div style={{ padding: "40px 48px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
          <div>
            <p style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 4 }}>Account Overview</p>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "var(--ff-text,#111)", margin: 0 }}>Your Accounts & Balances</h2>
          </div>
          <button onClick={() => navigate("/accounts")} style={{ padding: "10px 22px", background: "var(--ff-text,#111)", color: "var(--ff-bg,#fff)", border: "none", fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer" }}>
            Statements &amp; Actions →
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 14 }}>
          {accounts.length > 0 ? accounts.map(acc => {
            const isSelected = accountNumber === String(acc.accountNumber);
            return (
              <div key={acc.accountId}
                onClick={() => setAccountNumber(String(acc.accountNumber))}
                style={{ background: isSelected ? "#0A0E17" : "var(--ff-card,#fff)", border: `1.5px solid ${isSelected ? "transparent" : "var(--ff-border,#D5DAE3)"}`, padding: "22px 24px", cursor: "pointer", transition: "all 0.2s", boxShadow: isSelected ? "0 4px 20px rgba(0,0,0,0.25)" : "0 1px 4px rgba(0,0,0,0.04)" }}>
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: isSelected ? "rgba(255,255,255,0.4)" : "#94a3b8", marginBottom: 6 }}>{(acc.accountType || "Account").replace(/_/g, " ")}</p>
                <p style={{ fontFamily: "monospace", fontSize: 12, color: isSelected ? "rgba(255,255,255,0.45)" : "#64748b", marginBottom: 10 }}>••{String(acc.accountNumber || "").slice(-6)}</p>
                <p style={{ fontSize: 26, fontWeight: 300, color: isSelected ? "#fff" : "var(--ff-text,#111)", letterSpacing: "-0.01em", marginBottom: 8 }}>
                  ₹{toNumber(acc.balance).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                  <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", padding: "3px 8px", background: acc.status === "ACTIVE" ? "rgba(22,163,74,0.12)" : "rgba(100,116,139,0.1)", color: acc.status === "ACTIVE" ? "#16a34a" : "#64748b" }}>{acc.status || "ACTIVE"}</span>
                  {isSelected && <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>Selected ✓</span>}
                </div>
              </div>
            );
          }) : (
            <div style={{ textAlign: "center", padding: 32, color: "#94a3b8", background: "var(--ff-card,#f8f9fb)", border: "1.5px solid var(--ff-border,#D5DAE3)", gridColumn: "1 / -1" }}>
              No accounts yet.{" "}
              <button onClick={() => navigate("/accounts")} style={{ color: "#2563eb", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Open an account →</button>
            </div>
          )}
        </div>
      </div>

      {/* ── Transactions ── */}
      <div className="dash-tx-section">
        <div className="dash-tx-header">
          <h2 className="dash-tx-title">Transactions</h2>
          <div className="dash-tx-controls">
            <span style={{ fontSize: 13, color: "#64748b" }}>Filter</span>
            <select className="dash-tx-select" value={txFilter} onChange={e => setTxFilter(e.target.value)}>
              <option value="ALL">All transactions</option>
              <option value="DEPOSIT">Deposits</option>
              <option value="WITHDRAWAL">Withdrawals</option>
              <option value="TRANSFER">Transfers</option>
              <option value="PAYMENT">Payments</option>
              <option value="INTEREST">Interest</option>
            </select>
            <select className="dash-tx-select" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} style={{ minWidth: 220 }}>
              <option value="">— Select account —</option>
              {accounts.map(a => (
                <option key={a.accountId} value={a.accountNumber}>
                  {(a.accountType || "").replace(/_/g, " ")} ••{String(a.accountNumber || "").slice(-4)}
                </option>
              ))}
            </select>
            <button className="dash-tx-icon-btn" onClick={loadTransactions} title="Refresh">🔄</button>
            <button className="dash-tx-icon-btn" title="Search">🔍</button>
            <button className="dash-tx-icon-btn" title="Download">⬇</button>
          </div>
        </div>
      </div>

      {/* ── Transactions Table ── */}
      <div style={{ padding: "0 48px", marginBottom: 32 }}>
        {recentTransactions.length > 0 ? (
          <div className="dashboard-table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Description</th><th>Type</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recentTransactions.map((txn, index) => (
                  <tr key={`${txn.referenceId || txn.transactionId || "txn"}-${index}`}>
                    <td>{txn.timestamp ? new Date(txn.timestamp).toLocaleDateString("en-IN") : "-"}</td>
                    <td>{txn.description || txn.note || "Transaction"}</td>
                    <td><span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#94a3b8" }}>{txn.transactionType || "-"}</span></td>
                    <td style={{ fontWeight: 600, color: ["WITHDRAWAL","PAYMENT"].includes(txn.transactionType||"") ? "#dc2626" : txn.transactionType==="TRANSFER" ? "#60a5fa" : "#16a34a" }}>
                      {["WITHDRAWAL","PAYMENT"].includes(txn.transactionType||"") ? "−" : "+"}₹{toNumber(txn.amount).toLocaleString("en-IN")}
                    </td>
                    <td>{txn.transactionStatus || "Posted"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: "#94a3b8", fontSize: 13, textAlign: "center", padding: "28px 0" }}>No transactions yet. Enter an account number above and refresh.</p>
        )}
      </div>

      <div className="section-intro" style={{ padding: "60px 38px 0" }}>
        <p className="kicker">Card Workspace</p>
        <h2>My Issued Cards</h2>
        <p style={{ color: "#64748b", marginTop: 6 }}>Activate, block, or manage your Silverstone cards. Apply for new cards from the Cards page.</p>
      </div>

      {cardMsg && (
        <div style={{ margin: "0 38px", padding: "10px 16px", background: cardMsg.startsWith("✓") ? "rgba(22,163,74,0.08)" : "rgba(220,38,38,0.08)", border: `1px solid ${cardMsg.startsWith("✓") ? "rgba(22,163,74,0.3)" : "rgba(220,38,38,0.3)"}`, color: cardMsg.startsWith("✓") ? "#16a34a" : "#dc2626", fontSize: 13 }}>
          {cardMsg}
        </div>
      )}

      {issuedCards.length > 0 ? (
        <div style={{ padding: "24px 38px 0", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 24 }}>
          {issuedCards.map(card => (
            <div key={card.cardId} style={{ background: "var(--ff-card,#fff)", border: "1.5px solid var(--ff-border,#D5DAE3)", padding: "24px", display: "flex", flexDirection: "column", gap: 14 }}>
              <BrandedCard
                product={{ networkBrand: card.networkBrand, cardFamily: card.cardFamily, category: card.category, productName: card.productName }}
                holderName={card.embossName || "CARDHOLDER"}
                maskedNumber={card.cardNumberMasked || `•••• •••• •••• ${card.last4Digits || "----"}`}
                expiry={card.expiryMonth && card.expiryYear ? `${String(card.expiryMonth).padStart(2, "0")}/${String(card.expiryYear).slice(-2)}` : "--/--"}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div style={{ background: "var(--ff-bg,#f8f9fb)", border: "1px solid var(--ff-border,#e9ecf2)", padding: "10px 14px" }}>
                  <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 4 }}>Status</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: card.status === "ACTIVE" ? "#16a34a" : card.status === "BLOCKED" ? "#dc2626" : "#64748b" }}>{card.status || "INACTIVE"}</div>
                </div>
                <div style={{ background: "var(--ff-bg,#f8f9fb)", border: "1px solid var(--ff-border,#e9ecf2)", padding: "10px 14px" }}>
                  <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 4 }}>Network</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ff-text,#111)" }}>{card.networkBrand || "-"} · {card.cardFamily || "-"}</div>
                </div>
                {card.creditLimit > 0 && (
                  <div style={{ background: "var(--ff-bg,#f8f9fb)", border: "1px solid var(--ff-border,#e9ecf2)", padding: "10px 14px" }}>
                    <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 4 }}>Credit Limit</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ff-text,#111)" }}>₹{toNumber(card.creditLimit).toLocaleString("en-IN")}</div>
                  </div>
                )}
                {card.availableLimit != null && card.availableLimit > 0 && (
                  <div style={{ background: "var(--ff-bg,#f8f9fb)", border: "1px solid var(--ff-border,#e9ecf2)", padding: "10px 14px" }}>
                    <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 4 }}>Available</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ff-text,#111)" }}>₹{toNumber(card.availableLimit).toLocaleString("en-IN")}</div>
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {card.status === "INACTIVE" && (
                  <button onClick={() => activateCard(card.cardId)} style={{ flex: 1, padding: "10px 14px", background: "transparent", border: "1.5px solid rgba(22,163,74,0.4)", color: "#16a34a", fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer", transition: "all 0.15s" }}
                    onMouseOver={e => { e.target.style.background="#16a34a"; e.target.style.color="#fff"; }}
                    onMouseOut={e => { e.target.style.background="transparent"; e.target.style.color="#16a34a"; }}>
                    Activate Card
                  </button>
                )}
                {card.status === "ACTIVE" && (
                  <button onClick={() => blockCard(card.cardId)} style={{ flex: "0 0 auto", padding: "10px 14px", background: "transparent", border: "1.5px solid rgba(220,38,38,0.4)", color: "#dc2626", fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer", transition: "all 0.15s" }}
                    onMouseOver={e => { e.target.style.background="#dc2626"; e.target.style.color="#fff"; }}
                    onMouseOut={e => { e.target.style.background="transparent"; e.target.style.color="#dc2626"; }}>
                    Block Card
                  </button>
                )}
                {card.status === "BLOCKED" && (
                  <span style={{ flex: "0 0 auto", padding: "10px 14px", background: "rgba(220,38,38,0.06)", border: "1.5px solid rgba(220,38,38,0.2)", color: "#dc2626", fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                    Blocked
                  </span>
                )}
                <button onClick={() => navigate("/cards")} style={{ flex: "0 0 auto", padding: "10px 14px", background: "transparent", border: "1.5px solid var(--ff-border,#D5DAE3)", color: "var(--ff-sub,#64748b)", fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer" }}>
                  Manage →
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ margin: "20px 38px 0", background: "var(--ff-card,#f8f9fb)", border: "1.5px solid var(--ff-border,#D5DAE3)", padding: "36px", textAlign: "center", color: "#64748b" }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>💳</div>
          <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 15 }}>No cards issued yet</div>
          <div style={{ fontSize: 13, marginBottom: 14 }}>Apply for a credit, debit, or forex card directly from the Cards page.</div>
          <button onClick={() => navigate("/cards")} style={{ padding: "10px 24px", background: "var(--ff-text,#111)", color: "var(--ff-bg,#fff)", border: "none", fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer" }}>Browse Cards →</button>
        </div>
      )}

      <div className="section-intro" style={{ padding: "60px 38px 0" }}>
        <h2>Portfolio, credit, cards, insurance, payments, and travel in one view.</h2>
      </div>

      <section className="home-pulse-grid">
        <article>
          <p className="kicker">Investments</p>
          <h3>{investmentPortfolio?.holdings?.length || 0} active positions</h3>
          <p>{investmentSummary}</p>
          <div className="cta-row"><button onClick={() => navigate("/investments")}>Open Investments</button></div>
        </article>
        <article>
          <p className="kicker">Loans</p>
          <h3>{Array.isArray(loans) ? loans.length : 0} active facilities</h3>
          <p>Credit score: {loanProfile?.creditScore ?? "N/A"}</p>
          <div className="cta-row"><button onClick={() => navigate("/loans")}>Open Loans</button></div>
        </article>
        <article>
          <p className="kicker">Fixed Deposits</p>
          <h3>Secure term growth</h3>
          <p>Create, track maturity, and close deposits from one screen.</p>
          <div className="cta-row"><button onClick={() => navigate("/fixed-deposits")}>Open Fixed Deposits</button></div>
        </article>
      </section>

      <section className="home-pulse-grid">
        <article>
          <p className="kicker">Cards</p>
          <h3>Payment solutions</h3>
          <p>Credit, debit, forex, and EMI cards tailored to your needs.</p>
          <div className="cta-row"><button onClick={() => navigate("/cards")}>Browse Cards</button></div>
        </article>
        <article>
          <p className="kicker">Insurance</p>
          <h3>Coverage options</h3>
          <p>Life, health, travel, and specialty insurance for your protection.</p>
          <div className="cta-row"><button onClick={() => navigate("/insurance")}>Browse Insurance</button></div>
        </article>
        <article>
          <p className="kicker">Pay & Transfer</p>
          <h3>Bills & autopay</h3>
          <p>Pay utilities, loans, and subscriptions with scheduling support.</p>
          <div className="cta-row"><button onClick={() => navigate("/payments")}>Pay a Bill</button></div>
        </article>
      </section>

      <section className="home-pulse-grid">
        <article>
          <p className="kicker">Travel</p>
          <h3>Curated destinations</h3>
          <p>Browse exclusive travel deals and book with your linked accounts.</p>
          <div className="cta-row"><button onClick={() => navigate("/travel")}>Browse Offers</button></div>
        </article>
        <article>
          <p className="kicker">Trusted Recipients</p>
          <h3>Beneficiaries & nominees</h3>
          <p>Beneficiaries: {beneficiaries.length} | Nominees: {nominees.length}</p>
          <div className="dashboard-form-stack" style={{ marginTop: 12 }}>
            <label>Beneficiary name</label>
            <input value={beneficiaryName} onChange={(e) => setBeneficiaryName(e.target.value)} />
            <label>Beneficiary account</label>
            <input value={beneficiaryAcc} onChange={(e) => setBeneficiaryAcc(e.target.value)} />
            <button onClick={addBeneficiary}>Add beneficiary</button>
          </div>
        </article>
        <article>
          <p className="kicker">Security & Controls</p>
          <h3>Protection status</h3>
          <ul style={{ paddingLeft: 18, margin: "8px 0 0", color: "#5a5a5a", lineHeight: 1.75 }}>
            {mockAlerts.map((alert) => <li key={alert}>{alert}</li>)}
          </ul>
        </article>
      </section>

      <h2 className="section-header">Featured For You</h2>
      <div className="mkt-grid">
        <div className="mkt-card dark">
          <p className="mkt-tag">Powered by Goldman Sachs</p>
          <h3 className="mkt-title">Your money, engineered for growth.</h3>
          <p className="mkt-body">Our high-yield savings infrastructure delivers institutional-grade returns to everyday accounts.</p>
          <div className="mkt-cta"><button>Explore Savings</button></div>
        </div>
        <div className="mkt-card">
          <p className="mkt-tag">Seamless Transfers</p>
          <h3 className="mkt-title">Instant ACH sync. Zero friction.</h3>
          <p className="mkt-body">Your money moves at the speed of intent — not banking hours. Link external accounts in seconds.</p>
          <div className="mkt-cta"><button>Link Accounts</button></div>
        </div>
        <div className="mkt-card">
          <p className="mkt-tag">Premium Tier</p>
          <h3 className="mkt-title">Choose your card. Unlock your world.</h3>
          <p className="mkt-body">From metal black cards to concierge travel benefits — upgrade to a tier built around how you actually live.</p>
          <div className="mkt-cta"><button onClick={() => navigate("/cards")}>Browse All Cards</button></div>
        </div>
      </div>

      <div className="upgrade-banner">
        <div>
          <p className="upgrade-label">Ready to Upgrade?</p>
          <h2 className="upgrade-title">Unlock premium benefits with Silverstone Select today.</h2>
        </div>
        <div className="upgrade-btns">
          <button onClick={() => navigate("/cards")}>Browse Cards</button>
          <button className="ghost" onClick={() => navigate("/investments")}>Start Investing</button>
        </div>
      </div>

      <section className="insight-banner">
        <div>
          <p className="kicker">System Status</p>
          <h2>{message || "Connected. All API modules are active."}</h2>
        </div>
        <div className="cta-row">
          <button onClick={logout} className="cta-primary">Sign out</button>
          <button onClick={() => navigate("/accounts")} className="cta-secondary">Account Workspace</button>
        </div>
      </section>

      <Footer />
    </div>
  );
}