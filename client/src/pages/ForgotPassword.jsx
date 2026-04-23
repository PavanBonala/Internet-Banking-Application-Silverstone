import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { forgotPasswordRequest, forgotPasswordVerify } from "../services/api";
import { isAuthenticated } from "../utils/auth";

const panelTransition = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -18 },
  transition: { duration: 0.28, ease: "easeOut" },
};

export default function ForgotPassword() {
  const navigate = useNavigate();

  // Pin to light theme same as login page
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

  // ── State ─────────────────────────────────────────────────────────
  const [step, setStep] = useState("userId");          // userId | password | otp | success
  const [userId, setUserId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  // OTP countdown (300s = 5min) + resend cooldown (60s)
  const [otpExpiry, setOtpExpiry]       = useState(0);   // seconds remaining
  const [resendCooldown, setResendCooldown] = useState(0); // seconds until resend enabled
  const [redirectCountdown, setRedirectCountdown] = useState(5); // success auto-redirect

  // Tick OTP expiry down
  useEffect(() => {
    if (step !== "otp" || otpExpiry <= 0) return;
    const t = setInterval(() => setOtpExpiry(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [step, otpExpiry]);

  // Tick resend cooldown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  // Auto-redirect on success
  useEffect(() => {
    if (step !== "success") return;
    if (redirectCountdown <= 0) { navigate("/login"); return; }
    const t = setInterval(() => setRedirectCountdown(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [step, redirectCountdown, navigate]);
  const setInfo  = (msg) => { setIsError(false); setMessage(msg); };
  const setError = (msg) => { setIsError(true);  setMessage(msg); };

  // ── Step 1: Confirm User ID ───────────────────────────────────────
  const handleUserId = (e) => {
    e.preventDefault();
    if (!userId.trim() || isNaN(Number(userId))) {
      setError("Enter a valid numeric User ID.");
      return;
    }
    setMessage("");
    setStep("password");
  };

  // ── Step 2: Enter new passwords ───────────────────────────────────
  const handlePassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      const result = await forgotPasswordRequest({ userId, newPassword, confirmPassword });
      setInfo(result.message);
      setStep("otp");
    } catch (err) {
      setError(err.message || "Request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Verify OTP ────────────────────────────────────────────
  const handleOtp = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setMessage("");
      await forgotPasswordVerify({ userId, otp });
      setStep("success");
    } catch (err) {
      setError(err.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  // ── Resend OTP ──────────────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      setLoading(true);
      setMessage("");
      const result = await forgotPasswordRequest({ userId, newPassword, confirmPassword });
      setInfo(result.message);
      setOtpExpiry(300);
      setResendCooldown(60);
    } catch (err) {
      setError(err.message || "Resend failed.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step labels ───────────────────────────────────────────────────
  const stepLabel = {
    userId:   "Step 1 — Identify",
    password: "Step 2 — New Password",
    otp:      "Step 3 — Verify",
    success:  "Complete",
  }[step];

  const stepIndex = { userId: 0, password: 1, otp: 2, success: 3 }[step];

  return (
    <main className="login-route-page fp-page">
      <section className="login-route-shell">

        {/* ── Left panel ── */}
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
              Reset your Online Banking password securely through a guided three-step verification flow.
            </p>
          </div>

          <div className="login-copy-block">
            <p className="login-page-kicker">Password Reset</p>
            <p className="login-page-intro">
              Enter your User ID, choose a new password, then confirm with a one-time code sent to your registered email and mobile number.
            </p>
          </div>

          {/* ── Progress stepper ── */}
          <div className="fp-stepper">
            {["Identify", "New Password", "Verify OTP"].map((label, i) => (
              <div key={label} className={`fp-step ${i < stepIndex ? "fp-step--done" : i === stepIndex ? "fp-step--active" : ""}`}>
                <div className="fp-step-dot">{i < stepIndex ? "✓" : i + 1}</div>
                <span className="fp-step-label">{label}</span>
                {i < 2 && <div className="fp-step-line" />}
              </div>
            ))}
          </div>

          {/* ── Panel ── */}
          <div className="panel fp-panel">
            <div className="panel-head">
              <p className="panel-step">{stepLabel}</p>
            </div>

            <AnimatePresence mode="wait">

              {/* Step 1: User ID */}
              {step === "userId" && (
                <motion.form key="userId" onSubmit={handleUserId} className="panel-form" {...panelTransition}>
                  <label>User ID</label>
                  <input
                    type="number"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="Enter your User ID"
                    required
                    autoFocus
                    disabled={loading}
                  />
                  <div className="panel-actions">
                    <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={loading}>
                      Continue
                    </motion.button>
                  </div>
                </motion.form>
              )}

              {/* Step 2: New Password */}
              {step === "password" && (
                <motion.form key="password" onSubmit={handlePassword} className="panel-form" {...panelTransition}>
                  <div className="fp-user-badge">
                    <span>User ID:</span>
                    <strong>{userId}</strong>
                    <button type="button" className="fp-change-link" onClick={() => { setStep("userId"); setMessage(""); }}>
                      Change
                    </button>
                  </div>

                  <label>New Password</label>
                  <div className="fp-pw-wrap">
                    <input
                      type={showPw ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                      autoFocus
                      disabled={loading}
                    />
                    <button type="button" className="fp-pw-toggle" onClick={() => setShowPw(!showPw)} tabIndex={-1}>
                      {showPw ? "Hide" : "Show"}
                    </button>
                  </div>

                  <label>Confirm New Password</label>
                  <div className="fp-pw-wrap">
                    <input
                      type={showConfirmPw ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      required
                      disabled={loading}
                    />
                    <button type="button" className="fp-pw-toggle" onClick={() => setShowConfirmPw(!showConfirmPw)} tabIndex={-1}>
                      {showConfirmPw ? "Hide" : "Show"}
                    </button>
                  </div>

                  {/* Strength indicator */}
                  {newPassword.length > 0 && (() => {
                    const hasUpper   = /[A-Z]/.test(newPassword);
                    const hasDigit   = /\d/.test(newPassword);
                    const hasSpecial = /[!@#$%^&*]/.test(newPassword);
                    const score = (newPassword.length >= 6 ? 1 : 0) + (hasUpper ? 1 : 0) + (hasDigit ? 1 : 0) + (hasSpecial ? 1 : 0);
                    const level = score <= 1 ? "weak" : score === 2 ? "fair" : score === 3 ? "good" : "strong";
                    const label = score <= 1 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong";
                    return (
                      <div className="fp-strength">
                        <div className={`fp-strength-bar fp-strength-bar--${level}`} />
                        <span className="fp-strength-label">{label} — {!hasUpper ? "add uppercase, " : ""}{!hasDigit ? "add number, " : ""}{!hasSpecial ? "add symbol" : ""}</span>
                      </div>
                    );
                  })()}

                  <div className="panel-actions split-actions">
                    <button type="button" className="ghost" onClick={() => { setStep("userId"); setMessage(""); }} disabled={loading}>
                      Back
                    </button>
                    <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={loading}>
                      {loading ? "Sending OTP…" : "Send OTP"}
                    </motion.button>
                  </div>
                </motion.form>
              )}

              {/* Step 3: OTP */}
              {step === "otp" && (
                <motion.form key="otp" onSubmit={handleOtp} className="panel-form" {...panelTransition}>
                  <div className="otp-notice">
                    <span className="otp-notice-icon">🔐</span>
                    <span className="otp-notice-text">
                      A 6-digit OTP has been sent to your registered <strong>email address</strong> and{" "}
                      <strong>mobile number</strong>.
                    </span>
                  </div>

                  {/* Expiry countdown */}
                  {otpExpiry > 0 ? (
                    <div style={{ textAlign: "center", fontSize: 13, color: otpExpiry < 60 ? "#dc2626" : "#6b7280", marginBottom: 8, fontVariantNumeric: "tabular-nums" }}>
                      OTP expires in {Math.floor(otpExpiry / 60)}:{String(otpExpiry % 60).padStart(2, "0")}
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", fontSize: 13, color: "#dc2626", marginBottom: 8 }}>
                      OTP has expired — please resend.
                    </div>
                  )}

                  <label>One-Time Password</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    autoFocus
                    disabled={loading}
                  />

                  <div className="panel-actions split-actions">
                    <button type="button" className="ghost" onClick={handleResend} disabled={loading || resendCooldown > 0}>
                      {loading ? "Resending…" : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
                    </button>
                    <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={loading || otpExpiry <= 0}>
                      {loading ? "Verifying…" : "Reset Password"}
                    </motion.button>
                  </div>
                </motion.form>
              )}

              {/* Success */}
              {step === "success" && (
                <motion.div key="success" className="panel-form fp-success" {...panelTransition}>
                  <div className="fp-success-icon">✓</div>
                  <h3 className="fp-success-title">Password Reset Successfully</h3>
                  <p className="fp-success-body">
                    Your password has been updated. A confirmation has been sent to your registered email address.
                    You can now sign in with your new password.
                  </p>
                  <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 16, textAlign: "center" }}>
                    Redirecting to login in <strong style={{ color: "#111" }}>{redirectCountdown}s</strong>…
                  </p>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    className="fp-go-login"
                    onClick={() => navigate("/login")}
                  >
                    Go to Login Now
                  </motion.button>
                </motion.div>
              )}

            </AnimatePresence>

            {message && (
              <p className={`panel-message${isError ? " panel-message--error" : ""}`}>
                {message}
              </p>
            )}
          </div>

          <div className="panel-meta">
            <Link to="/login">Back to Login</Link>
            <Link to="/register">Create account</Link>
          </div>

          <div className="panel-footnote">
            <span>/</span>
            <p>
              Your connection is encrypted and secure. Silverstone uses industry-leading security to protect your data.
            </p>
          </div>
        </motion.div>

        {/* ── Right decorative panel ── */}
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
