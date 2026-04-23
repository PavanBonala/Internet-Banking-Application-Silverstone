import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import Cards from "./pages/Cards";
import CardDetails from "./pages/CardDetails";
import Loans from "./pages/Loans";
import Investments from "./pages/Investments";
import SIP from "./pages/SIP";
import FixedDeposits from "./pages/FixedDeposits";
import Insurance from "./pages/Insurance";
import Payments from "./pages/Payments";
import Travel from "./pages/Travel";
import PremierHub from "./pages/PremierHub";
import Rewards from "./pages/Rewards";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import AdminHub from "./pages/AdminHub";
import AdminCustomers from "./pages/AdminCustomers";
import AdminAccounts from "./pages/AdminAccounts";
import AdminLedger from "./pages/AdminLedger";
import AdminFraud from "./pages/AdminFraud";
import AdminModules from "./pages/AdminModules";
import AdminAudit from "./pages/AdminAudit";
import AdminLoans from "./pages/AdminLoans";
import AdminCards from "./pages/AdminCards";
import AdminRewards from "./pages/AdminRewards";
import AdminTravel from "./pages/AdminTravel";
import AdminNotifications from "./pages/AdminNotifications";
import Alerts from "./pages/Alerts";
import OnboardingSetup from "./pages/OnboardingSetup";
import Transfer from "./pages/Transfer";
import Payees from "./pages/Payees";
import StaticPage from "./pages/StaticPage";
import { pageCatalog } from "./data/siteContent";
import Insights from "./pages/Insights";
import OurFirm from "./pages/OurFirm";
import Solutions from "./pages/Solutions";
import Industries from "./pages/Industries";
import Sustainability from "./pages/Sustainability";
import GlobalMarkets from "./pages/GlobalMarkets";
import AssetManagement from "./pages/AssetManagement";
import PrivateWealth from "./pages/PrivateWealth";
import LandingPage from "./pages/LandingPage";
import Careers from "./pages/Careers";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Deposits from "./pages/Deposits";
import Forex from "./pages/Forex";
import StocksTrading from "./pages/StocksTrading";
import RegulatoryDisclosures from "./pages/RegulatoryDisclosures";
import CookiePolicy from "./pages/CookiePolicy";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import { getSession } from "./utils/auth";
import { ThemeProvider } from "./context/ThemeContext";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

function RegisterRoute() {
  const navigate = useNavigate();
  return <Register onBack={() => navigate("/login")} />;
}

function ProtectedRoute({ children }) {
  const session = getSession();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function useCustomerContext() {
  const session = getSession();
  const userId = session?.userId;

  const [customerId, setCustomerId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCustomerProfile = async () => {
      try {
        setLoading(true);
        setError("");

        if (!userId) {
          setError("Session expired. Please log in again.");
          return;
        }

        const response = await fetch(`${API_BASE}/api/customers/by-user/${userId}`);
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message || "Failed to load customer profile");
        }

        setCustomerId(data.customerId);
      } catch (err) {
        setError(err.message || "Failed to load customer profile");
      } finally {
        setLoading(false);
      }
    };

    loadCustomerProfile();
  }, [userId]);

  return { session, userId, customerId, loading, error };
}

function AccountsRoute() {
  const navigate = useNavigate();
  const { session, userId, customerId, loading, error } = useCustomerContext();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Accounts...</h2>
          <p className="status">Fetching your customer profile.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Accounts</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Accounts customerId={customerId} userId={userId} onBack={() => navigate("/dashboard")} />;
}

function LoansRoute() {
  const navigate = useNavigate();
  const { session, customerId, loading, error } = useCustomerContext();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Loans...</h2>
          <p className="status">Fetching your customer profile.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loans</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Loans customerId={customerId} onBack={() => navigate("/dashboard")} />;
}

function InvestmentsRoute() {
  const navigate = useNavigate();
  const { session, customerId, loading, error } = useCustomerContext();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Investments...</h2>
          <p className="status">Fetching your customer profile.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Investments</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Investments customerId={customerId} onBack={() => navigate("/dashboard")} />;
}

function SIPRoute() {
  const navigate = useNavigate();
  const { session, customerId, loading, error } = useCustomerContext();
  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState("");

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        setAccountsLoading(true);
        setAccountsError("");

        if (!customerId) return;

        const response = await fetch(`${API_BASE}/api/accounts/customer/${customerId}`);
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message || "Failed to load accounts");
        }

        setAccounts(Array.isArray(data) ? data : []);
      } catch (err) {
        setAccountsError(err.message || "Failed to load accounts");
      } finally {
        setAccountsLoading(false);
      }
    };

    loadAccounts();
  }, [customerId]);

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading || accountsLoading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading SIP...</h2>
          <p className="status">Fetching your profile and accounts.</p>
        </div>
      </div>
    );
  }

  if (error || accountsError) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>SIP</h2>
          <p className="status">{error || accountsError}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <SIP customerId={customerId} accounts={accounts} onBack={() => navigate("/dashboard")} />;
}

function FixedDepositsRoute() {
  const navigate = useNavigate();
  const { session, customerId, loading, error } = useCustomerContext();
  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState("");

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        setAccountsLoading(true);
        setAccountsError("");

        if (!customerId) return;

        const response = await fetch(`${API_BASE}/api/accounts/customer/${customerId}`);
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message || "Failed to load accounts");
        }

        setAccounts(Array.isArray(data) ? data : []);
      } catch (err) {
        setAccountsError(err.message || "Failed to load accounts");
      } finally {
        setAccountsLoading(false);
      }
    };

    loadAccounts();
  }, [customerId]);

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading || accountsLoading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Fixed Deposits...</h2>
          <p className="status">Fetching your profile and accounts.</p>
        </div>
      </div>
    );
  }

  if (error || accountsError) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Fixed Deposits</h2>
          <p className="status">{error || accountsError}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <FixedDeposits customerId={customerId} accounts={accounts} onBack={() => navigate("/dashboard")} />;
}

function CardsRoute() {
  const navigate = useNavigate();
  const { session, customerId, loading, error } = useCustomerContext();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Cards...</h2>
          <p className="status">Fetching your customer profile.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Cards</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Cards customerId={customerId} onBack={() => navigate("/dashboard")} />;
}

function CardDetailsRoute() {
  const navigate = useNavigate();
  const { session, userId, customerId, loading, error } = useCustomerContext();
  const [creditProfile, setCreditProfile] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setProfileLoading(true);

        if (!customerId) return;

        const [profileRes, accountsRes] = await Promise.all([
          fetch(`${API_BASE}/api/creditprofile/${customerId}`),
          fetch(`${API_BASE}/api/accounts/customer/${customerId}`),
        ]);

        const profileData = await profileRes.json().catch(() => null);
        const accountsData = await accountsRes.json().catch(() => null);

        if (profileRes.ok && profileData) {
          setCreditProfile(profileData);
        }

        if (accountsRes.ok && accountsData) {
          setAccounts(Array.isArray(accountsData) ? accountsData : []);
        }
      } catch (err) {
        console.error("Error loading profile data:", err);
      } finally {
        setProfileLoading(false);
      }
    };

    loadData();
  }, [customerId]);

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading || profileLoading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Card Details...</h2>
          <p className="status">Fetching your profile and accounts.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Card Details</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/cards")}>Back to Cards</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <CardDetails
      customerId={customerId}
      accounts={accounts}
      creditProfile={creditProfile}
      onBack={() => navigate("/cards")}
    />
  );
}

function InsuranceRoute() {
  const navigate = useNavigate();
  const { session, customerId, loading, error } = useCustomerContext();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Insurance...</h2>
          <p className="status">Fetching your customer profile.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Insurance</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Insurance customerId={customerId} onBack={() => navigate("/dashboard")} />;
}

function PaymentsRoute() {
  const navigate = useNavigate();
  const { session, customerId, loading, error } = useCustomerContext();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Payments...</h2>
          <p className="status">Fetching your customer profile.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Payments</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Payments customerId={customerId} onBack={() => navigate("/dashboard")} />;
}

function TransferRoute() {
  const navigate = useNavigate();
  const { session, userId, customerId, loading, error } = useCustomerContext();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Transfer...</h2>
          <p className="status">Fetching your customer profile.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Transfer</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Transfer customerId={customerId} userId={userId} />;
}

function PayeesRoute() {
  const navigate = useNavigate();
  const { session, userId, customerId, loading, error } = useCustomerContext();

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Payees...</h2>
          <p className="status">Fetching your customer profile.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Payees</h2>
          <p className="status">{error}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Payees customerId={customerId} userId={userId} />;
}

function TravelRoute() {
  const navigate = useNavigate();
  const { session, customerId, loading, error } = useCustomerContext();
  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState("");

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        setAccountsLoading(true);
        setAccountsError("");

        if (!customerId) return;

        const response = await fetch(`${API_BASE}/api/accounts/customer/${customerId}`);
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.message || "Failed to load accounts");
        }

        setAccounts(Array.isArray(data) ? data : []);
      } catch (err) {
        setAccountsError(err.message || "Failed to load accounts");
      } finally {
        setAccountsLoading(false);
      }
    };

    loadAccounts();
  }, [customerId]);

  if (!session?.userId) {
    return <Navigate to="/login" replace />;
  }

  if (loading || accountsLoading) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Loading Travel...</h2>
          <p className="status">Fetching your profile and accounts.</p>
        </div>
      </div>
    );
  }

  if (error || accountsError) {
    return (
      <div className="app-shell">
        <div className="card">
          <h2>Travel</h2>
          <p className="status">{error || accountsError}</p>
          <div className="button-row">
            <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return <Travel customerId={customerId} accounts={accounts} onBack={() => navigate("/dashboard")} />;
}

export default function App() {
  return (
    <ThemeProvider>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/alerts" element={<ProtectedRoute><Alerts /></ProtectedRoute>} />
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/register" element={<RegisterRoute />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/accounts"
        element={
          <ProtectedRoute>
            <AccountsRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/loans"
        element={
          <ProtectedRoute>
            <LoansRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/investments"
        element={
          <ProtectedRoute>
            <InvestmentsRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/sip"
        element={
          <ProtectedRoute>
            <SIPRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/fixed-deposits"
        element={
          <ProtectedRoute>
            <FixedDepositsRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cards"
        element={
          <ProtectedRoute>
            <CardsRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/cards/:slug"
        element={
          <ProtectedRoute>
            <CardDetailsRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/insurance"
        element={
          <ProtectedRoute>
            <InsuranceRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <PaymentsRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/transfer"
        element={
          <ProtectedRoute>
            <TransferRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payees"
        element={
          <ProtectedRoute>
            <PayeesRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/travel"
        element={
          <ProtectedRoute>
            <TravelRoute />
          </ProtectedRoute>
        }
      />

      <Route
        path="/premier"
        element={
          <ProtectedRoute>
            <PremierHub />
          </ProtectedRoute>
        }
      />

      <Route
        path="/rewards"
        element={
          <ProtectedRoute>
            <Rewards />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminHub />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/customers"
        element={
          <ProtectedRoute>
            <AdminCustomers />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/accounts"
        element={
          <ProtectedRoute>
            <AdminAccounts />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/ledger"
        element={
          <ProtectedRoute>
            <AdminLedger />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/fraud"
        element={
          <ProtectedRoute>
            <AdminFraud />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/modules"
        element={
          <ProtectedRoute>
            <AdminModules />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/audit"
        element={
          <ProtectedRoute>
            <AdminAudit />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/loans"
        element={
          <ProtectedRoute>
            <AdminLoans />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/cards"
        element={
          <ProtectedRoute>
            <AdminCards />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/rewards"
        element={
          <ProtectedRoute>
            <AdminRewards />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/travel"
        element={
          <ProtectedRoute>
            <AdminTravel />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute>
            <AdminNotifications />
          </ProtectedRoute>
        }
      />

      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <OnboardingSetup />
          </ProtectedRoute>
        }
      />

      <Route path="/solutions" element={<Solutions />} />
      <Route path="/industries" element={<Industries />} />
      <Route path="/insights" element={<Insights />} />
      <Route path="/our-firm" element={<OurFirm />} />
      <Route path="/sustainability" element={<Sustainability />} />
      <Route path="/global-markets" element={<GlobalMarkets />} />
      <Route path="/asset-management" element={<AssetManagement />} />
      <Route path="/private-wealth" element={<PrivateWealth />} />
      <Route path="/careers" element={<Careers />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/deposits" element={<Deposits />} />
      <Route path="/forex" element={<Forex />} />
      <Route path="/stocks-trading" element={<StocksTrading />} />
      <Route path="/regulatory-disclosures" element={<RegulatoryDisclosures />} />
      <Route path="/cookie-policy" element={<CookiePolicy />} />

      {Object.entries(pageCatalog)
        .filter(([path]) =>
          ![
            "/solutions",
            "/industries",
            "/insights",
            "/our-firm",
            "/sustainability",
            "/global-markets",
            "/asset-management",
            "/private-wealth",
            "/careers",
            "/privacy",
            "/terms",
            "/deposits",
            "/forex",
            "/stocks-trading",
            "/regulatory-disclosures",
            "/cookie-policy",
            "/dashboard",
            "/accounts",
            "/loans",
            "/investments",
            "/sip",
            "/fixed-deposits",
            "/cards",
            "/insurance",
            "/payments",
            "/travel",
          ].includes(path)
        )
        .map(([path, page]) => (
          <Route
            key={path}
            path={path}
            element={
              <StaticPage
                title={page.title}
                description={page.description}
                image={page.image}
                points={page.points}
              />
            }
          />
        ))}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </ThemeProvider>
  );
}

