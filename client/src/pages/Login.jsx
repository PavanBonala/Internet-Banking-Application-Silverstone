import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import LoginPanel from "../components/LoginPanel";
import { loginHighlights } from "../data/loginContent";
import { isAuthenticated, saveSession } from "../utils/auth";

export default function Login() {
  const navigate = useNavigate();

  // Pin login page to light theme — no toggle allowed here
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.getAttribute("data-pub-theme");
    root.setAttribute("data-pub-theme", "light");
    return () => {
      root.setAttribute("data-pub-theme", prev || "dark");
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const onLoginSuccess = ({ userId, role }) => {
    saveSession({ userId, role });
    if (role === "ADMIN") {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <main className="login-route-page">
      <section className="login-route-shell">
        <motion.div
          className="login-route-panel"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <div className="login-brand-block">
            <div className="login-brand-lockup">
              <h1>SILVERSTONE</h1>
              <span>TRANSACTION BANKING</span>
            </div>
            <p className="login-fdic-note">
              Secure digital banking access for verified Silverstone clients and account holders.
            </p>
          </div>

          <div className="login-copy-block">
            <p className="login-page-kicker">Please Log In</p>
            <p className="login-page-intro">
              Sign in through a guided three-step flow designed around the working backend: enter your user ID, continue with your password, then confirm with OTP.
            </p>
          </div>

          <LoginPanel onSuccess={onLoginSuccess} variant="immersive" />

          <div className="login-highlights">
            {loginHighlights.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>

          <div className="login-utility-links">
            <Link to="/forgot-password">Forgot Password?</Link>
            <Link to="/register">Open an Account</Link>
            <Link to="/privacy">Security</Link>
            <Link to="/cookie-policy">Cookie Notice</Link>
            <Link to="/regulatory-disclosures">Bank Regulatory Information</Link>
            <Link to="/">Back to Home</Link>
          </div>
        </motion.div>

        <motion.div
          className="login-route-art"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: "easeOut", delay: 0.08 }}
        >
          <div className="login-wave login-wave-one" />
          <div className="login-wave login-wave-two" />
          <div className="login-wave login-wave-three" />
        </motion.div>
      </section>

    </main>
  );
}
