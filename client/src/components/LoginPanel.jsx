import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { loginUser, verifyOtp } from "../services/api";

const panelTransition = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -18 },
  transition: { duration: 0.28, ease: "easeOut" },
};

export default function LoginPanel({ onSuccess, compact = false, variant = "default" }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState("");
  const [step, setStep] = useState("userId");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);

  const goToPasswordStep = (event) => {
    event.preventDefault();

    if (!userId.trim()) {
      setMessage("Enter your user ID to continue.");
      return;
    }

    setMessage("");
    setStep("password");
  };

  const sendOtp = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const result = await loginUser({ userId, password });
      setMessage(result.message || "OTP sent.");

      if (result.success) {
        setRole(result.role || "");
        setStep("otp");
      }
    } catch (error) {
      setMessage(error.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const result = await verifyOtp({ userId, otp });
      setMessage(result.message || "OTP verified.");

      if (result.success) {
        onSuccess({ userId: Number(userId), role, remember });
      }
    } catch (error) {
      setMessage(error.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep("userId");
    setPassword("");
    setOtp("");
    setRole("");
    setMessage("");
  };

  return (
    <div className={`login-panel ${compact ? "compact" : ""} ${variant === "immersive" ? "immersive" : ""}`}>
      <div className="panel-head">
        <div className="panel-status">
          <span className="panel-dot" />
          <p>Secure Connection</p>
        </div>
        <h3>Client Access</h3>
        <small>Enter your credentials to access your account</small>
      </div>

      <div className="panel-progress" role="progressbar" aria-label="Login progress">
        <div className="panel-progress-track">
          <div
            className="panel-progress-fill"
            style={{
              width: step === "userId" ? "33%" : step === "password" ? "67%" : "100%",
            }}
          />
        </div>
        <p className="panel-progress-label">
          {step === "userId" ? "Step 1 — Identify" : step === "password" ? "Step 2 — Authenticate" : "Step 3 — Verify"}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === "userId" && (
          <motion.form key="userId" onSubmit={goToPasswordStep} className="panel-form" {...panelTransition}>
            <label>User ID</label>
            <input
              type="number"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              placeholder="Enter your user ID"
              required
              disabled={loading}
            />

            <motion.button whileTap={{ scale: 0.98 }} disabled={loading} type="submit">
              Continue
            </motion.button>
          </motion.form>
        )}

        {step === "password" && (
          <motion.form key="password" onSubmit={sendOtp} className="panel-form" {...panelTransition}>
            <label>User ID</label>
            <input type="number" value={userId} disabled className="panel-readonly" />

            <div className="label-row">
              <label>Password</label>
              <Link to="/forgot-password">Forgot?</Link>
            </div>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
              disabled={loading}
            />

            <label className="remember-row">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Keep me logged in on this device</span>
            </label>

            <div className="panel-actions split-actions">
              <button type="button" className="ghost" onClick={() => setStep("userId")} disabled={loading}>
                Back
              </button>
              <motion.button whileTap={{ scale: 0.98 }} disabled={loading} type="submit">
                {loading ? "Sending OTP..." : "Send OTP"}
              </motion.button>
            </div>
          </motion.form>
        )}

        {step === "otp" && (
          <motion.form key="otp" onSubmit={submitOtp} className="panel-form" {...panelTransition}>
            <div className="otp-notice">
              <span className="otp-notice-icon">🔐</span>
              <span className="otp-notice-text">
                A 6-digit OTP has been sent to your registered <strong>email address</strong> and{" "}
                <strong>mobile number</strong>. It expires in 5 minutes.
              </span>
            </div>
            <label>One-Time Password</label>
            <input
              type="text"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              autoComplete="one-time-code"
              inputMode="numeric"
              required
              disabled={loading}
            />

            <div className="panel-actions split-actions">
              <button type="button" className="ghost" onClick={() => setStep("password")} disabled={loading}>
                Back
              </button>
              <motion.button whileTap={{ scale: 0.98 }} disabled={loading} type="submit">
                {loading ? "Verifying..." : "Verify OTP"}
              </motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="panel-meta">
        <Link to="/forgot-password">Forgot password?</Link>
        <Link to="/register">Create account</Link>
      </div>

      {message && <p className="panel-message">{message}</p>}

      {compact && step === "userId" && (
        <Link to="/login" className="advanced-link">
          Advanced Login
        </Link>
      )}

      <div className="panel-footnote">
        <span>/</span>
        <p>
          Your connection is encrypted and secure. Silverstone uses industry-leading security to protect your data.
        </p>
      </div>
    </div>
  );
}
