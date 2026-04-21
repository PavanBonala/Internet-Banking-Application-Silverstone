/**
 * Register.jsx  —  Silverstone Client Onboarding / KYC Registration
 *
 * Multi-step form:
 *   Step 1 — Account Credentials   (name, email, phone, password)
 *   Step 2 — Personal Details      (DOB, age, gender, marital status, father/mother name)
 *   Step 3 — Address               (full address with PIN & country)
 *   Step 4 — KYC Documents         (primary + secondary govt ID  |  doc upload teaser)
 *   Step 5 — Financial Profile     (occupation, income, source of funds, nationality)
 *   Step 6 — Review & Submit
 *   Success screen + credentials display → navigate to /login
 *
 * Theme: white/light background with black accents and headers.
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { registerCustomer } from "../services/api";

const CSS = `
.sreg-shell {
  min-height: 100vh;
  background: #f5f5f5;
  font-family: "Inter","Helvetica Neue",Arial,sans-serif;
  font-size: 14px;
  color: #111;
  display: flex;
  flex-direction: column;
}
.sreg-topbar {
  height: 60px;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  z-index: 100;
}
.sreg-brand { display: flex; align-items: center; gap: 12px; }
.sreg-brand-mark { color: #fff; font-size: 20px; }
.sreg-brand-name { font-size: 13px; font-weight: 900; letter-spacing: 0.24em; color: #fff; }
.sreg-brand-sub  { font-size: 8px; letter-spacing: 0.14em; color: rgba(255,255,255,0.38); margin-top: 1px; }
.sreg-login-link { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: rgba(255,255,255,0.6); text-decoration: none; text-transform: uppercase; }
.sreg-login-link:hover { color: #fff; }
.sreg-progress {
  background: #000;
  padding: 16px 40px;
  display: flex;
  gap: 0;
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid #222;
}
.sreg-progress::-webkit-scrollbar { display: none; }
.sreg-step {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px 0 0;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.28);
  white-space: nowrap;
  flex-shrink: 0;
}
.sreg-step.active { color: #fff; }
.sreg-step.done { color: #4ade80; }
.sreg-step-num {
  width: 24px; height: 24px; border-radius: 50%;
  border: 1.5px solid rgba(255,255,255,0.15);
  display: flex; align-items:center; justify-content: center;
  font-size: 10px; font-weight: 800; flex-shrink: 0;
}
.sreg-step.active .sreg-step-num { border-color: #fff; color: #fff; background: rgba(255,255,255,0.08); }
.sreg-step.done .sreg-step-num { border-color: #4ade80; color: #4ade80; }
.sreg-step-connector { flex:1; height:1px; background:rgba(255,255,255,0.1); min-width:20px; max-width:40px; margin: 0 8px; }
.sreg-content { flex:1; display:flex; align-items:flex-start; justify-content:center; padding:48px 24px 80px; }
.sreg-card { background:#fff; border:1px solid #e2e6ea; box-shadow:0 2px 24px rgba(0,0,0,0.07); width:100%; max-width:680px; padding:0; overflow:hidden; }
.sreg-card-head { padding:28px 36px 22px; border-bottom:1px solid #f0f0f0; background:#000; }
.sreg-card-eyebrow { font-size:9px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:rgba(255,255,255,0.4); margin-bottom:6px; }
.sreg-card-title { font-size:22px; font-weight:900; color:#fff; margin:0 0 6px; }
.sreg-card-desc { font-size:12px; color:rgba(255,255,255,0.45); line-height:1.6; margin:0; }
.sreg-card-body { padding:32px 36px; }
.sreg-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
.sreg-grid.cols-1 { grid-template-columns:1fr; }
.sreg-grid.cols-3 { grid-template-columns:1fr 1fr 1fr; }
.sreg-field { display:flex; flex-direction:column; gap:6px; }
.sreg-field.full { grid-column:1/-1; }
.sreg-label { font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#555; }
.sreg-label .sreg-req { color:#e53e3e; margin-left:2px; }
.sreg-label .sreg-opt { font-weight:400; color:#aaa; font-size:9px; letter-spacing:0; text-transform:none; margin-left:4px; }
.sreg-input,.sreg-select { padding:11px 14px; border:1.5px solid #d4d8de; background:#fafbfc; color:#111; font-size:13.5px; outline:none; border-radius:0; transition:border-color 0.15s,background 0.15s; width:100%; box-sizing:border-box; font-family:inherit; }
.sreg-input:focus,.sreg-select:focus { border-color:#111; background:#fff; }
.sreg-input::placeholder { color:#b0b6be; }
.sreg-input-hint { font-size:10px; color:#888; line-height:1.45; }
.sreg-doc-item { display:flex; align-items:flex-start; gap:14px; padding:14px 18px; border:1.5px solid #e2e6ea; background:#fafbfc; margin-bottom:10px; }
.sreg-doc-item.accepted { border-color:#22c55e; background:rgba(34,197,94,0.03); }
.sreg-doc-check { width:20px; height:20px; border-radius:50%; background:#22c55e; color:#fff; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:800; flex-shrink:0; margin-top:2px; }
.sreg-doc-name { font-size:13px; font-weight:600; color:#111; margin-bottom:3px; }
.sreg-doc-note { font-size:11px; color:#777; line-height:1.5; }
.sreg-upload-zone { border:2px dashed #d4d8de; padding:24px; text-align:center; background:#fafbfc; cursor:not-allowed; opacity:0.6; }
.sreg-upload-icon { font-size:28px; margin-bottom:8px; }
.sreg-upload-label { font-size:12px; font-weight:600; color:#555; }
.sreg-upload-note { font-size:10px; color:#999; margin-top:4px; }
.sreg-upload-badge { display:inline-block; margin-top:10px; padding:4px 12px; background:#f0f9ff; border:1px solid #bae6fd; color:#0369a1; font-size:9px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; }
.sreg-review-section { margin-bottom:22px; }
.sreg-review-head { font-size:9px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:#888; padding:8px 0; border-bottom:1px solid #e8e8e8; margin-bottom:8px; }
.sreg-review-row { display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #f4f4f4; font-size:12.5px; }
.sreg-review-key { color:#666; font-weight:500; }
.sreg-review-val { color:#111; font-weight:600; max-width:55%; text-align:right; }
.sreg-err { font-size:11.5px; color:#c53030; background:#fff5f5; border:1px solid #fed7d7; padding:10px 14px; margin-top:16px; }
.sreg-info { font-size:11.5px; color:#2c5282; background:#ebf8ff; border:1px solid #bee3f8; padding:10px 14px; margin-bottom:20px; line-height:1.6; }
.sreg-warn { font-size:11.5px; color:#744210; background:#fffff0; border:1px solid #faf089; padding:10px 14px; margin-bottom:20px; line-height:1.6; }
.sreg-actions { display:flex; gap:12px; align-items:center; padding-top:24px; border-top:1px solid #f0f0f0; }
.sreg-btn-primary { padding:13px 28px; background:#000; color:#fff; border:none; font-size:10px; font-weight:800; letter-spacing:0.16em; text-transform:uppercase; cursor:pointer; transition:opacity 0.15s; }
.sreg-btn-primary:hover:not(:disabled){ opacity:0.82; }
.sreg-btn-primary:disabled { opacity:0.4; cursor:not-allowed; }
.sreg-btn-ghost { padding:13px 20px; background:transparent; color:#555; border:1.5px solid #d4d8de; font-size:10px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; cursor:pointer; transition:all 0.15s; }
.sreg-btn-ghost:hover { border-color:#000; color:#000; }
.sreg-success-shell { min-height:100vh; background:#000; color:#e2e8f0; display:flex; flex-direction:column; font-family:"Inter","Helvetica Neue",Arial,sans-serif; }
.sreg-success-body { flex:1; display:flex; align-items:center; justify-content:center; padding:48px 24px; }
.sreg-cred-card { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); max-width:560px; width:100%; padding:44px 40px; }
@media(max-width:600px){
  .sreg-grid{grid-template-columns:1fr;}
  .sreg-grid.cols-3{grid-template-columns:1fr;}
  .sreg-card-body,.sreg-card-head{padding:22px 18px;}
  .sreg-topbar,.sreg-progress{padding-left:16px;padding-right:16px;}
}
`;

const STEPS = [
  { num:1, label:"Credentials" },
  { num:2, label:"Personal" },
  { num:3, label:"Address" },
  { num:4, label:"KYC Docs" },
  { num:5, label:"Financial" },
  { num:6, label:"Review" },
];

const GOVT_ID_OPTIONS = [
  { value:"PASSPORT",        label:"Passport" },
  { value:"DRIVING_LICENSE", label:"Driving Licence" },
  { value:"AADHAR",          label:"Aadhaar (Proof of Possession — UIDAI)" },
  { value:"VOTER_ID",        label:"Voter's Identity Card (ECI)" },
  { value:"PAN",             label:"PAN Card" },
];

const ACCEPTED_DOCS = [
  { label:"Passport",                              desc:"Valid Indian or international passport" },
  { label:"Driving Licence",                       desc:"Valid driving licence issued by RTO" },
  { label:"Aadhaar Letter / e-Aadhaar / QR Code", desc:"Aadhaar letter from UIDAI, e-Aadhaar from uidai.gov.in, Aadhaar Secure QR Code, or Aadhaar Paperless Offline e-KYC" },
  { label:"Voter's Identity Card",                 desc:"Issued by the Election Commission of India" },
  { label:"NREGA Job Card",                        desc:"Duly signed by a State Government officer" },
  { label:"National Population Register Letter",  desc:"Containing name and address as issued by NPR" },
];

const INCOME_RANGES = [
  "Below \u20b92,50,000",
  "\u20b92,50,001 \u2013 \u20b95,00,000",
  "\u20b95,00,001 \u2013 \u20b910,00,000",
  "\u20b910,00,001 \u2013 \u20b925,00,000",
  "\u20b925,00,001 \u2013 \u20b950,00,000",
  "Above \u20b950,00,000",
];

const SOURCE_OPTIONS = [
  "Salary / Employment","Business Income","Professional Fees",
  "Agricultural Income","Rental Income","Investments / Dividends",
  "Inheritance / Gift","Others",
];

const slideAnim = {
  hidden: { opacity:0, x:22 },
  show:   { opacity:1, x:0, transition:{ duration:0.32, ease:[0.22,1,0.36,1] } },
  exit:   { opacity:0, x:-18, transition:{ duration:0.2 } },
};

function Field({ label, required, optional, hint, full, children }) {
  return (
    <div className={`sreg-field${full ? " full" : ""}`}>
      <label className="sreg-label">
        {label}
        {required && <span className="sreg-req"> *</span>}
        {optional && <span className="sreg-opt"> (optional)</span>}
      </label>
      {children}
      {hint && <span className="sreg-input-hint">{hint}</span>}
    </div>
  );
}

export default function Register({ onBack }) {
  const navigate = useNavigate();

  useEffect(() => {
    const root = document.documentElement;
    const prev = root.getAttribute("data-pub-theme");
    root.setAttribute("data-pub-theme", "light");
    return () => root.setAttribute("data-pub-theme", prev || "light");
  }, []);

  const [step, setStep]             = useState(1);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const [registered, setRegistered] = useState(null);

  const [form, setForm] = useState({
    customerName:"", emailId:"", phoneNo:"", password:"", confirmPassword:"",
    dateOfBirth:"", age:"", gender:"MALE", maritalStatus:"SINGLE", spouseName:"",
    fatherName:"", motherName:"",
    addressLine1:"", addressLine2:"", city:"", state:"", pinCode:"", country:"India",
    govtIdType:"AADHAR", govtIdNumber:"", secondaryIdType:"PAN", secondaryIdNumber:"",
    nationality:"Indian", occupation:"", annualIncome:"", sourceOfFunds:"",
  });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const onChange = e => set(e.target.name, e.target.value);

  useEffect(() => {
    if (!form.dateOfBirth) return;
    const dob = new Date(form.dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    if (age >= 0) set("age", String(age));
  }, [form.dateOfBirth]);

  const validate = () => {
    setError("");
    if (step === 1) {
      if (!form.customerName.trim()) return setError("Full name is required.") || false;
      if (!form.emailId.trim() || !/\S+@\S+\.\S+/.test(form.emailId)) return setError("Valid email is required.") || false;
      if (!form.phoneNo.trim() || !/^\d{10}$/.test(form.phoneNo.replace(/\D/g,""))) return setError("10-digit mobile number is required.") || false;
      if (!form.password || form.password.length < 8) return setError("Password must be at least 8 characters.") || false;
      if (form.password !== form.confirmPassword) return setError("Passwords do not match.") || false;
    }
    if (step === 2) {
      if (!form.dateOfBirth) return setError("Date of birth is required.") || false;
      const age = Number(form.age);
      if (!age || age < 18) return setError("You must be at least 18 years old.") || false;
    }
    if (step === 3) {
      if (!form.addressLine1.trim()) return setError("Address line 1 is required.") || false;
      if (!form.city.trim()) return setError("City is required.") || false;
      if (!form.state.trim()) return setError("State is required.") || false;
      if (!form.pinCode.trim() || !/^\d{6}$/.test(form.pinCode.trim())) return setError("Valid 6-digit PIN code is required.") || false;
    }
    if (step === 4) {
      if (!form.govtIdNumber.trim()) return setError("Primary KYC document number is required.") || false;
    }
    return true;
  };

  const next = () => {
    if (validate() !== true) return;
    setStep(s => s + 1);
    window.scrollTo(0, 0);
  };
  const back = () => { setError(""); setStep(s => s - 1); window.scrollTo(0,0); };

  const submit = async () => {
    setError(""); setLoading(true);
    try {
      const data = await registerCustomer({
        customerName: form.customerName.trim(),
        emailId:      form.emailId.trim(),
        phoneNo:      form.phoneNo.trim(),
        age:          Number(form.age),
        gender:       form.gender,
        password:     form.password,
        dateOfBirth:  form.dateOfBirth || null,
        fatherName:   form.fatherName.trim() || null,
        motherName:   form.motherName.trim() || null,
        maritalStatus: form.maritalStatus,
        spouseName:   form.spouseName.trim() || null,
        nationality:  form.nationality.trim() || "Indian",
        occupation:   form.occupation.trim() || null,
        annualIncome: form.annualIncome || null,
        sourceOfFunds: form.sourceOfFunds || null,
        addressLine1: form.addressLine1.trim() || null,
        addressLine2: form.addressLine2.trim() || null,
        city:         form.city.trim() || null,
        state:        form.state.trim() || null,
        pinCode:      form.pinCode.trim() || null,
        country:      form.country.trim() || "India",
        govtIdType:   form.govtIdType || null,
        govtIdNumber: form.govtIdNumber.trim() || null,
        secondaryIdType:   form.secondaryIdType || null,
        secondaryIdNumber: form.secondaryIdNumber.trim() || null,
      });
      if (data.success) {
        setRegistered({ userId:data.userId, customerId:data.customerId,
          customerName:form.customerName, emailId:form.emailId, phoneNo:form.phoneNo, gender:form.gender });
      } else {
        setError(data.message || "Registration failed.");
      }
    } catch (e) { setError(e.message || "Registration failed. Please try again."); }
    finally { setLoading(false); }
  };

  /* ── SUCCESS SCREEN ── */
  if (registered) {
    return (
      <div className="sreg-success-shell">
        <style>{CSS}</style>
        <nav style={{ background:"#000", height:60, display:"flex", alignItems:"center", padding:"0 40px", borderBottom:"1px solid #222" }}>
          <div className="sreg-brand">
            <span className="sreg-brand-mark">◉</span>
            <div>
              <div className="sreg-brand-name">SILVERSTONE</div>
              <div className="sreg-brand-sub">Registration Complete</div>
            </div>
          </div>
        </nav>
        <div className="sreg-success-body">
          <motion.div className="sreg-cred-card" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.5,ease:[0.22,1,0.36,1]}}>
            <div style={{textAlign:"center",marginBottom:32}}>
              <motion.div
                style={{width:64,height:64,borderRadius:"50%",border:"2px solid rgba(74,222,128,0.5)",background:"rgba(74,222,128,0.06)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,margin:"0 auto 18px",color:"#4ade80"}}
                initial={{scale:0.4,opacity:0}} animate={{scale:1,opacity:1}} transition={{delay:0.15,type:"spring",stiffness:260}}
              >✓</motion.div>
              <div style={{fontSize:9,fontWeight:700,letterSpacing:"0.24em",textTransform:"uppercase",color:"rgba(255,255,255,0.3)",marginBottom:8}}>Registration Successful</div>
              <h1 style={{fontSize:22,fontWeight:900,color:"#fff",margin:0,lineHeight:1.25}}>Welcome to Silverstone,<br/>{registered.customerName}</h1>
              <p style={{fontSize:12,color:"rgba(255,255,255,0.38)",marginTop:10,lineHeight:1.65,maxWidth:380,margin:"10px auto 0"}}>
                Your profile has been created. Save the credentials below — you will need them every time you log in.
              </p>
            </div>
            <div style={{background:"rgba(0,0,0,0.5)",border:"1px solid rgba(255,255,255,0.08)",padding:"20px 24px",marginBottom:20}}>
              <div style={{fontSize:8,fontWeight:700,letterSpacing:"0.22em",textTransform:"uppercase",color:"rgba(255,255,255,0.22)",marginBottom:14}}>Your Banking Credentials</div>
              {[
                {label:"User ID",     value:registered.userId,       big:true,  mono:true,  hint:"Use this to log in — keep it safe"},
                {label:"Customer ID", value:registered.customerId,   big:true,  mono:true,  hint:"Your unique banking reference"},
                {label:"Full Name",   value:registered.customerName, big:false, mono:false, hint:null},
                {label:"Email",       value:registered.emailId,      big:false, mono:false, hint:null},
                {label:"Mobile",      value:registered.phoneNo,      big:false, mono:false, hint:null},
                {label:"Gender",      value:registered.gender,       big:false, mono:false, hint:null},
              ].map(({label,value,big,mono,hint}) => (
                <div key={label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
                  <div>
                    <div style={{fontSize:9,color:"rgba(255,255,255,0.3)",fontWeight:600,letterSpacing:"0.08em",textTransform:"uppercase"}}>{label}</div>
                    {hint && <div style={{fontSize:9,color:"rgba(255,255,255,0.16)",marginTop:1}}>{hint}</div>}
                  </div>
                  <div style={{fontSize:big?22:13,fontWeight:big?900:500,color:big?"#60a5fa":"#e2e8f0",fontFamily:mono?"monospace":"inherit",letterSpacing:big?"0.04em":"normal"}}>
                    {String(value)}
                  </div>
                </div>
              ))}
            </div>
            <div style={{background:"rgba(245,158,11,0.06)",border:"1px solid rgba(245,158,11,0.22)",padding:"13px 17px",marginBottom:24}}>
              <p style={{fontSize:11,color:"rgba(245,158,11,0.85)",lineHeight:1.65,margin:0}}>
                <strong>Next step:</strong> Log in with User ID <strong style={{fontFamily:"monospace",fontSize:14,color:"#f59e0b"}}>{registered.userId}</strong> and your password. You will be guided to complete account setup in Premier Hub.
              </p>
            </div>
            <button onClick={() => navigate("/login")} style={{width:"100%",padding:"15px",background:"#fff",color:"#000",border:"none",fontWeight:800,fontSize:11,letterSpacing:"0.18em",textTransform:"uppercase",cursor:"pointer"}}>
              Proceed to Login →
            </button>
            <p style={{textAlign:"center",fontSize:11,color:"rgba(255,255,255,0.2)",marginTop:14}}>You will complete KYC and account setup after login.</p>
          </motion.div>
        </div>
      </div>
    );
  }

  /* ── MAIN MULTI-STEP FORM ── */
  return (
    <div className="sreg-shell">
      <style>{CSS}</style>
      <nav className="sreg-topbar" aria-label="Registration navigation">
        <div className="sreg-brand">
          <span className="sreg-brand-mark" aria-hidden="true">◉</span>
          <div>
            <div className="sreg-brand-name">SILVERSTONE</div>
            <div className="sreg-brand-sub">Client Onboarding · KYC Registration</div>
          </div>
        </div>
        <Link to="/login" className="sreg-login-link">Already registered? Login →</Link>
      </nav>

      <div className="sreg-progress" role="navigation" aria-label="Registration steps">
        {STEPS.map((s, i) => (
          <div key={s.num} style={{display:"flex",alignItems:"center",flexShrink:0}}>
            <div className={`sreg-step ${step === s.num ? "active" : step > s.num ? "done" : ""}`}>
              <div className="sreg-step-num">{step > s.num ? "✓" : s.num}</div>
              {s.label}
            </div>
            {i < STEPS.length - 1 && <div className="sreg-step-connector" aria-hidden="true" />}
          </div>
        ))}
      </div>

      <div className="sreg-content">
        <AnimatePresence mode="wait">

          {/* STEP 1 — Credentials */}
          {step === 1 && (
            <motion.div key="s1" className="sreg-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="sreg-card-head">
                <div className="sreg-card-eyebrow">◉ Step 1 of 6 — Account Credentials</div>
                <h2 className="sreg-card-title">Create Your Login</h2>
                <p className="sreg-card-desc">Your email and phone will be used for OTP verification and banking communications.</p>
              </div>
              <div className="sreg-card-body">
                <div className="sreg-grid cols-1" style={{gap:16}}>
                  <Field label="Full Name" required>
                    <input name="customerName" value={form.customerName} onChange={onChange} className="sreg-input" placeholder="As on your official documents" />
                  </Field>
                  <div className="sreg-grid">
                    <Field label="Email Address" required>
                      <input name="emailId" type="email" value={form.emailId} onChange={onChange} className="sreg-input" placeholder="you@example.com" />
                    </Field>
                    <Field label="Mobile Number" required hint="10-digit Indian mobile number">
                      <input name="phoneNo" value={form.phoneNo} onChange={onChange} className="sreg-input" placeholder="9876543210" maxLength={10} />
                    </Field>
                    <Field label="Password" required hint="min. 8 characters — store it securely">
                      <input name="password" type="password" value={form.password} onChange={onChange} className="sreg-input" placeholder="••••••••" />
                    </Field>
                    <Field label="Confirm Password" required>
                      <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={onChange} className="sreg-input" placeholder="••••••••" />
                    </Field>
                  </div>
                </div>
                {error && <div className="sreg-err">{error}</div>}
                <div className="sreg-actions">
                  <button className="sreg-btn-primary" onClick={next}>Continue →</button>
                  <button className="sreg-btn-ghost" onClick={() => navigate("/login")}>Back to Login</button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2 — Personal */}
          {step === 2 && (
            <motion.div key="s2" className="sreg-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="sreg-card-head">
                <div className="sreg-card-eyebrow">◉ Step 2 of 6 — Personal Details</div>
                <h2 className="sreg-card-title">Personal Information</h2>
                <p className="sreg-card-desc">Required for identity verification and KYC compliance as per RBI guidelines.</p>
              </div>
              <div className="sreg-card-body">
                <div className="sreg-info">You must be at least 18 years old. Enter your date of birth exactly as on your KYC document.</div>
                <div className="sreg-grid">
                  <Field label="Date of Birth" required>
                    <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={onChange} className="sreg-input" max={new Date().toISOString().split("T")[0]} />
                  </Field>
                  <Field label="Age" required hint="Auto-calculated from DOB">
                    <input name="age" type="number" value={form.age} onChange={onChange} className="sreg-input" placeholder="18" min={18} max={120} />
                  </Field>
                  <Field label="Gender" required>
                    <select name="gender" value={form.gender} onChange={onChange} className="sreg-select">
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other / Prefer not to say</option>
                    </select>
                  </Field>
                  <Field label="Marital Status" required>
                    <select name="maritalStatus" value={form.maritalStatus} onChange={onChange} className="sreg-select">
                      <option value="SINGLE">Single</option>
                      <option value="MARRIED">Married</option>
                      <option value="DIVORCED">Divorced</option>
                      <option value="WIDOWED">Widowed</option>
                    </select>
                  </Field>
                  {form.maritalStatus === "MARRIED" && (
                    <Field label="Spouse Name" optional>
                      <input name="spouseName" value={form.spouseName} onChange={onChange} className="sreg-input" placeholder="Full name" />
                    </Field>
                  )}
                  <Field label="Father's Name" optional>
                    <input name="fatherName" value={form.fatherName} onChange={onChange} className="sreg-input" placeholder="Full name" />
                  </Field>
                  <Field label="Mother's Name" optional>
                    <input name="motherName" value={form.motherName} onChange={onChange} className="sreg-input" placeholder="Full name" />
                  </Field>
                </div>
                {error && <div className="sreg-err">{error}</div>}
                <div className="sreg-actions">
                  <button className="sreg-btn-primary" onClick={next}>Continue →</button>
                  <button className="sreg-btn-ghost" onClick={back}>← Back</button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3 — Address */}
          {step === 3 && (
            <motion.div key="s3" className="sreg-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="sreg-card-head">
                <div className="sreg-card-eyebrow">◉ Step 3 of 6 — Permanent Address</div>
                <h2 className="sreg-card-title">Residential Address</h2>
                <p className="sreg-card-desc">Enter your permanent address exactly as on your KYC document.</p>
              </div>
              <div className="sreg-card-body">
                <div className="sreg-grid cols-1" style={{gap:16}}>
                  <Field label="Address Line 1" required hint="House/Flat no., Street, Locality">
                    <input name="addressLine1" value={form.addressLine1} onChange={onChange} className="sreg-input" placeholder="e.g. 42, MG Road, Koramangala" />
                  </Field>
                  <Field label="Address Line 2" optional hint="Landmark, Area, Sector">
                    <input name="addressLine2" value={form.addressLine2} onChange={onChange} className="sreg-input" placeholder="e.g. Near HDFC Bank" />
                  </Field>
                  <div className="sreg-grid cols-3">
                    <Field label="City" required>
                      <input name="city" value={form.city} onChange={onChange} className="sreg-input" placeholder="Bengaluru" />
                    </Field>
                    <Field label="State" required>
                      <input name="state" value={form.state} onChange={onChange} className="sreg-input" placeholder="Karnataka" />
                    </Field>
                    <Field label="PIN Code" required hint="6-digit postal code">
                      <input name="pinCode" value={form.pinCode} onChange={onChange} className="sreg-input" placeholder="560001" maxLength={6} />
                    </Field>
                  </div>
                  <Field label="Country" required>
                    <input name="country" value={form.country} onChange={onChange} className="sreg-input" placeholder="India" />
                  </Field>
                </div>
                {error && <div className="sreg-err">{error}</div>}
                <div className="sreg-actions">
                  <button className="sreg-btn-primary" onClick={next}>Continue →</button>
                  <button className="sreg-btn-ghost" onClick={back}>← Back</button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4 — KYC Documents */}
          {step === 4 && (
            <motion.div key="s4" className="sreg-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="sreg-card-head">
                <div className="sreg-card-eyebrow">◉ Step 4 of 6 — KYC Document Details</div>
                <h2 className="sreg-card-title">Identity Verification</h2>
                <p className="sreg-card-desc">Provide your government-issued document details. Physical upload is available at your nearest branch.</p>
              </div>
              <div className="sreg-card-body">
                <div style={{marginBottom:22}}>
                  <div style={{fontSize:9,fontWeight:700,letterSpacing:"0.2em",textTransform:"uppercase",color:"#888",marginBottom:12}}>Accepted KYC Documents</div>
                  {ACCEPTED_DOCS.map(d => (
                    <div key={d.label} className="sreg-doc-item accepted">
                      <div className="sreg-doc-check">✓</div>
                      <div>
                        <div className="sreg-doc-name">{d.label}</div>
                        <div className="sreg-doc-note">{d.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{fontSize:9,fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:"#888",borderTop:"1px solid #eee",paddingTop:16,marginBottom:14}}>Primary KYC Document</div>
                <div className="sreg-grid" style={{marginBottom:20}}>
                  <Field label="Document Type" required>
                    <select name="govtIdType" value={form.govtIdType} onChange={onChange} className="sreg-select">
                      {GOVT_ID_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Document Number" required hint="Exactly as printed on the document">
                    <input name="govtIdNumber" value={form.govtIdNumber} onChange={onChange} className="sreg-input" placeholder="e.g. XXXX-XXXX-1234" />
                  </Field>
                </div>
                {form.govtIdType === "AADHAR" && (
                  <div className="sreg-warn">
                    <strong>Aadhaar Note:</strong> Only accepted as proof of possession — Aadhaar letter from UIDAI, e-Aadhaar downloaded from uidai.gov.in, Aadhaar Secure QR Code, or Aadhaar Paperless Offline e-KYC. Screenshots or photocopies are not accepted.
                  </div>
                )}
                <div style={{fontSize:9,fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:"#888",borderTop:"1px solid #eee",paddingTop:16,marginBottom:14}}>
                  Secondary Document <span style={{fontWeight:400,color:"#bbb"}}>(optional)</span>
                </div>
                <div className="sreg-grid" style={{marginBottom:24}}>
                  <Field label="Document Type" optional>
                    <select name="secondaryIdType" value={form.secondaryIdType} onChange={onChange} className="sreg-select">
                      <option value="">— Select —</option>
                      {GOVT_ID_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Document Number" optional>
                    <input name="secondaryIdNumber" value={form.secondaryIdNumber} onChange={onChange} className="sreg-input" placeholder="Optional" />
                  </Field>
                </div>
                <div style={{fontSize:9,fontWeight:700,letterSpacing:"0.18em",textTransform:"uppercase",color:"#888",borderTop:"1px solid #eee",paddingTop:16,marginBottom:12}}>
                  Document Upload <span style={{fontWeight:400,color:"#bbb"}}>(coming soon)</span>
                </div>
                <div className="sreg-upload-zone">
                  <div className="sreg-upload-icon">📎</div>
                  <div className="sreg-upload-label">Upload KYC Documents</div>
                  <div className="sreg-upload-note">Accepted: PDF, JPG, PNG (max 5 MB per file)</div>
                  <div className="sreg-upload-badge">Feature coming soon — submit at your nearest branch</div>
                </div>
                {error && <div className="sreg-err">{error}</div>}
                <div className="sreg-actions">
                  <button className="sreg-btn-primary" onClick={next}>Continue →</button>
                  <button className="sreg-btn-ghost" onClick={back}>← Back</button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 5 — Financial */}
          {step === 5 && (
            <motion.div key="s5" className="sreg-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="sreg-card-head">
                <div className="sreg-card-eyebrow">◉ Step 5 of 6 — Financial Profile</div>
                <h2 className="sreg-card-title">Financial Background</h2>
                <p className="sreg-card-desc">Required for AML/KYC compliance and to configure suitable banking services. All fields optional but recommended.</p>
              </div>
              <div className="sreg-card-body">
                <div className="sreg-info">This helps us comply with PMLA requirements and configure appropriate products for you.</div>
                <div className="sreg-grid">
                  <Field label="Nationality" optional>
                    <input name="nationality" value={form.nationality} onChange={onChange} className="sreg-input" placeholder="Indian" />
                  </Field>
                  <Field label="Occupation / Profession" optional>
                    <input name="occupation" value={form.occupation} onChange={onChange} className="sreg-input" placeholder="e.g. Software Engineer" />
                  </Field>
                  <Field label="Annual Income (Approx.)" optional>
                    <select name="annualIncome" value={form.annualIncome} onChange={onChange} className="sreg-select">
                      <option value="">— Select Range —</option>
                      {INCOME_RANGES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </Field>
                  <Field label="Source of Funds" optional hint="Primary source of deposited money">
                    <select name="sourceOfFunds" value={form.sourceOfFunds} onChange={onChange} className="sreg-select">
                      <option value="">— Select —</option>
                      {SOURCE_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </Field>
                </div>
                {error && <div className="sreg-err">{error}</div>}
                <div className="sreg-actions">
                  <button className="sreg-btn-primary" onClick={next}>Review Details →</button>
                  <button className="sreg-btn-ghost" onClick={back}>← Back</button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 6 — Review */}
          {step === 6 && (
            <motion.div key="s6" className="sreg-card" variants={slideAnim} initial="hidden" animate="show" exit="exit">
              <div className="sreg-card-head">
                <div className="sreg-card-eyebrow">◉ Step 6 of 6 — Review & Submit</div>
                <h2 className="sreg-card-title">Confirm Your Details</h2>
                <p className="sreg-card-desc">Review all information before submitting. Go back to edit any section.</p>
              </div>
              <div className="sreg-card-body">
                {[
                  { head:"Account Credentials", rows:[["Full Name",form.customerName],["Email",form.emailId],["Mobile",form.phoneNo]] },
                  { head:"Personal Details", rows:[["Date of Birth",form.dateOfBirth],["Age",form.age],["Gender",form.gender],["Marital Status",form.maritalStatus],form.spouseName?["Spouse Name",form.spouseName]:null,form.fatherName?["Father's Name",form.fatherName]:null,form.motherName?["Mother's Name",form.motherName]:null].filter(Boolean) },
                  { head:"Address",            rows:[["Address Line 1",form.addressLine1],form.addressLine2?["Address Line 2",form.addressLine2]:null,["City",form.city],["State",form.state],["PIN Code",form.pinCode],["Country",form.country]].filter(Boolean) },
                  { head:"KYC Documents",      rows:[["Primary ID Type",form.govtIdType],["Primary ID No.",form.govtIdNumber],form.secondaryIdType?["Secondary ID Type",form.secondaryIdType]:null,form.secondaryIdNumber?["Secondary ID No.",form.secondaryIdNumber]:null].filter(Boolean) },
                  { head:"Financial Profile",  rows:[["Nationality",form.nationality],form.occupation?["Occupation",form.occupation]:null,form.annualIncome?["Annual Income",form.annualIncome]:null,form.sourceOfFunds?["Source of Funds",form.sourceOfFunds]:null].filter(Boolean) },
                ].map(section => (
                  <div key={section.head} className="sreg-review-section">
                    <div className="sreg-review-head">{section.head}</div>
                    {section.rows.map(([k,v]) => (
                      <div key={k} className="sreg-review-row">
                        <span className="sreg-review-key">{k}</span>
                        <span className="sreg-review-val">{v||"—"}</span>
                      </div>
                    ))}
                  </div>
                ))}
                <div className="sreg-warn" style={{marginTop:16}}>
                  By submitting, you confirm that all information is accurate. Providing false information may result in account termination as per applicable banking regulations.
                </div>
                {error && <div className="sreg-err">{error}</div>}
                <div className="sreg-actions">
                  <button className="sreg-btn-primary" onClick={submit} disabled={loading}>
                    {loading ? "Submitting…" : "Submit Registration →"}
                  </button>
                  <button className="sreg-btn-ghost" onClick={back} disabled={loading}>← Edit</button>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
