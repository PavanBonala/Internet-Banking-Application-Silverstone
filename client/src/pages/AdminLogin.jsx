import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import LoginPanel from "../components/LoginPanel";
import { isAuthenticated, getSession, saveSession } from "../utils/auth";

export default function AdminLogin() {
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) {
      const session = getSession();
      if (session?.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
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
    <main className="adm-page">
      <style>{`
        .adm-page {
          min-height: 100vh;
          background: #0A0E17;
          color: #fff;
        }
        .adm-shell {
          min-height: 100vh;
          display: grid;
          grid-template-columns: minmax(420px, 1fr) minmax(560px, 1fr);
        }
        @media (max-width: 860px) {
          .adm-shell { grid-template-columns: 1fr; }
          .adm-art { display: none; }
        }

        /* LEFT — dark art panel */
        .adm-art {
          position: relative;
          overflow: hidden;
          background: #070a12;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 48px 44px;
        }
        .adm-grid-overlay {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(96,165,250,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96,165,250,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }
        .adm-dot {
          position: absolute;
          border-radius: 50%;
          background: rgba(96,165,250,0.12);
          filter: blur(40px);
        }
        .adm-dot-1 { width: 260px; height: 260px; top: 10%; left: 15%; }
        .adm-dot-2 { width: 180px; height: 180px; bottom: 20%; right: 10%; background: rgba(148,163,184,0.06); }
        .adm-dot-3 { width: 120px; height: 120px; top: 50%; left: 50%; background: rgba(96,165,250,0.08); }
        .adm-node-row {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 280px;
          height: 280px;
        }
        .adm-node {
          position: absolute;
          width: 8px; height: 8px;
          border-radius: 50%;
          background: rgba(96,165,250,0.5);
          border: 1px solid rgba(96,165,250,0.8);
        }
        .adm-node::after {
          content: '';
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%,-50%);
          width: 20px; height: 20px;
          border-radius: 50%;
          border: 1px solid rgba(96,165,250,0.2);
        }
        .adm-node-center { top: 50%; left: 50%; transform: translate(-50%,-50%); background: rgba(96,165,250,0.9); width: 12px; height: 12px; }
        .adm-line {
          position: absolute;
          top: 50%; left: 0;
          width: 50%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(96,165,250,0.3));
          transform-origin: right center;
        }
        .adm-art-copy { position: relative; z-index: 1; }
        .adm-art-copy h2 {
          font-size: 32px; font-weight: 300; letter-spacing: -0.04em;
          color: rgba(255,255,255,0.85); margin: 0 0 12px; line-height: 1.2;
        }
        .adm-art-copy p { font-size: 13px; color: rgba(255,255,255,0.35); line-height: 1.7; max-width: 340px; }
        .adm-art-badge {
          display: inline-block;
          border: 1px solid rgba(96,165,250,0.3);
          color: #60a5fa;
          font-size: 10px; font-weight: 700; letter-spacing: 0.18em;
          padding: 5px 12px; text-transform: uppercase; margin-bottom: 20px;
        }

        /* RIGHT — dark form panel */
        .adm-panel {
          background: #0d1220;
          border-left: 1px solid rgba(255,255,255,0.05);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px 52px 32px;
        }
        .adm-brand-block { display: grid; gap: 18px; }
        .adm-brand-lockup { display: flex; align-items: flex-start; gap: 14px; }
        .adm-brand-lockup h1 {
          margin: 0; font-size: 2rem; line-height: 0.9;
          letter-spacing: -0.06em; color: #fff;
        }
        .adm-brand-lockup span {
          display: inline-block; margin-top: 4px;
          padding-left: 12px; border-left: 1px solid rgba(255,255,255,0.2);
          font-size: 12px; line-height: 1.25; letter-spacing: 0.12em;
          color: rgba(255,255,255,0.4);
        }
        .adm-restricted {
          font-size: 12px; color: rgba(255,255,255,0.25); line-height: 1.7;
        }
        .adm-copy-block { margin: 24px 0 32px; }
        .adm-copy-block h2 {
          margin: 0 0 10px;
          font-size: clamp(1.8rem, 3vw, 2.8rem);
          font-weight: 700; letter-spacing: -0.06em;
          color: #fff;
        }
        .adm-copy-block p { font-size: 13px; color: rgba(255,255,255,0.35); line-height: 1.8; }

        /* override login panel for dark bg */
        .adm-panel .login-panel { background: transparent; }
        .adm-panel .panel-head h3 { font-size: 2.2rem; color: #fff; }
        .adm-panel .panel-head small { color: rgba(255,255,255,0.4); border-bottom-color: rgba(255,255,255,0.08); }
        .adm-panel .panel-form input,
        .adm-panel .panel-form select {
          background: rgba(255,255,255,0.04);
          border-color: rgba(255,255,255,0.1);
          color: #fff; padding: 14px 16px; font-size: 15px;
        }
        .adm-panel .panel-form input::placeholder { color: rgba(255,255,255,0.2); }
        .adm-panel .panel-form label { color: rgba(255,255,255,0.45); margin-top: 14px; }
        .adm-panel .panel-btn {
          background: #1e3a5f; border-color: #1e3a5f; color: #60a5fa;
        }
        .adm-panel .panel-btn:hover { background: #60a5fa; color: #0A0E17; border-color: #60a5fa; }
        .adm-panel .panel-progress-track { background: rgba(255,255,255,0.08); }
        .adm-panel .panel-progress-fill { background: #60a5fa; }
        .adm-panel .panel-progress-label { color: rgba(255,255,255,0.25); }
        .adm-panel .panel-readonly { background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.5); }

        .adm-utility-links {
          display: flex; gap: 24px; flex-wrap: wrap;
          margin-top: 32px; padding-top: 20px;
          border-top: 1px solid rgba(255,255,255,0.06);
        }
        .adm-utility-links a {
          font-size: 12px; color: rgba(255,255,255,0.58);
          text-decoration: none; transition: color 0.2s;
          border: 1px solid rgba(255,255,255,0.14);
          padding: 7px 14px;
          font-weight: 600; letter-spacing: 0.06em;
        }
        .adm-utility-links a:hover { color: #fff; border-color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.04); }
      `}</style>

      <div className="adm-shell">
        {/* LEFT: Dark art panel */}
        <motion.div
          className="adm-art"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="adm-grid-overlay" />
          <div className="adm-dot adm-dot-1" />
          <div className="adm-dot adm-dot-2" />
          <div className="adm-dot adm-dot-3" />
          <div className="adm-node-row">
            <div className="adm-node adm-node-center" />
            {[0,60,120,180,240,300].map((deg) => (
              <div key={deg} className="adm-node" style={{
                top: `calc(50% + ${Math.sin(deg*Math.PI/180)*110}px)`,
                left: `calc(50% + ${Math.cos(deg*Math.PI/180)*110}px)`,
                transform: 'translate(-50%,-50%)'
              }} />
            ))}
          </div>
          <div className="adm-art-copy">
            <div className="adm-art-badge">Admin Portal</div>
            <h2>Silverstone Management Console</h2>
            <p>
              Restricted access for authorized administrators. All sessions are logged, monitored, and governed under internal security policy.
            </p>
          </div>
        </motion.div>

        {/* RIGHT: Form panel */}
        <motion.div
          className="adm-panel"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: "easeOut", delay: 0.08 }}
        >
          <div>
            <div className="adm-brand-block">
              <div className="adm-brand-lockup">
                <h1>SILVERSTONE</h1>
                <span>ADMINISTRATION</span>
              </div>
              <p className="adm-restricted">
                Access to this console is governed by internal policy. Unauthorized access attempts are logged and reported.
              </p>
            </div>

            <div className="adm-copy-block">
              <h2>Administrator Sign In</h2>
              <p>Authenticate with your admin credentials to access the management console.</p>
            </div>

            <LoginPanel onSuccess={onLoginSuccess} variant="immersive" />
          </div>

          <div className="adm-utility-links">
            <Link to="/">Back to Home</Link>
            <Link to="/login">Client Login</Link>
            <Link to="/privacy">Security Policy</Link>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
