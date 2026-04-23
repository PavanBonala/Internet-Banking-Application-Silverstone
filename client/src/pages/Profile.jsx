// REBUILT — Profile · Silverstone Identity & Security Hub
import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { clearSession, getSession } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function api(path, method = "GET", body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) throw new Error(typeof data === "string" ? data : data?.message || "Request failed");
  return data;
}

function getInitials(name) {
  if (!name) return "U";
  const p = name.trim().split(/\s+/);
  return p.length === 1 ? p[0][0].toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

/* ── Icon helper ── */
function Icon({ d, size = 16, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const TABS = [
  { key: "overview",    label: "Overview",       d: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" },
  { key: "personal",    label: "Personal Info",  d: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
  { key: "address",     label: "Address",        d: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z" },
  { key: "financial",   label: "Financial",      d: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" },
  { key: "kyc",         label: "KYC & Identity", d: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
  { key: "security",    label: "Security",       d: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
  { key: "preferences", label: "Preferences",   d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z" },
];

/* Scoped CSS */
const PRF_CSS = `
[data-pub-theme="dark"] .prf2-shell{--prf2-bg:#07090f;--prf2-card:#111827;--prf2-card2:#0d1220;--prf2-border:rgba(255,255,255,0.07);--prf2-text:#e2e8f0;--prf2-sub:#64748b;--prf2-label:#94a3b8;--prf2-hover:rgba(255,255,255,0.03);--prf2-input-bg:#0d1220;--prf2-input-border:rgba(255,255,255,0.1);--prf2-green:#4ade80;--prf2-amber:#fbbf24;--prf2-red:#f87171;--prf2-blue:#60a5fa;}
[data-pub-theme="light"] .prf2-shell,.prf2-shell{--prf2-bg:#f5f7fa;--prf2-card:#fff;--prf2-card2:#fafbfc;--prf2-border:#e4e8ef;--prf2-text:#111827;--prf2-sub:#6b7280;--prf2-label:#4b5563;--prf2-hover:#f8f9fb;--prf2-input-bg:#fafbfc;--prf2-input-border:#d1d5db;--prf2-green:#16a34a;--prf2-amber:#d97706;--prf2-red:#dc2626;--prf2-blue:#2563eb;}
.prf2-shell{background:var(--prf2-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--prf2-text);font-size:14px;}
.prf2-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.prf2-hero::before{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.018) 1px,transparent 1px);background-size:32px 32px;pointer-events:none;}
.prf2-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:#fff;}
.prf2-hero>*{position:relative;z-index:1;}
.prf2-hero-top{display:flex;align-items:flex-start;gap:24px;margin-bottom:32px;flex-wrap:wrap;}
.prf2-avatar{width:80px;height:80px;display:flex;align-items:center;justify-content:center;font-family:"Plus Jakarta Sans",sans-serif;font-size:28px;font-weight:900;color:#000;background:#fff;flex-shrink:0;border:2px solid rgba(255,255,255,0.15);}
.prf2-hero-info{flex:1;min-width:200px;}
.prf2-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:8px;display:flex;align-items:center;gap:8px;}
.prf2-hero-eye::before{content:'';width:20px;height:1.5px;background:#fff;display:inline-block;}
.prf2-hero-name{font-family:"Plus Jakarta Sans",sans-serif;font-size:30px;font-weight:900;color:#fff;margin:0 0 4px;letter-spacing:-0.03em;}
.prf2-hero-meta{font-size:12px;color:rgba(255,255,255,0.4);margin:0 0 12px;}
.prf2-hero-badges{display:flex;gap:8px;flex-wrap:wrap;}
.prf2-badge{display:inline-flex;align-items:center;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:3px 10px;}
.prf2-badge--verified{border:1px solid rgba(74,222,128,0.4);color:#4ade80;}
.prf2-badge--pending{border:1px solid rgba(251,191,36,0.4);color:#fbbf24;}
.prf2-badge--role{border:1px solid rgba(255,255,255,0.15);color:rgba(255,255,255,0.5);}
.prf2-badge--id{border:1px solid rgba(255,255,255,0.1);color:rgba(255,255,255,0.35);font-family:monospace;letter-spacing:0;}
.prf2-hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px;padding-top:24px;border-top:1px solid rgba(255,255,255,0.07);}
.prf2-hero-btn{padding:10px 22px;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.prf2-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.prf2-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.prf2-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
.prf2-hero-stats{display:flex;gap:36px;flex-wrap:wrap;}
.prf2-hero-stat{display:flex;flex-direction:column;}
.prf2-hero-stat-val{font-size:22px;font-weight:300;color:#fff;margin-bottom:2px;}
.prf2-hero-stat-lbl{font-size:10px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
@media(max-width:768px){.prf2-hero{padding:28px 20px 24px;}.prf2-hero-name{font-size:22px;}.prf2-avatar{width:60px;height:60px;font-size:20px;}}
.prf2-body{display:grid;grid-template-columns:240px 1fr;gap:0;min-height:calc(100vh - 200px);}
@media(max-width:900px){.prf2-body{grid-template-columns:1fr;}}
.prf2-sidebar{background:var(--prf2-card);border-right:1px solid var(--prf2-border);padding:0;position:sticky;top:0;height:fit-content;}
.prf2-sidebar-nav{display:flex;flex-direction:column;}
.prf2-sidebar-btn{display:flex;align-items:center;gap:10px;padding:14px 20px;border:none;border-bottom:1px solid var(--prf2-border);background:transparent;color:var(--prf2-sub);cursor:pointer;text-align:left;font-size:12px;font-weight:600;font-family:inherit;transition:all 0.12s;width:100%;}
.prf2-sidebar-btn:hover{background:var(--prf2-hover);color:var(--prf2-text);}
.prf2-sidebar-btn.active{background:#000;color:#fff;border-color:#000;}
[data-pub-theme="dark"] .prf2-sidebar-btn.active{background:#fff;color:#000;}
.prf2-sidebar-btn-icon{flex-shrink:0;display:flex;}
.prf2-main{background:var(--prf2-bg);padding:40px 48px;flex:1;}
@media(max-width:768px){.prf2-main{padding:24px 18px;}}
.prf2-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--prf2-sub);margin-bottom:8px;}
.prf2-section-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--prf2-text);margin:0 0 4px;letter-spacing:-0.03em;}
.prf2-section-desc{font-size:12px;color:var(--prf2-sub);margin:0 0 24px;line-height:1.65;}
.prf2-section-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:24px;flex-wrap:wrap;}
.prf2-section-actions{display:flex;gap:10px;flex-shrink:0;}
.prf2-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px;margin-bottom:24px;}
@media(max-width:640px){.prf2-grid{grid-template-columns:1fr;}}
.prf2-field{display:flex;flex-direction:column;gap:5px;}
.prf2-lbl{font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--prf2-label);}
.prf2-input{padding:11px 13px;border:1.5px solid var(--prf2-input-border);background:var(--prf2-input-bg);color:var(--prf2-text);font-size:13px;font-family:inherit;outline:none;transition:border-color 0.15s;width:100%;box-sizing:border-box;border-radius:0;}
.prf2-input:focus{border-color:#000;}
[data-pub-theme="dark"] .prf2-input:focus{border-color:#fff;}
.prf2-input-val{font-size:13px;color:var(--prf2-text);padding:11px 0;border-bottom:1px solid var(--prf2-border);}
.prf2-input-val--empty{color:var(--prf2-label);font-style:italic;}
.prf2-hint{font-size:11px;color:var(--prf2-sub);margin-top:3px;}
.prf2-btn{padding:9px 20px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid;font-family:inherit;}
.prf2-btn--solid{background:#000;color:#fff;border-color:#000;}
.prf2-btn--solid:hover{background:#333;border-color:#333;}
.prf2-btn--ghost{background:transparent;color:var(--prf2-sub);border-color:var(--prf2-border);}
.prf2-btn--ghost:hover{background:var(--prf2-hover);color:var(--prf2-text);}
.prf2-btn--outline{background:transparent;color:var(--prf2-blue);border-color:var(--prf2-blue);}
.prf2-btn--outline:hover{background:var(--prf2-blue);color:#fff;}
[data-pub-theme="dark"] .prf2-btn--solid{background:#fff;color:#000;border-color:#fff;}
[data-pub-theme="dark"] .prf2-btn--solid:hover{background:rgba(255,255,255,0.88);}
.prf2-edit-btn{padding:8px 18px;background:#000;color:#fff;border:1.5px solid #000;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;font-family:inherit;flex-shrink:0;}
.prf2-edit-btn:hover{background:#333;border-color:#333;}
[data-pub-theme="dark"] .prf2-edit-btn{background:#fff;color:#000;border-color:#fff;}
[data-pub-theme="dark"] .prf2-edit-btn:hover{background:rgba(255,255,255,0.88);}
.prf2-stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-top:1px solid var(--prf2-border);border-bottom:1px solid var(--prf2-border);margin-bottom:28px;}
@media(max-width:700px){.prf2-stat-grid{grid-template-columns:1fr 1fr;}}
.prf2-stat-cell{padding:20px 18px;border-right:1px solid var(--prf2-border);}
.prf2-stat-cell:last-child{border-right:none;}
.prf2-stat-lbl{font-size:9px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--prf2-sub);margin-bottom:4px;}
.prf2-stat-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--prf2-text);}
.prf2-info-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-bottom:28px;}
.prf2-info-cell{background:var(--prf2-card);border:1.5px solid var(--prf2-border);padding:14px 16px;}
.prf2-info-cell-lbl{font-size:9px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--prf2-sub);margin-bottom:4px;}
.prf2-info-cell-val{font-size:13px;font-weight:600;color:var(--prf2-text);}
.prf2-alert{display:flex;align-items:flex-start;gap:14px;padding:14px 18px;border:1.5px solid;margin-bottom:14px;font-size:13px;}
.prf2-alert--warn{border-color:rgba(251,191,36,0.3);background:rgba(251,191,36,0.04);color:var(--prf2-amber);}
.prf2-alert--info{border-color:var(--prf2-border);background:var(--prf2-card);color:var(--prf2-sub);}
.prf2-alert-icon{flex-shrink:0;margin-top:1px;}
.prf2-alert strong{display:block;margin-bottom:3px;color:var(--prf2-text);}
.prf2-alert p{margin:0;line-height:1.5;opacity:0.85;}
.prf2-sec-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:28px;}
@media(max-width:640px){.prf2-sec-grid{grid-template-columns:1fr;}}
.prf2-sec-card{display:flex;align-items:flex-start;gap:12px;background:var(--prf2-card);border:1.5px solid var(--prf2-border);padding:14px 16px;}
.prf2-sec-card-icon{display:flex;align-items:center;justify-content:center;width:36px;height:36px;background:var(--prf2-card2);border:1px solid var(--prf2-border);flex-shrink:0;color:var(--prf2-text);}
.prf2-sec-card-title{font-size:13px;font-weight:600;color:var(--prf2-text);margin:0 0 2px;}
.prf2-sec-card-desc{font-size:11px;color:var(--prf2-sub);margin:0;}
.prf2-sec-status{margin-left:auto;font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:2px 8px;border:1px solid rgba(74,222,128,0.3);color:var(--prf2-green);flex-shrink:0;}
.prf2-subsection{margin-bottom:24px;padding-bottom:24px;border-bottom:1px solid var(--prf2-border);}
.prf2-subsection:last-child{border-bottom:none;}
.prf2-subsection-title{font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--prf2-label);margin:0 0 14px;}
.prf2-sec-action-row{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:14px;background:var(--prf2-card);border:1.5px solid var(--prf2-border);}
.prf2-sec-action-lbl{font-size:13px;font-weight:600;color:var(--prf2-text);margin-bottom:2px;}
.prf2-sec-action-desc{font-size:11px;color:var(--prf2-sub);}
.prf2-prefs-list{display:flex;flex-direction:column;gap:0;border-top:1px solid var(--prf2-border);margin-bottom:20px;}
.prf2-pref-row{display:flex;align-items:center;gap:16px;padding:16px 0;border-bottom:1px solid var(--prf2-border);}
.prf2-pref-text{flex:1;}
.prf2-pref-label{display:block;font-size:13px;font-weight:600;color:var(--prf2-text);margin-bottom:2px;}
.prf2-pref-desc{font-size:11px;color:var(--prf2-sub);}
.prf2-toggle{width:44px;height:24px;border:1.5px solid var(--prf2-border);background:var(--prf2-card2);cursor:pointer;position:relative;flex-shrink:0;transition:all 0.2s;}
.prf2-toggle.on{background:#000;border-color:#000;}
[data-pub-theme="dark"] .prf2-toggle.on{background:#fff;border-color:#fff;}
.prf2-toggle-knob{position:absolute;top:2px;left:2px;width:16px;height:16px;background:var(--prf2-sub);transition:transform 0.2s,background 0.2s;}
.prf2-toggle.on .prf2-toggle-knob{transform:translateX(20px);background:#fff;}
[data-pub-theme="dark"] .prf2-toggle.on .prf2-toggle-knob{background:#000;}
.prf2-prefs-note{font-size:11px;color:var(--prf2-sub);border-top:1px solid var(--prf2-border);padding-top:14px;line-height:1.6;}
.prf2-kyc-notice{background:var(--prf2-card);border:1.5px solid var(--prf2-border);padding:20px;margin-top:16px;}
.prf2-kyc-notice p{font-size:12px;color:var(--prf2-sub);line-height:1.7;margin:0 0 14px;}
.prf2-toast{position:fixed;bottom:28px;right:28px;padding:14px 22px;font-size:13px;font-weight:600;background:#000;color:#fff;z-index:1000;max-width:400px;animation:prfToast 0.25s ease;}
.prf2-toast--error{background:var(--prf2-red);color:#fff;}
[data-pub-theme="dark"] .prf2-toast{background:#fff;color:#000;}
@keyframes prfToast{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
.prf2-loading{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px 24px;gap:16px;color:var(--prf2-sub);}
.prf2-loading-ring{width:32px;height:32px;border:2px solid var(--prf2-border);border-top-color:var(--prf2-text);border-radius:50%;animation:spin 0.8s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
`;

/* ── Field component ── */
function Field({ label, value, name, onChange, type = "text", readOnly = false, hint, options }) {
  const val = value || "";
  if (options) {
    return (
      <div className="prf2-field">
        <label className="prf2-lbl">{label}</label>
        {readOnly ? (
          <div className={`prf2-input-val${!val ? " prf2-input-val--empty" : ""}`}>{val || "\u2014"}</div>
        ) : (
          <select className="prf2-input" value={val} name={name} onChange={onChange}>
            <option value="">— Select —</option>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
        {hint && <span className="prf2-hint">{hint}</span>}
      </div>
    );
  }
  return (
    <div className="prf2-field">
      <label className="prf2-lbl">{label}</label>
      {readOnly ? (
        <div className={`prf2-input-val${!val ? " prf2-input-val--empty" : ""}`}>{val || "\u2014"}</div>
      ) : (
        <input className="prf2-input" type={type} name={name} value={val} onChange={onChange}
          placeholder={`Enter ${label.toLowerCase()}`} />
      )}
      {hint && <span className="prf2-hint">{hint}</span>}
    </div>
  );
}

/* ── Toggle ── */
function PrefToggle({ label, description, checked, onChange }) {
  return (
    <div className="prf2-pref-row">
      <div className="prf2-pref-text">
        <span className="prf2-pref-label">{label}</span>
        <span className="prf2-pref-desc">{description}</span>
      </div>
      <button type="button" className={`prf2-toggle${checked ? " on" : ""}`}
        onClick={onChange} role="switch" aria-checked={checked}>
        <span className="prf2-toggle-knob" />
      </button>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN
══════════════════════════════════════════════════════════════ */
export default function Profile() {
  const session = getSession();
  const navigate = useNavigate();

  if (!session?.userId) return <Navigate to="/login" replace />;
  const userId = Number(session.userId);

  const logout = () => { clearSession(); navigate("/login"); };

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [activeTab, setActiveTab] = useState("overview");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem("silverstone_prefs");
      return saved ? JSON.parse(saved) : {
        emailNotifications: true, smsNotifications: true, marketingEmails: false,
        transactionAlerts: true, securityAlerts: true, monthlyStatements: true,
      };
    } catch { return { emailNotifications: true, smsNotifications: true, marketingEmails: false, transactionAlerts: true, securityAlerts: true, monthlyStatements: true }; }
  });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadProfile = useCallback(async () => {
    try {
      const data = await api(`/api/customers/by-user/${userId}`);
      setProfile(data);
      setForm(data);
    } catch (e) { showToast(e.message, "error"); }
  }, [userId]);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSave = async () => {
    if (!profile?.customerId) return;
    setSaving(true);
    try {
      const updated = await api(`/api/customers/${profile.customerId}`, "PUT", form);
      setProfile(updated);
      setForm(updated);
      setEditing(false);
      showToast("Profile updated successfully.");
    } catch (e) { showToast(e.message, "error"); } finally { setSaving(false); }
  };

  const cancelEdit = () => { setForm(profile); setEditing(false); };

  const displayName = profile?.customerName || "\u2014";
  const initials = getInitials(displayName);
  const kycVerified = profile?.kycVerified;

  /* ── Save/Cancel buttons ── */
  const editActions = !editing
    ? <button className="prf2-edit-btn" onClick={() => setEditing(true)}>Edit</button>
    : (
      <div className="prf2-section-actions">
        <button className="prf2-btn prf2-btn--ghost" onClick={cancelEdit} disabled={saving}>Cancel</button>
        <button className="prf2-btn prf2-btn--solid" onClick={handleSave} disabled={saving}>
          {saving ? "Saving\u2026" : "Save Changes"}
        </button>
      </div>
    );

  const renderSection = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div>
            <p className="prf2-section-eye">Identity</p>
            <h2 className="prf2-section-title">Your Profile Overview</h2>
            <p className="prf2-section-desc">A summary of your identity, KYC status, and account configuration.</p>

            <div className="prf2-info-grid">
              {[
                { lbl: "Full Name",     val: displayName },
                { lbl: "Date of Birth", val: profile?.dateOfBirth || "\u2014" },
                { lbl: "Gender",        val: profile?.gender || "\u2014" },
                { lbl: "Nationality",   val: profile?.nationality || "\u2014" },
                { lbl: "Occupation",    val: profile?.occupation || "\u2014" },
                { lbl: "Member Since",  val: "January 2024" },
                { lbl: "KYC Status",    val: kycVerified ? "Verified" : "Pending" },
                { lbl: "Account Tier",  val: "Silverstone Premier" },
              ].map((s) => (
                <div key={s.lbl} className="prf2-info-cell">
                  <div className="prf2-info-cell-lbl">{s.lbl}</div>
                  <div className="prf2-info-cell-val">{s.val}</div>
                </div>
              ))}
            </div>

            {!kycVerified && (
              <div className="prf2-alert prf2-alert--warn">
                <div className="prf2-alert-icon"><Icon d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" size={18} /></div>
                <div>
                  <strong>KYC Verification Pending</strong>
                  <p>Visit your nearest Silverstone branch or contact support to complete verification. Some features may be restricted.</p>
                </div>
              </div>
            )}
            <div className="prf2-alert prf2-alert--info">
              <div className="prf2-alert-icon"><Icon d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" size={18} /></div>
              <div>
                <strong>Security Notice</strong>
                <p>Your account is protected with OTP-based two-factor authentication. All login events are monitored for anomalous activity.</p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
              <button className="prf2-btn prf2-btn--solid" onClick={() => { setActiveTab("personal"); setEditing(true); }}>Edit Profile</button>
              <button className="prf2-btn prf2-btn--ghost" onClick={() => setActiveTab("security")}>Security Centre</button>
            </div>
          </div>
        );

      case "personal":
        return (
          <div>
            <div className="prf2-section-head">
              <div>
                <p className="prf2-section-eye">Identity</p>
                <h2 className="prf2-section-title">Personal Information</h2>
                <p className="prf2-section-desc">Core identity details. Contact changes require OTP verification.</p>
              </div>
              {editActions}
            </div>
            <div className="prf2-grid">
              <Field label="Full Name"     name="customerName"  value={form.customerName}  onChange={handleChange} readOnly={!editing} />
              <Field label="Email Address" name="emailId"       value={form.emailId}        onChange={handleChange} readOnly={!editing} type="email" />
              <Field label="Phone Number"  name="phoneNo"       value={form.phoneNo}        onChange={handleChange} readOnly={!editing} type="tel" />
              <Field label="Age"           name="age"           value={String(form.age || "")} onChange={handleChange} readOnly={!editing} type="number" />
              <Field label="Date of Birth" name="dateOfBirth"   value={form.dateOfBirth}    onChange={handleChange} readOnly={!editing} type="date" />
              <Field label="Gender"        name="gender"        value={form.gender}         onChange={handleChange} readOnly={!editing}
                options={[{ value: "MALE", label: "Male" }, { value: "FEMALE", label: "Female" }, { value: "OTHER", label: "Other" }]} />
              <Field label="Marital Status" name="maritalStatus" value={form.maritalStatus} onChange={handleChange} readOnly={!editing}
                options={[{ value: "SINGLE", label: "Single" }, { value: "MARRIED", label: "Married" }, { value: "DIVORCED", label: "Divorced" }, { value: "WIDOWED", label: "Widowed" }]} />
              <Field label="Spouse Name"   name="spouseName"   value={form.spouseName}     onChange={handleChange} readOnly={!editing} />
              <Field label="Father's Name" name="fatherName"   value={form.fatherName}     onChange={handleChange} readOnly={!editing} />
              <Field label="Mother's Name" name="motherName"   value={form.motherName}     onChange={handleChange} readOnly={!editing} />
            </div>
          </div>
        );

      case "address":
        return (
          <div>
            <div className="prf2-section-head">
              <div>
                <p className="prf2-section-eye">Location</p>
                <h2 className="prf2-section-title">Permanent Address</h2>
                <p className="prf2-section-desc">Your registered address as per KYC records.</p>
              </div>
              {editActions}
            </div>
            <div className="prf2-grid">
              <Field label="Address Line 1" name="addressLine1" value={form.addressLine1} onChange={handleChange} readOnly={!editing} />
              <Field label="Address Line 2" name="addressLine2" value={form.addressLine2} onChange={handleChange} readOnly={!editing} />
              <Field label="City"           name="city"        value={form.city}         onChange={handleChange} readOnly={!editing} />
              <Field label="State"          name="state"       value={form.state}        onChange={handleChange} readOnly={!editing} />
              <Field label="PIN / Postal"   name="pinCode"     value={form.pinCode}      onChange={handleChange} readOnly={!editing} />
              <Field label="Country"        name="country"     value={form.country}      onChange={handleChange} readOnly={!editing} />
            </div>
          </div>
        );

      case "financial":
        return (
          <div>
            <div className="prf2-section-head">
              <div>
                <p className="prf2-section-eye">Financial Profile</p>
                <h2 className="prf2-section-title">Financial Information</h2>
                <p className="prf2-section-desc">Used for credit assessment and regulatory compliance.</p>
              </div>
              {editActions}
            </div>
            <div className="prf2-grid">
              <Field label="Occupation"      name="occupation"    value={form.occupation}    onChange={handleChange} readOnly={!editing} />
              <Field label="Annual Income"   name="annualIncome"  value={form.annualIncome}  onChange={handleChange} readOnly={!editing} />
              <Field label="Source of Funds" name="sourceOfFunds" value={form.sourceOfFunds} onChange={handleChange} readOnly={!editing} />
              <Field label="Nationality"     name="nationality"   value={form.nationality}   onChange={handleChange} readOnly={!editing} />
            </div>
          </div>
        );

      case "kyc":
        return (
          <div>
            <div className="prf2-section-head">
              <div>
                <p className="prf2-section-eye">Compliance</p>
                <h2 className="prf2-section-title">KYC &amp; Identity</h2>
                <p className="prf2-section-desc">Read-only. Update via branch or support.</p>
              </div>
              <span className={`prf2-badge${kycVerified ? " prf2-badge--verified" : " prf2-badge--pending"}`}>
                {kycVerified ? "KYC Verified" : "KYC Pending"}
              </span>
            </div>
            <div className="prf2-grid">
              <Field label="Primary ID Type"      value={profile?.govtIdType || "\u2014"} readOnly />
              <Field label="Primary ID Number"    value={profile?.govtIdNumber ? `\u2022\u2022\u2022\u2022\u2022\u2022${String(profile.govtIdNumber).slice(-4)}` : "\u2014"} readOnly hint="Masked for security" />
              <Field label="Secondary ID Type"    value={profile?.secondaryIdType || "\u2014"} readOnly />
              <Field label="Secondary ID Number"  value={profile?.secondaryIdNumber ? `\u2022\u2022\u2022\u2022\u2022\u2022${String(profile.secondaryIdNumber).slice(-4)}` : "\u2014"} readOnly hint="Masked for security" />
            </div>
            <div className="prf2-kyc-notice">
              <p>
                <strong style={{ color: "var(--prf2-text)" }}>Why is KYC important?</strong> Per RBI guidelines, KYC verification is mandatory for all banking customers.
                Verified accounts enjoy full access including higher transaction limits, FDs, and investment products.
              </p>
              <button className="prf2-btn prf2-btn--solid" onClick={() => showToast("Please visit your nearest branch or call 1-800-422-7338 to update KYC documents.")}>
                Request KYC Update
              </button>
            </div>
          </div>
        );

      case "security":
        return (
          <div>
            <p className="prf2-section-eye">Security Centre</p>
            <h2 className="prf2-section-title">Security &amp; Access</h2>
            <p className="prf2-section-desc">Manage authentication settings and monitor account access.</p>

            <div className="prf2-sec-grid">
              {[
                { d: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",                         title: "OTP Two-Factor Auth",   desc: "Required on every login via email & SMS.",       active: true },
                { d: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z", title: "Fraud Monitoring",      desc: "Real-time anomaly detection on all transactions.", active: true },
                { d: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9", title: "Login Alerts",          desc: "Email notifications on new device sign-ins.",      active: prefs.securityAlerts },
                { d: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z", title: "Encrypted Sessions",   desc: "All connections encrypted via TLS 1.3.",           active: true },
              ].map((s) => (
                <div key={s.title} className="prf2-sec-card">
                  <div className="prf2-sec-card-icon"><Icon d={s.d} size={18} /></div>
                  <div>
                    <p className="prf2-sec-card-title">{s.title}</p>
                    <p className="prf2-sec-card-desc">{s.desc}</p>
                  </div>
                  <span className="prf2-sec-status" style={{ borderColor: s.active ? undefined : "rgba(239,68,68,0.3)", color: s.active ? undefined : "#ef4444" }}>
                    {s.active ? "Active" : "Off"}
                  </span>
                </div>
              ))}
            </div>

            <div className="prf2-subsection">
              <div className="prf2-subsection-title">Account Identifiers</div>
              <div className="prf2-grid">
                <Field label="User ID"      value={String(profile?.userId || "\u2014")} readOnly hint="Used to log in. Cannot be changed." />
                <Field label="Customer ID"  value={String(profile?.customerId || "\u2014")} readOnly hint="Internal banking reference." />
                <Field label="Account Role" value={profile?.role || "USER"} readOnly />
              </div>
            </div>

            <div className="prf2-subsection">
              <div className="prf2-subsection-title">Password Management</div>
              <div className="prf2-sec-action-row">
                <div>
                  <div className="prf2-sec-action-lbl">Change Password</div>
                  <div className="prf2-sec-action-desc">Reset via the secure OTP-verified flow.</div>
                </div>
                <button className="prf2-btn prf2-btn--solid" onClick={() => navigate("/forgot-password")}>
                  Change Password &rarr;
                </button>
              </div>
            </div>
          </div>
        );

      case "preferences":
        return (
          <div>
            <p className="prf2-section-eye">Notifications</p>
            <h2 className="prf2-section-title">Communication Preferences</h2>
            <p className="prf2-section-desc">Control how Silverstone communicates with you. Changes are saved instantly.</p>
            <div className="prf2-prefs-list">
              {[
                { key: "emailNotifications", label: "Email Notifications",   desc: "Account updates and important alerts via email." },
                { key: "smsNotifications",   label: "SMS Notifications",     desc: "Transaction confirmations and OTPs via SMS." },
                { key: "transactionAlerts",  label: "Transaction Alerts",    desc: "Instant notification for every debit and credit above \u20b9100." },
                { key: "securityAlerts",     label: "Security Alerts",       desc: "Alerts for password changes, new logins, and suspicious activity." },
                { key: "monthlyStatements",  label: "Monthly Statements",    desc: "Monthly account statements to your registered email." },
                { key: "marketingEmails",    label: "Promotional Offers",    desc: "Personalised offers, cashback deals, and product updates. (Optional)" },
              ].map((p) => (
                <PrefToggle key={p.key} label={p.label} description={p.desc}
                  checked={prefs[p.key]}
                  onChange={() => {
                    const updated = { ...prefs, [p.key]: !prefs[p.key] };
                    setPrefs(updated);
                    localStorage.setItem("silverstone_prefs", JSON.stringify(updated));
                    showToast(`${p.label} ${prefs[p.key] ? "disabled" : "enabled"}.`);
                  }} />
              ))}
            </div>
            <p className="prf2-prefs-note">
              Mandatory regulatory communications (KYC notices, statement delivery) cannot be disabled.
              Silverstone complies with RBI, GDPR, and DPDP Act 2023 guidelines.
            </p>
          </div>
        );

      default: return null;
    }
  };

  return (
    <div className="prf2-shell">
      <style>{PRF_CSS}</style>
      <Navbar activeTab="profile" onLogout={logout} userName={profile?.customerName} />

      {/* ── Hero ── */}
      <section className="prf2-hero">
        <div className="prf2-hero-top">
          <div className="prf2-avatar">{initials}</div>
          <div className="prf2-hero-info">
            <p className="prf2-hero-eye">Identity &amp; Security Hub</p>
            <h1 className="prf2-hero-name">{displayName}</h1>
            <p className="prf2-hero-meta">{profile?.emailId} &middot; {profile?.phoneNo}</p>
            <div className="prf2-hero-badges">
              <span className={kycVerified ? "prf2-badge prf2-badge--verified" : "prf2-badge prf2-badge--pending"}>
                {kycVerified ? "KYC Verified" : "KYC Pending"}
              </span>
              <span className="prf2-badge prf2-badge--role">{profile?.role || "USER"}</span>
              <span className="prf2-badge prf2-badge--id">ID: {profile?.userId}</span>
            </div>
          </div>
        </div>
        <div className="prf2-hero-stats">
          {[
            { val: "Silverstone Premier", lbl: "Account Tier" },
            { val: profile?.customerId ? `#${profile.customerId}` : "\u2014", lbl: "Customer ID" },
            { val: kycVerified ? "Verified" : "Pending", lbl: "KYC Status" },
            { val: profile?.nationality || "\u2014", lbl: "Nationality" },
          ].map((s) => (
            <div key={s.lbl} className="prf2-hero-stat">
              <div className="prf2-hero-stat-val">{s.val}</div>
              <div className="prf2-hero-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="prf2-hero-actions">
          <button className="prf2-hero-btn prf2-hero-btn--solid" onClick={() => { setActiveTab("personal"); setEditing(true); }}>
            Edit Profile
          </button>
          <button className="prf2-hero-btn" onClick={() => setActiveTab("security")}>Security Centre</button>
          <button className="prf2-hero-btn" onClick={() => setActiveTab("kyc")}>KYC Documents</button>
        </div>
      </section>

      {/* ── Body: Sidebar + Main ── */}
      <div className="prf2-body">
        <aside className="prf2-sidebar">
          <nav className="prf2-sidebar-nav">
            {TABS.map((t) => (
              <button key={t.key}
                className={`prf2-sidebar-btn${activeTab === t.key ? " active" : ""}`}
                onClick={() => { setActiveTab(t.key); setEditing(false); setForm(profile || {}); }}>
                <span className="prf2-sidebar-btn-icon"><Icon d={t.d} size={15} /></span>
                {t.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="prf2-main">
          {profile ? renderSection() : (
            <div className="prf2-loading">
              <div className="prf2-loading-ring" />
              <p>Loading profile\u2026</p>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div className={`prf2-toast${toast.type === "error" ? " prf2-toast--error" : ""}`}>
          {toast.msg}
        </div>
      )}

      <Footer />
    </div>
  );
}
