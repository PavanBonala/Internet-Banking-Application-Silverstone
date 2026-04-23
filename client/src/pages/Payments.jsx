// REBUILT — Bills & Payments page
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { clearSession } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function request(path, method = "GET", body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof data === "string" ? data : data?.message || "Request failed";
    throw new Error(message);
  }

  return data;
}

/* ─────────────────────────────────────────────────
   BILLER VISUAL CONFIG — brand colors & SVG logos
   ───────────────────────────────────────────────── */
const BILLER_VISUALS = {
  /* ─── Telecom ─── */
  AIRTEL: {
    bg: "linear-gradient(135deg,#e8001a,#c4001a)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.12)"/>
        <path d="M15 38 Q20 20 30 16 Q40 12 46 24 Q50 32 44 38" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <path d="M20 38 Q24 26 30 22 Q37 18 41 28 Q44 34 39 38" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none"/>
        <path d="M25 38 Q28 30 30 28 Q33 26 36 30 Q38 34 34 38" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
        <circle cx="30" cy="40" r="3" fill="#fff"/>
      </svg>
    ),
  },
  JIO: {
    bg: "linear-gradient(135deg,#003fba,#0052e0)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.12)"/>
        <text x="10" y="40" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="26" fill="#fff">jio</text>
      </svg>
    ),
  },
  VI: {
    bg: "linear-gradient(135deg,#e31837,#6b0f73)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.12)"/>
        <text x="12" y="42" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="28" fill="#fff">Vi</text>
      </svg>
    ),
  },
  BSNL: {
    bg: "linear-gradient(135deg,#1565c0,#0d47a1)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.12)"/>
        <text x="5" y="40" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="18" fill="#fff">BSNL</text>
      </svg>
    ),
  },
  /* ─── DTH ─── */
  TATA_PLAY: {
    bg: "linear-gradient(135deg,#0a1f44,#1a3a6e)",
    fg: "#fff",
    accent: "rgba(100,160,255,0.2)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.1)"/>
        <rect x="12" y="18" width="36" height="22" rx="3" stroke="#fff" strokeWidth="2.5" fill="none"/>
        <line x1="30" y1="40" x2="30" y2="48" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="22" y1="48" x2="38" y2="48" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
        <rect x="18" y="22" width="24" height="14" rx="1.5" fill="rgba(255,255,255,0.18)"/>
        <text x="20" y="32" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="9" fill="#fff">TATA</text>
      </svg>
    ),
  },
  DISH_TV: {
    bg: "linear-gradient(135deg,#b71c1c,#7f0000)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.1)"/>
        <ellipse cx="30" cy="28" rx="16" ry="12" stroke="#fff" strokeWidth="2.5" fill="none"/>
        <ellipse cx="30" cy="28" rx="10" ry="7" stroke="#fff" strokeWidth="1.5" fill="none"/>
        <line x1="35" y1="36" x2="42" y2="46" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="42" cy="46" r="3.5" fill="#fff"/>
      </svg>
    ),
  },
  SUN_DIRECT: {
    bg: "linear-gradient(135deg,#f57c00,#e65100)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.1)"/>
        <circle cx="30" cy="28" r="10" stroke="#fff" strokeWidth="2.5" fill="none"/>
        {[0,45,90,135,180,225,270,315].map((deg,i)=>{
          const rad=deg*Math.PI/180;
          const x1=30+14*Math.cos(rad);
          const y1=28+14*Math.sin(rad);
          const x2=30+18*Math.cos(rad);
          const y2=28+18*Math.sin(rad);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth="2" strokeLinecap="round"/>;
        })}
      </svg>
    ),
  },
  /* ─── Utilities ─── */
  BESCOM: {
    bg: "linear-gradient(135deg,#2e7d32,#1b5e20)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.1)"/>
        <path d="M30 10 L35 26 H42 L28 50 L33 32 H26 Z" fill="#fff" fillOpacity="0.9"/>
      </svg>
    ),
  },
  MSEDCL: {
    bg: "linear-gradient(135deg,#1565c0,#0d47a1)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.1)"/>
        <path d="M30 10 L35 26 H42 L28 50 L33 32 H26 Z" fill="#fff" fillOpacity="0.9"/>
      </svg>
    ),
  },
  TNEB: {
    bg: "linear-gradient(135deg,#37474f,#263238)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.1)"/>
        <path d="M30 10 L35 26 H42 L28 50 L33 32 H26 Z" fill="#fff" fillOpacity="0.9"/>
      </svg>
    ),
  },
  /* ─── OTT ─── */
  NETFLIX: {
    bg: "linear-gradient(135deg,#141414,#1a1a1a)",
    fg: "#e50914",
    accent: "rgba(229,9,20,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(229,9,20,0.1)"/>
        <text x="10" y="43" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="18" fill="#e50914">N</text>
        <path d="M14 12 L14 48 L22 48 L22 30 L32 48 L42 48 L42 12 L34 12 L34 30 L24 12 Z" fill="#e50914" fillOpacity="0.9"/>
      </svg>
    ),
  },
  AMAZON_PRIME: {
    bg: "linear-gradient(135deg,#00a8e0,#0071a4)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.1)"/>
        <text x="8" y="37" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="13" fill="#fff">prime</text>
        <path d="M10 44 Q30 52 50 44" stroke="#ff9900" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      </svg>
    ),
  },
  HOTSTAR: {
    bg: "linear-gradient(135deg,#1e3a6e,#0d2244)",
    fg: "#fff",
    accent: "rgba(255,200,0,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.08)"/>
        <polygon points="30,12 34,24 47,24 37,32 41,45 30,37 19,45 23,32 13,24 26,24" fill="#ffc200" opacity="0.9"/>
      </svg>
    ),
  },
  /* ─── Default / Other ─── */
  DEFAULT: {
    bg: "linear-gradient(135deg,#334155,#1e293b)",
    fg: "#fff",
    accent: "rgba(255,255,255,0.15)",
    icon: (
      <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:36,height:36}}>
        <circle cx="30" cy="30" r="30" fill="rgba(255,255,255,0.1)"/>
        <rect x="14" y="18" width="32" height="22" rx="3" stroke="#fff" strokeWidth="2.5" fill="none"/>
        <line x1="14" y1="26" x2="46" y2="26" stroke="#fff" strokeWidth="2"/>
        <rect x="18" y="30" width="8" height="5" rx="1" fill="#fff" fillOpacity="0.7"/>
      </svg>
    ),
  },
};

function getBillerVisual(billerCode = "", billerName = "") {
  const key = billerCode.toUpperCase().replace(/[-\s]/g, "_");
  const nameKey = billerName.toUpperCase().replace(/[-\s]/g, "_");
  // Check exact code first, then partial name match
  if (BILLER_VISUALS[key]) return BILLER_VISUALS[key];
  for (const [k, v] of Object.entries(BILLER_VISUALS)) {
    if (k !== "DEFAULT" && (nameKey.includes(k) || key.includes(k))) return v;
  }
  return BILLER_VISUALS.DEFAULT;
}

const CATEGORY_LABELS = {
  TELECOM: "Telecom",
  UTILITIES: "Utilities",
  SUBSCRIPTION: "Subscription",
  DTH: "DTH",
  FASTAG: "FASTag",
  TAX: "Tax",
  LOAN_EMI: "Loan EMI",
  INSURANCE: "Insurance",
  EDUCATION: "Education",
  TRAVEL: "Travel",
  OTHER: "Other",
};

const CATEGORY_COLORS = {
  TELECOM:      { bg: "rgba(227,24,55,0.10)",  color: "#c81e3a",  dark_bg: "rgba(227,24,55,0.18)",  dark_color: "#f87171" },
  UTILITIES:    { bg: "rgba(16,185,129,0.10)", color: "#047857",  dark_bg: "rgba(16,185,129,0.18)", dark_color: "#34d399" },
  SUBSCRIPTION: { bg: "rgba(139,92,246,0.10)", color: "#6d28d9",  dark_bg: "rgba(139,92,246,0.18)", dark_color: "#a78bfa" },
  DTH:          { bg: "rgba(59,130,246,0.10)", color: "#1d4ed8",  dark_bg: "rgba(59,130,246,0.18)", dark_color: "#60a5fa" },
  FASTAG:       { bg: "rgba(251,191,36,0.10)", color: "#92400e",  dark_bg: "rgba(251,191,36,0.18)", dark_color: "#fbbf24" },
  TAX:          { bg: "rgba(107,114,128,0.10)",color: "#374151",  dark_bg: "rgba(107,114,128,0.18)",dark_color: "#9ca3af" },
  LOAN_EMI:     { bg: "rgba(245,158,11,0.10)", color: "#b45309",  dark_bg: "rgba(245,158,11,0.18)", dark_color: "#fcd34d" },
  INSURANCE:    { bg: "rgba(14,165,233,0.10)", color: "#0369a1",  dark_bg: "rgba(14,165,233,0.18)", dark_color: "#38bdf8" },
  EDUCATION:    { bg: "rgba(16,185,129,0.10)", color: "#065f46",  dark_bg: "rgba(16,185,129,0.18)", dark_color: "#6ee7b7" },
  TRAVEL:       { bg: "rgba(99,102,241,0.10)", color: "#4338ca",  dark_bg: "rgba(99,102,241,0.18)", dark_color: "#818cf8" },
  OTHER:        { bg: "rgba(107,114,128,0.10)",color: "#374151",  dark_bg: "rgba(107,114,128,0.18)",dark_color: "#9ca3af" },
};

/* ─────────────────────────────────────────────────
   SCOPED CSS
   ───────────────────────────────────────────────── */
const BP_CSS = `
[data-pub-theme="dark"] .bp-shell{--bp-bg:#07090f;--bp-card:#111827;--bp-card2:#0d1220;--bp-border:rgba(255,255,255,0.07);--bp-text:#e2e8f0;--bp-sub:#64748b;--bp-label:#94a3b8;--bp-accent:#60a5fa;--bp-green:#4ade80;--bp-red:#f87171;--bp-blue:#60a5fa;--bp-amber:#fbbf24;--bp-hover:rgba(255,255,255,0.03);--bp-stripe:rgba(255,255,255,0.015);}
[data-pub-theme="light"] .bp-shell,.bp-shell{--bp-bg:#f4f6fa;--bp-card:#fff;--bp-card2:#fafbfc;--bp-border:#e4e8ef;--bp-text:#111827;--bp-sub:#6b7280;--bp-label:#4b5563;--bp-accent:#1d4ed8;--bp-green:#16a34a;--bp-red:#dc2626;--bp-blue:#2563eb;--bp-amber:#b45309;--bp-hover:#f8f9fb;--bp-stripe:#f9fafb;}
.bp-shell{background:var(--bp-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--bp-text);font-size:14px;}
.bp-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.bp-hero::before{content:'';position:absolute;inset:0;background:url('https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1600&q=50') center/cover;opacity:0.06;}
.bp-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--page-accent,#f59e0b) 0%,transparent 70%);z-index:2;}
.bp-hero>*{position:relative;z-index:1;}
.bp-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.bp-hero-eye::before{content:'';display:inline-block;width:20px;height:1.5px;background:var(--page-accent,#f59e0b);flex-shrink:0;}
.bp-hero-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:36px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.04em;}
.bp-hero-sub{font-size:13px;color:rgba(255,255,255,0.4);margin:0 0 32px;max-width:520px;line-height:1.65;}
.bp-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.bp-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.bp-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.bp-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.bp-hero-btn{padding:10px 24px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.bp-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.bp-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.bp-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.bp-hero{padding:28px 20px 24px;}.bp-hero-title{font-size:26px;}.bp-hero-stats{gap:22px;}.bp-hero-stat-val{font-size:20px;}}
.bp-alert{background:rgba(220,38,38,0.06);border-bottom:1.5px solid rgba(220,38,38,0.2);padding:12px 56px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;}
.bp-alert-icon{font-size:16px;color:var(--bp-red);flex-shrink:0;}
.bp-alert-text{font-size:13px;font-weight:600;color:var(--bp-red);flex:1;}
.bp-alert-btn{padding:7px 18px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:var(--bp-red);color:#fff;border:none;cursor:pointer;font-family:inherit;}
@media(max-width:768px){.bp-alert{padding:12px 20px;}}
.bp-tabs{background:#000;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;padding:0 56px;position:sticky;top:0;z-index:40;overflow-x:auto;}
.bp-tab{padding:16px 22px;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.4);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;transition:all 0.15s;white-space:nowrap;font-family:inherit;}
.bp-tab:hover{color:rgba(255,255,255,0.75);}
.bp-tab.active{color:#fff;border-bottom-color:#fff;}
@media(max-width:768px){.bp-tabs{padding:0 12px;}.bp-tab{padding:14px 14px;font-size:9px;}}
.bp-section{padding:48px 56px;}
.bp-section--alt{background:var(--bp-card2);}
.bp-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--bp-sub);margin-bottom:8px;}
.bp-section-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--bp-text);margin:0 0 6px;letter-spacing:-0.03em;}
.bp-section-sub{font-size:13px;color:var(--bp-sub);margin:0 0 28px;line-height:1.6;}
@media(max-width:768px){.bp-section{padding:28px 18px;}}
.bp-search-bar{width:100%;padding:14px 16px;font-size:13px;border:1.5px solid var(--bp-border);border-radius:0;background:var(--bp-card);color:var(--bp-text);font-family:inherit;margin-bottom:16px;outline:none;transition:border-color 0.15s;box-sizing:border-box;}
.bp-search-bar:focus{border-color:var(--bp-accent);}
.bp-search-bar::placeholder{color:var(--bp-sub);}
.bp-filter-pills{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:24px;}
.bp-filter-pill{padding:6px 14px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid var(--bp-border);background:transparent;color:var(--bp-sub);cursor:pointer;transition:all 0.15s;border-radius:0;font-family:inherit;}
.bp-filter-pill:hover{border-color:var(--bp-text);color:var(--bp-text);}
.bp-filter-pill.active{background:var(--bp-text);color:var(--bp-bg);border-color:var(--bp-text);}
.bp-biller-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(188px,1fr));gap:14px;margin-bottom:36px;}
.bp-biller-item{border:1.5px solid var(--bp-border);overflow:hidden;cursor:pointer;transition:all 0.15s;background:var(--bp-card);}
.bp-biller-item:hover{border-color:var(--bp-accent);transform:translateY(-1px);box-shadow:0 4px 16px rgba(0,0,0,0.1);}
.bp-biller-item.selected{border-color:var(--bp-accent);box-shadow:0 0 0 3px rgba(29,78,216,0.12);}
.bp-biller-top{padding:18px 16px 12px;display:flex;align-items:center;justify-content:space-between;}
.bp-biller-bot{padding:12px 14px 14px;border-top:1px solid var(--bp-border);}
.bp-biller-name{font-family:"Plus Jakarta Sans","Manrope",sans-serif;font-weight:700;font-size:12px;color:var(--bp-text);margin:0 0 5px;line-height:1.3;}
.bp-biller-cat{font-size:8px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:2px 7px;display:inline-block;}
.bp-biller-desc{font-size:10px;color:var(--bp-sub);margin:6px 0 0;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
.bp-biller-check{width:20px;height:20px;background:var(--bp-accent);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:800;flex-shrink:0;border-radius:50%;}
@media(max-width:768px){.bp-biller-grid{grid-template-columns:repeat(2,1fr);}}
.bp-pay-layout{display:grid;grid-template-columns:1fr 380px;gap:40px;align-items:start;}
@media(max-width:960px){.bp-pay-layout{grid-template-columns:1fr;}}
.bp-form{display:flex;flex-direction:column;gap:20px;}
.bp-field{display:flex;flex-direction:column;gap:6px;}
.bp-label{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--bp-label);}
.bp-required{color:var(--bp-red);}
.bp-optional{color:var(--bp-sub);font-weight:400;text-transform:none;letter-spacing:0;}
.bp-input,.bp-select{padding:12px 14px;border:1.5px solid var(--bp-border);border-radius:0;background:var(--bp-card);color:var(--bp-text);font-size:13px;font-family:inherit;outline:none;transition:border-color 0.15s;width:100%;box-sizing:border-box;}
.bp-input:focus,.bp-select:focus{border-color:var(--bp-accent);}
.bp-hint{font-size:11px;color:var(--bp-sub);margin-top:3px;line-height:1.5;}
.bp-amount-wrap{display:flex;border:1.5px solid var(--bp-border);background:var(--bp-card);transition:border-color 0.15s;}
.bp-amount-wrap:focus-within{border-color:var(--bp-accent);}
.bp-amount-prefix{padding:12px 14px;background:var(--bp-card2);border-right:1.5px solid var(--bp-border);font-size:10px;font-weight:800;letter-spacing:0.08em;color:var(--bp-label);white-space:nowrap;display:flex;align-items:center;}
.bp-amount-wrap .bp-input{border:none;background:transparent;}
.bp-amount-wrap .bp-input:focus{border:none;}
.bp-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
@media(max-width:600px){.bp-row{grid-template-columns:1fr;}}
.bp-check-wrap{display:flex;gap:10px;align-items:flex-start;padding:14px 16px;border:1.5px solid var(--bp-border);background:var(--bp-card2);border-radius:8px;}
.bp-check-lbl{font-size:13px;color:var(--bp-sub);line-height:1.5;cursor:pointer;flex:1;min-width:0;}
.bp-submit-row{display:flex;gap:10px;align-items:center;}
.bp-submit{padding:13px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;background:var(--bp-text);color:var(--bp-bg);border:1.5px solid var(--bp-text);cursor:pointer;transition:opacity 0.15s;font-family:inherit;}
.bp-submit:hover:not(:disabled){opacity:0.8;}
.bp-submit:disabled{opacity:0.45;cursor:not-allowed;}
.bp-msg{padding:12px 16px;font-size:13px;font-weight:600;border:1.5px solid;margin-bottom:4px;}
.bp-msg--ok{border-color:rgba(22,163,74,0.3);background:rgba(22,163,74,0.06);color:var(--bp-green);}
.bp-msg--err{border-color:rgba(220,38,38,0.3);background:rgba(220,38,38,0.06);color:var(--bp-red);}
.bp-divider{border:none;border-top:1px solid var(--bp-border);margin:4px 0;}
.bp-biller-preview{display:flex;gap:14px;align-items:center;padding:14px 16px;border:1.5px solid var(--bp-border);background:var(--bp-card2);}
.bp-biller-preview-icon{width:42px;height:42px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.bp-biller-preview-name{font-family:"Plus Jakarta Sans",sans-serif;font-weight:700;font-size:14px;color:var(--bp-text);margin:0 0 3px;}
.bp-biller-preview-meta{font-size:11px;color:var(--bp-sub);}
.bp-acc-preview{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border:1.5px solid var(--bp-border);background:var(--bp-card2);}
.bp-acc-type{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--bp-label);}
.bp-acc-num{font-size:11px;color:var(--bp-sub);font-family:monospace;margin-top:2px;}
.bp-acc-bal{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:800;color:var(--bp-text);}
.bp-summary-panel{background:var(--bp-card);border:1.5px solid var(--bp-border);padding:24px;}
.bp-summary-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--bp-text);margin:0 0 18px;letter-spacing:-0.02em;}
.bp-summary-row{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--bp-border);font-size:13px;}
.bp-summary-row:last-child{border-bottom:none;}
.bp-summary-lbl{color:var(--bp-sub);}
.bp-summary-val{font-weight:700;color:var(--bp-text);}
.bp-summary-total{display:flex;justify-content:space-between;align-items:center;padding:14px 0 0;margin-top:4px;}
.bp-summary-total-lbl{font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--bp-label);}
.bp-summary-total-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--bp-text);}
.bp-nudge{margin-top:14px;padding:12px 14px;background:rgba(29,78,216,0.06);border:1.5px solid rgba(29,78,216,0.15);font-size:12px;color:var(--bp-blue);line-height:1.55;}
.bp-nudge strong{font-weight:700;}
.bp-sched-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:20px;margin-bottom:40px;}
.bp-sched-card{background:var(--bp-card);border:1.5px solid var(--bp-border);overflow:hidden;}
.bp-sched-card--active{border-color:rgba(22,163,74,0.3);}
.bp-sched-card--paused{border-color:rgba(245,158,11,0.3);}
.bp-sched-card--cancelled{border-color:rgba(107,114,128,0.3);opacity:0.65;}
.bp-sched-head{padding:16px 18px;border-bottom:1px solid var(--bp-border);display:flex;align-items:flex-start;justify-content:space-between;gap:10px;}
.bp-sched-biller{font-family:"Plus Jakarta Sans",sans-serif;font-weight:700;font-size:14px;color:var(--bp-text);margin:0 0 3px;}
.bp-sched-freq{font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--bp-sub);}
.bp-sched-meta{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid var(--bp-border);}
.bp-sched-meta-cell{padding:12px 14px;border-right:1px solid var(--bp-border);}
.bp-sched-meta-cell:last-child{border-right:none;}
.bp-sched-meta-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--bp-label);margin-bottom:4px;}
.bp-sched-meta-val{font-size:13px;font-weight:700;color:var(--bp-text);}
.bp-sched-footer{padding:12px 18px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
.bp-sched-btn{padding:7px 13px;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;border:1.5px solid;background:transparent;transition:all 0.15s;font-family:inherit;}
.bp-sched-btn:disabled{opacity:0.35;cursor:not-allowed;}
.bp-sched-btn--pause{border-color:rgba(245,158,11,0.4);color:var(--bp-amber);}
.bp-sched-btn--pause:not(:disabled):hover{background:#f59e0b;color:#fff;border-color:#f59e0b;}
.bp-sched-btn--resume{border-color:rgba(22,163,74,0.4);color:var(--bp-green);}
.bp-sched-btn--resume:not(:disabled):hover{background:var(--bp-green);color:#fff;border-color:var(--bp-green);}
.bp-sched-btn--cancel{border-color:rgba(220,38,38,0.4);color:var(--bp-red);}
.bp-sched-btn--cancel:not(:disabled):hover{background:var(--bp-red);color:#fff;border-color:var(--bp-red);}
@media(max-width:768px){.bp-sched-grid{grid-template-columns:1fr;}}
.bp-history-wrap{border:1.5px solid var(--bp-border);overflow:hidden;overflow-x:auto;margin-bottom:40px;}
.bp-history-head{display:grid;grid-template-columns:170px 1fr 110px 110px 100px 85px 110px;padding:10px 16px;border-bottom:1.5px solid var(--bp-border);background:var(--bp-card2);min-width:740px;}
.bp-history-hcell{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--bp-sub);}
.bp-history-row{display:grid;grid-template-columns:170px 1fr 110px 110px 100px 85px 110px;padding:14px 16px;border-bottom:1px solid var(--bp-border);align-items:center;min-width:740px;transition:background 0.1s;}
.bp-history-row:last-child{border-bottom:none;}
.bp-history-row:nth-child(even){background:var(--bp-stripe);}
.bp-history-row:hover{background:var(--bp-hover);}
.bp-history-cell{font-size:13px;color:var(--bp-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.bp-history-cell--mono{font-family:monospace;font-size:11px;color:var(--bp-sub);}
.bp-badge{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:4px 10px;display:inline-flex;align-items:center;gap:4px;}
.bp-badge::before{content:'';width:5px;height:5px;border-radius:50%;background:currentColor;flex-shrink:0;}
.bp-badge--success{background:rgba(22,163,74,0.1);color:var(--bp-green);}
.bp-badge--failed{background:rgba(220,38,38,0.1);color:var(--bp-red);}
.bp-badge--active{background:rgba(22,163,74,0.1);color:var(--bp-green);}
.bp-badge--paused{background:rgba(245,158,11,0.1);color:var(--bp-amber);}
.bp-badge--cancelled{background:rgba(107,114,128,0.1);color:var(--bp-sub);}
.bp-badge--completed{background:rgba(59,130,246,0.1);color:var(--bp-blue);}
.bp-reminder-list{display:flex;flex-direction:column;gap:10px;margin-bottom:32px;}
.bp-reminder-card{background:var(--bp-card);border:1.5px solid rgba(220,38,38,0.22);padding:18px 22px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;}
.bp-reminder-biller{font-family:"Plus Jakarta Sans",sans-serif;font-weight:700;font-size:14px;color:var(--bp-text);margin:0 0 3px;}
.bp-reminder-due{font-size:11px;color:var(--bp-red);font-weight:600;}
.bp-reminder-consumer{font-size:11px;color:var(--bp-sub);margin-top:2px;}
.bp-reminder-amount{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--bp-text);}
.bp-empty{text-align:center;padding:52px 24px;background:var(--bp-card);border:1.5px solid var(--bp-border);}
.bp-empty-icon{font-size:42px;margin-bottom:12px;}
.bp-empty-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;margin-bottom:8px;color:var(--bp-text);}
.bp-empty-sub{font-size:13px;color:var(--bp-sub);margin-bottom:20px;line-height:1.6;max-width:360px;margin-left:auto;margin-right:auto;}
.bp-empty-btn{padding:12px 28px;background:var(--bp-text);color:var(--bp-bg);border:none;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;font-family:inherit;}
.bp-pulse-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--bp-border);border-bottom:1px solid var(--bp-border);}
.bp-pulse-card{padding:32px 28px;background:var(--bp-card);border-right:1px solid var(--bp-border);}
.bp-pulse-card:last-child{border-right:none;}
.bp-pulse-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--bp-sub);margin-bottom:8px;}
.bp-pulse-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;font-weight:700;color:var(--bp-text);margin-bottom:12px;}
.bp-pulse-body{font-size:13px;color:var(--bp-sub);line-height:1.6;}
@media(max-width:900px){.bp-pulse-grid{grid-template-columns:1fr;}.bp-pulse-card{border-right:none;border-bottom:1px solid var(--bp-border);}}
.bp-mkt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--bp-border);}
.bp-mkt-card{padding:35px 28px;background:var(--bp-card);border-right:1px solid var(--bp-border);border-bottom:1px solid var(--bp-border);display:flex;flex-direction:column;}
.bp-mkt-card:last-child{border-right:none;}
.bp-mkt-card--dark{background:#000!important;}
.bp-mkt-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--bp-sub);margin-bottom:10px;}
.bp-mkt-card--dark .bp-mkt-tag{color:rgba(255,255,255,0.35);}
.bp-mkt-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--bp-text);margin-bottom:12px;line-height:1.35;}
.bp-mkt-card--dark .bp-mkt-title{color:#fff;}
.bp-mkt-body{font-size:13px;color:var(--bp-sub);line-height:1.6;flex:1;}
.bp-mkt-card--dark .bp-mkt-body{color:rgba(255,255,255,0.4);}
.bp-mkt-cta{margin-top:20px;}
.bp-mkt-btn{padding:10px 22px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:1.5px solid var(--bp-border);color:var(--bp-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.bp-mkt-card--dark .bp-mkt-btn{border-color:rgba(255,255,255,0.2);color:rgba(255,255,255,0.5);}
.bp-mkt-btn:hover{background:var(--bp-text);border-color:var(--bp-text);color:var(--bp-bg);}
.bp-mkt-card--dark .bp-mkt-btn:hover{background:#fff;border-color:#fff;color:#000;}
@media(max-width:900px){.bp-mkt-grid{grid-template-columns:1fr;}.bp-mkt-card{border-right:none;}}
.bp-upgrade{background:#000;color:#fff;padding:40px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.bp-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.bp-upgrade-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.02em;}
.bp-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.bp-upgrade-btn{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;font-family:inherit;}
.bp-upgrade-btn:hover{background:transparent;color:#fff;}
.bp-upgrade-btn.ghost{background:transparent;color:#fff;}
.bp-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.bp-upgrade{padding:28px 20px;}}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.bp-fadein{animation:fadeUp 0.3s ease forwards;}
`;

/* ─────────────────────────────────────────────────
   HELPER COMPONENTS
   ───────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const cls = {
    SUCCESS: "bp-badge--success", FAILED: "bp-badge--failed",
    ACTIVE: "bp-badge--active", PAUSED: "bp-badge--paused",
    CANCELLED: "bp-badge--cancelled", COMPLETED: "bp-badge--completed",
  };
  return <span className={`bp-badge ${cls[status] || "bp-badge--cancelled"}`}>{status}</span>;
}

function BillerItem({ biller, selected, onSelect }) {
  const vis = getBillerVisual(biller.code, biller.name);
  const catC = CATEGORY_COLORS[biller.category] || CATEGORY_COLORS.OTHER;
  const isDark = document.documentElement.getAttribute("data-pub-theme") === "dark";
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(biller)}
      onKeyDown={(e) => e.key === "Enter" && onSelect(biller)}
      className={`bp-biller-item${selected ? " selected" : ""}`}
      aria-pressed={selected}
    >
      <div className="bp-biller-top" style={{ background: vis.bg }}>
        {vis.icon}
        {selected && <div className="bp-biller-check">✓</div>}
      </div>
      <div className="bp-biller-bot">
        <div className="bp-biller-name">{biller.name}</div>
        <span className="bp-biller-cat" style={{
          background: isDark ? catC.dark_bg : catC.bg,
          color: isDark ? catC.dark_color : catC.color,
        }}>
          {CATEGORY_LABELS[biller.category] || biller.category}
        </span>
        {biller.description && <p className="bp-biller-desc">{biller.description}</p>}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────
   FORM DEFAULTS
   ───────────────────────────────────────────────── */
const EMPTY_PAY  = { accountId: "", billerId: "", consumerNumber: "", amount: "", notes: "" };
const EMPTY_SCHED = {
  accountId: "", billerId: "", consumerNumber: "", amount: "",
  frequency: "MONTHLY", startDate: "", endDate: "",
  autoPay: true, reminderDaysBefore: 2, notes: "",
};

/* ════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════ */
export default function Payments({ customerId }) {
  const navigate = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };
  const isDark = document.documentElement.getAttribute("data-pub-theme") === "dark";

  /* ── State ── */
  const [billers, setBillers]         = useState([]);
  const [accounts, setAccounts]       = useState([]);
  const [scheduled, setScheduled]     = useState([]);
  const [dueSoon, setDueSoon]         = useState([]);
  const [history, setHistory]         = useState([]);
  const [activeTab, setActiveTab]     = useState("pay");
  const [catFilter, setCatFilter]     = useState("ALL");
  const [billerSearch, setBillerSearch] = useState("");
  const [selectedBiller, setSelected] = useState(null);
  const [payForm, setPayForm]         = useState(EMPTY_PAY);
  const [schedForm, setSchedForm]     = useState(EMPTY_SCHED);
  const [loading, setLoading]         = useState(false);
  const [msg, setMsg]                 = useState({ text: "", type: "ok" });

  const showMsg = (text, type = "ok") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "ok" }), 6000);
  };

  /* ── Derived values ── */
  const selectedPayAccount   = accounts.find(a => String(a.accountId) === String(payForm.accountId));
  const selectedSchedAccount = accounts.find(a => String(a.accountId) === String(schedForm.accountId));
  const selectedPayBiller    = billers.find(b => String(b.billerId) === String(payForm.billerId));
  const selectedSchedBiller  = billers.find(b => String(b.billerId) === String(schedForm.billerId));

  const visibleBillers = useMemo(() => {
    let list = billers;
    if (catFilter !== "ALL") list = list.filter(b => b.category === catFilter);
    if (billerSearch.trim()) {
      const q = billerSearch.toLowerCase();
      list = list.filter(b => b.name.toLowerCase().includes(q) || (b.description || "").toLowerCase().includes(q));
    }
    return list;
  }, [billers, catFilter, billerSearch]);

  const availableCats = useMemo(() => {
    const cats = [...new Set(billers.map(b => b.category))];
    return ["ALL", ...cats];
  }, [billers]);

  /* ── Fetch functions ── */
  const loadBillers = async () => {
    const data = await request("/api/payments/billers");
    const list = Array.isArray(data) ? data : [];
    setBillers(list);
    if (list.length > 0 && !selectedBiller) {
      setSelected(list[0]);
      setPayForm(p => ({ ...p, billerId: String(list[0].billerId) }));
      setSchedForm(p => ({ ...p, billerId: String(list[0].billerId) }));
    }
  };

  const loadAccounts = async () => {
    if (!customerId) return;
    const data = await request(`/api/accounts/customer/${customerId}`);
    const list = Array.isArray(data) ? data : [];
    setAccounts(list);
    if (list.length > 0) {
      setPayForm(p => ({ ...p, accountId: p.accountId || String(list[0].accountId) }));
      setSchedForm(p => ({ ...p, accountId: p.accountId || String(list[0].accountId) }));
    }
  };

  const loadScheduled = async () => {
    if (!customerId) return;
    const data = await request(`/api/payments/scheduled/${customerId}`);
    setScheduled(Array.isArray(data) ? data : []);
  };

  const loadDueSoon = async () => {
    if (!customerId) return;
    const data = await request(`/api/payments/scheduled/${customerId}/due-soon`);
    setDueSoon(Array.isArray(data) ? data : []);
  };

  const loadHistory = async () => {
    if (!customerId) return;
    const data = await request(`/api/payments/history/${customerId}`);
    setHistory(Array.isArray(data) ? data : []);
  };

  useEffect(() => { loadBillers().catch(e => showMsg(e.message, "err")); }, []);
  useEffect(() => {
    if (customerId) {
      loadAccounts().catch(e => showMsg(e.message, "err"));
      loadScheduled().catch(e => showMsg(e.message, "err"));
      loadDueSoon().catch(e => showMsg(e.message, "err"));
      loadHistory().catch(e => showMsg(e.message, "err"));
    }
  }, [customerId]);

  useEffect(() => {
    if (selectedBiller) {
      setPayForm(p => ({ ...p, billerId: String(selectedBiller.billerId) }));
      setSchedForm(p => ({ ...p, billerId: String(selectedBiller.billerId) }));
    }
  }, [selectedBiller]);

  /* ── Handlers ── */
  const handleSelectBiller = (biller) => {
    setSelected(biller);
    setPayForm(p => ({ ...p, billerId: String(biller.billerId) }));
    setSchedForm(p => ({ ...p, billerId: String(biller.billerId) }));
  };

  const payBill = async () => {
    try {
      setLoading(true);
      const res = await request(`/api/payments/pay/${customerId}`, "POST", {
        accountId: Number(payForm.accountId),
        billerId: Number(payForm.billerId),
        consumerNumber: payForm.consumerNumber,
        amount: Number(payForm.amount),
        notes: payForm.notes,
      });
      showMsg(`Payment successful · Ref: ${res.referenceNumber}`, "ok");
      setPayForm(EMPTY_PAY);
      await Promise.all([loadHistory(), loadDueSoon(), loadAccounts()]);
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const createSchedule = async () => {
    try {
      setLoading(true);
      const res = await request(`/api/payments/scheduled/${customerId}`, "POST", {
        accountId: Number(schedForm.accountId),
        billerId: Number(schedForm.billerId),
        consumerNumber: schedForm.consumerNumber,
        amount: Number(schedForm.amount),
        frequency: schedForm.frequency,
        startDate: schedForm.startDate,
        endDate: schedForm.endDate || null,
        autoPay: Boolean(schedForm.autoPay),
        reminderDaysBefore: Number(schedForm.reminderDaysBefore || 2),
        notes: schedForm.notes,
      });
      showMsg(`Schedule created · Next run: ${res.nextExecutionDate}`, "ok");
      setSchedForm(EMPTY_SCHED);
      await Promise.all([loadScheduled(), loadDueSoon()]);
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const pauseSchedule = async (id) => {
    try { setLoading(true); await request(`/api/payments/scheduled/${id}/pause`, "POST"); showMsg("Paused", "ok"); await loadScheduled(); }
    catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  const resumeSchedule = async (id) => {
    try { setLoading(true); await request(`/api/payments/scheduled/${id}/resume`, "POST"); showMsg("Resumed", "ok"); await loadScheduled(); }
    catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  const cancelSchedule = async (id) => {
    try { setLoading(true); await request(`/api/payments/scheduled/${id}`, "DELETE"); showMsg("Cancelled", "ok"); await Promise.all([loadScheduled(), loadDueSoon()]); }
    catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  /* ── Formatters ── */
  const fmtAmt  = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  return (
    <div className="bp-shell">
      <style>{BP_CSS}</style>
      <Navbar activeTab="payments" onLogout={logout} />

      {/* ── Hero ── */}
      <section className="bp-hero" style={{ "--page-accent": "#f59e0b" }}>
        <p className="bp-hero-eye">Silverstone · Payment Suite</p>
        <h1 className="bp-hero-title">Bills &amp; Payments</h1>
        <p className="bp-hero-sub">
          Pay utility bills, automate recurring payments, and track every transaction across your Silverstone accounts.
        </p>
        <div className="bp-hero-stats">
          {[
            { val: billers.length,                               lbl: "Registered Billers" },
            { val: scheduled.filter(s => s.status === "ACTIVE").length, lbl: "Active Schedules" },
            { val: dueSoon.length,                               lbl: "Due Soon" },
            { val: history.length,                               lbl: "Payments Made" },
          ].map(s => (
            <div key={s.lbl}>
              <div className="bp-hero-stat-val">{s.val}</div>
              <div className="bp-hero-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="bp-hero-actions">
          <button className="bp-hero-btn bp-hero-btn--solid" onClick={() => setActiveTab("pay")}>Pay a Bill</button>
          <button className="bp-hero-btn" onClick={() => setActiveTab("schedule")}>Schedule AutoPay</button>
          <button className="bp-hero-btn" onClick={() => navigate("/dashboard")}>Dashboard</button>
        </div>
      </section>

      {/* ── Due-soon alert ── */}
      {dueSoon.length > 0 && (
        <div className="bp-alert">
          <span className="bp-alert-icon">⚠</span>
          <span className="bp-alert-text">
            {dueSoon.length} scheduled payment{dueSoon.length > 1 ? "s" : ""} due soon —&nbsp;
            {dueSoon.map(d => d.billerName).join(", ")}
          </span>
          <button className="bp-alert-btn" onClick={() => setActiveTab("reminders")}>View Reminders</button>
        </div>
      )}

      {/* ── Tab bar ── */}
      <nav className="bp-tabs" role="tablist">
        {[
          { id: "pay",       label: "Pay a Bill" },
          { id: "schedule",  label: "Schedule / AutoPay" },
          { id: "history",   label: "Payment History" },
          { id: "reminders", label: `Reminders${dueSoon.length > 0 ? ` (${dueSoon.length})` : ""}` },
        ].map(t => (
          <button key={t.id} role="tab" aria-selected={activeTab === t.id}
            className={`bp-tab${activeTab === t.id ? " active" : ""}`}
            onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      {/* ── Global message ── */}
      {msg.text && (
        <div style={{ padding: "12px 56px 0" }}>
          <div className={`bp-msg bp-msg--${msg.type}`}>{msg.text}</div>
        </div>
      )}

      {/* ════════════ PAY TAB ════════════ */}
      {activeTab === "pay" && (
        <div className="bp-fadein">
          <div className="bp-section">
            <p className="bp-section-eye">Biller Directory</p>
            <h2 className="bp-section-title">Select a Biller</h2>
            <p className="bp-section-sub">Choose from {billers.length} registered billers across all categories.</p>

            <input className="bp-search-bar" type="search"
              placeholder="Search billers — Airtel, Netflix, BESCOM…"
              value={billerSearch} onChange={e => setBillerSearch(e.target.value)} />

            <div className="bp-filter-pills">
              {availableCats.map(cat => (
                <button key={cat} className={`bp-filter-pill${catFilter === cat ? " active" : ""}`}
                  onClick={() => setCatFilter(cat)}>
                  {cat === "ALL" ? "All Categories" : (CATEGORY_LABELS[cat] || cat)}
                </button>
              ))}
            </div>

            {visibleBillers.length > 0 ? (
              <div className="bp-biller-grid">
                {visibleBillers.map(b => (
                  <BillerItem key={b.billerId} biller={b}
                    selected={selectedBiller?.billerId === b.billerId}
                    onSelect={handleSelectBiller} />
                ))}
              </div>
            ) : (
              <div className="bp-empty">
                <div className="bp-empty-icon">🔍</div>
                <div className="bp-empty-title">No billers found</div>
                <div className="bp-empty-sub">Try a different search term or category filter.</div>
              </div>
            )}
          </div>

          {/* ── Pay form ── */}
          <div className="bp-section bp-section--alt">
            <p className="bp-section-eye">Instant Settlement</p>
            <h2 className="bp-section-title">Pay Now</h2>
            <p className="bp-section-sub">Make a one-time bill payment from any of your linked accounts.</p>

            <div className="bp-pay-layout">
              {/* Left: Form */}
              <div className="bp-form">
                <div className="bp-field">
                  <label className="bp-label">Debit Account <span className="bp-required">*</span></label>
                  <select className="bp-select" value={payForm.accountId}
                    onChange={e => setPayForm(p => ({ ...p, accountId: e.target.value }))}>
                    <option value="">— Select account —</option>
                    {accounts.map(a => (
                      <option key={a.accountId} value={a.accountId}>
                        {a.accountType} · {a.accountNumber} · {fmtAmt(a.balance)}
                      </option>
                    ))}
                  </select>
                  {selectedPayAccount && (
                    <div className="bp-acc-preview">
                      <div>
                        <div className="bp-acc-type">{selectedPayAccount.accountType}</div>
                        <div className="bp-acc-num">{selectedPayAccount.accountNumber}</div>
                      </div>
                      <div className="bp-acc-bal">{fmtAmt(selectedPayAccount.balance)}</div>
                    </div>
                  )}
                </div>

                <div className="bp-field">
                  <label className="bp-label">Biller <span className="bp-required">*</span></label>
                  <select className="bp-select" value={payForm.billerId}
                    onChange={e => {
                      const b = billers.find(x => String(x.billerId) === e.target.value);
                      setPayForm(p => ({ ...p, billerId: e.target.value }));
                      if (b) setSelected(b);
                    }}>
                    <option value="">— Select biller —</option>
                    {billers.map(b => (
                      <option key={b.billerId} value={b.billerId}>
                        {b.name} · {CATEGORY_LABELS[b.category] || b.category}
                      </option>
                    ))}
                  </select>
                  {selectedPayBiller && (() => {
                    const vis = getBillerVisual(selectedPayBiller.code, selectedPayBiller.name);
                    return (
                      <div className="bp-biller-preview">
                        <div className="bp-biller-preview-icon" style={{ background: vis.bg }}>{vis.icon}</div>
                        <div>
                          <div className="bp-biller-preview-name">{selectedPayBiller.name}</div>
                          <div className="bp-biller-preview-meta">
                            {CATEGORY_LABELS[selectedPayBiller.category]} · {selectedPayBiller.inputLabel || "Consumer / Account No."}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="bp-field">
                  <label className="bp-label">
                    {selectedPayBiller?.inputLabel || "Consumer / Account Number"}
                    <span className="bp-required"> *</span>
                  </label>
                  <input className="bp-input" value={payForm.consumerNumber} autoComplete="off"
                    onChange={e => setPayForm(p => ({ ...p, consumerNumber: e.target.value }))}
                    placeholder="Your registered ID with this biller" />
                  <span className="bp-hint">Mobile number, meter ID, or customer number registered with this biller.</span>
                </div>

                <div className="bp-field">
                  <label className="bp-label">Amount <span className="bp-required">*</span></label>
                  <div className="bp-amount-wrap">
                    <div className="bp-amount-prefix">₹ INR</div>
                    <input className="bp-input" type="number" min="1" step="0.01"
                      value={payForm.amount} placeholder="0.00"
                      onChange={e => setPayForm(p => ({ ...p, amount: e.target.value }))} />
                  </div>
                </div>

                <div className="bp-field">
                  <label className="bp-label">Remarks <span className="bp-optional">(optional)</span></label>
                  <input className="bp-input" value={payForm.notes} autoComplete="off"
                    onChange={e => setPayForm(p => ({ ...p, notes: e.target.value }))}
                    placeholder="e.g. February electricity bill" />
                </div>

                <div className="bp-submit-row">
                  <button className="bp-submit" onClick={payBill}
                    disabled={loading || !payForm.accountId || !payForm.billerId || !payForm.consumerNumber || !payForm.amount}>
                    {loading ? "Processing…" : "Pay Bill Now →"}
                  </button>
                </div>
              </div>

              {/* Right: Summary panel */}
              <div className="bp-summary-panel">
                <div className="bp-summary-title">Payment Summary</div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">Biller</span>
                  <span className="bp-summary-val">{selectedPayBiller?.name || "—"}</span>
                </div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">Category</span>
                  <span className="bp-summary-val">{CATEGORY_LABELS[selectedPayBiller?.category] || "—"}</span>
                </div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">Consumer No.</span>
                  <span className="bp-summary-val" style={{ fontFamily: "monospace", fontSize: 12 }}>
                    {payForm.consumerNumber || "—"}
                  </span>
                </div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">Account</span>
                  <span className="bp-summary-val" style={{ fontFamily: "monospace", fontSize: 12 }}>
                    {selectedPayAccount?.accountNumber || "—"}
                  </span>
                </div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">Available Balance</span>
                  <span className="bp-summary-val">{selectedPayAccount ? fmtAmt(selectedPayAccount.balance) : "—"}</span>
                </div>
                <hr className="bp-divider" />
                <div className="bp-summary-total">
                  <span className="bp-summary-total-lbl">Total Payable</span>
                  <span className="bp-summary-total-val">{payForm.amount ? fmtAmt(payForm.amount) : "₹0.00"}</span>
                </div>
                {selectedPayBiller?.category === "LOAN_EMI" && payForm.amount && (
                  <div className="bp-nudge">
                    <strong>💡 Tip:</strong> Paying your full EMI on time saves late fees and protects your credit score. Consider setting up AutoPay to never miss a due date.
                  </div>
                )}
                {selectedPayBiller?.category === "TELECOM" && (
                  <div className="bp-nudge">
                    <strong>💡 AutoPay available:</strong> Switch to a monthly schedule so your mobile service never lapses.
                  </div>
                )}
                {selectedPayBiller?.category === "SUBSCRIPTION" && (
                  <div className="bp-nudge">
                    <strong>💡 Subscription tip:</strong> Set up AutoPay for this service to avoid accidental cancellation.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bp-pulse-grid">
            {[
              { tag: "Timing",     title: "Pay before the due date",   body: "Avoid late fees and service interruptions by processing payments at least 2 days before the deadline." },
              { tag: "Security",   title: "Verify your consumer ID",   body: "Always double-check your registered consumer or account number before confirming a bill payment." },
              { tag: "Automation", title: "Set up AutoPay once",       body: "Fixed recurring bills like electricity and broadband are perfect candidates for fully automated schedules." },
            ].map(t => (
              <div key={t.tag} className="bp-pulse-card">
                <p className="bp-pulse-tag">{t.tag}</p>
                <h3 className="bp-pulse-title">{t.title}</h3>
                <p className="bp-pulse-body">{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ════════════ SCHEDULE TAB ════════════ */}
      {activeTab === "schedule" && (
        <div className="bp-fadein">
          <div className="bp-section">
            <p className="bp-section-eye">AutoPay</p>
            <h2 className="bp-section-title">Create Scheduled Payment</h2>
            <p className="bp-section-sub">Set up automatic recurring payments — daily, weekly, monthly, quarterly, or yearly.</p>

            <div className="bp-pay-layout">
              <div className="bp-form">
                <div className="bp-field">
                  <label className="bp-label">Debit Account <span className="bp-required">*</span></label>
                  <select className="bp-select" value={schedForm.accountId}
                    onChange={e => setSchedForm(p => ({ ...p, accountId: e.target.value }))}>
                    <option value="">— Select account —</option>
                    {accounts.map(a => (
                      <option key={a.accountId} value={a.accountId}>
                        {a.accountType} · {a.accountNumber} · {fmtAmt(a.balance)}
                      </option>
                    ))}
                  </select>
                  {selectedSchedAccount && (
                    <div className="bp-acc-preview">
                      <div>
                        <div className="bp-acc-type">{selectedSchedAccount.accountType}</div>
                        <div className="bp-acc-num">{selectedSchedAccount.accountNumber}</div>
                      </div>
                      <div className="bp-acc-bal">{fmtAmt(selectedSchedAccount.balance)}</div>
                    </div>
                  )}
                </div>

                <div className="bp-field">
                  <label className="bp-label">Biller <span className="bp-required">*</span></label>
                  <select className="bp-select" value={schedForm.billerId}
                    onChange={e => {
                      const b = billers.find(x => String(x.billerId) === e.target.value);
                      setSchedForm(p => ({ ...p, billerId: e.target.value }));
                      if (b) setSelected(b);
                    }}>
                    <option value="">— Select biller —</option>
                    {billers.map(b => (
                      <option key={b.billerId} value={b.billerId}>
                        {b.name} · {CATEGORY_LABELS[b.category] || b.category}
                      </option>
                    ))}
                  </select>
                  {selectedSchedBiller && (() => {
                    const vis = getBillerVisual(selectedSchedBiller.code, selectedSchedBiller.name);
                    return (
                      <div className="bp-biller-preview">
                        <div className="bp-biller-preview-icon" style={{ background: vis.bg }}>{vis.icon}</div>
                        <div>
                          <div className="bp-biller-preview-name">{selectedSchedBiller.name}</div>
                          <div className="bp-biller-preview-meta">{CATEGORY_LABELS[selectedSchedBiller.category]}</div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="bp-field">
                  <label className="bp-label">
                    {selectedSchedBiller?.inputLabel || "Consumer / Account Number"}
                    <span className="bp-required"> *</span>
                  </label>
                  <input className="bp-input" value={schedForm.consumerNumber} autoComplete="off"
                    onChange={e => setSchedForm(p => ({ ...p, consumerNumber: e.target.value }))}
                    placeholder="Your registered ID with this biller" />
                </div>

                <div className="bp-field">
                  <label className="bp-label">Amount per Payment <span className="bp-required">*</span></label>
                  <div className="bp-amount-wrap">
                    <div className="bp-amount-prefix">₹ INR</div>
                    <input className="bp-input" type="number" min="1" step="0.01"
                      value={schedForm.amount} placeholder="0.00"
                      onChange={e => setSchedForm(p => ({ ...p, amount: e.target.value }))} />
                  </div>
                </div>

                <div className="bp-row">
                  <div className="bp-field">
                    <label className="bp-label">Frequency <span className="bp-required">*</span></label>
                    <select className="bp-select" value={schedForm.frequency}
                      onChange={e => setSchedForm(p => ({ ...p, frequency: e.target.value }))}>
                      <option value="ONE_TIME">One Time</option>
                      <option value="WEEKLY">Weekly</option>
                      <option value="MONTHLY">Monthly</option>
                      <option value="QUARTERLY">Quarterly</option>
                      <option value="YEARLY">Yearly</option>
                    </select>
                  </div>
                  <div className="bp-field">
                    <label className="bp-label">Reminder (days before)</label>
                    <input className="bp-input" type="number" min="0" max="14"
                      value={schedForm.reminderDaysBefore}
                      onChange={e => setSchedForm(p => ({ ...p, reminderDaysBefore: e.target.value }))} />
                    <span className="bp-hint">Days ahead to flag this payment as due.</span>
                  </div>
                </div>

                <div className="bp-row">
                  <div className="bp-field">
                    <label className="bp-label">Start Date <span className="bp-required">*</span></label>
                    <input className="bp-input" type="date" value={schedForm.startDate}
                      onChange={e => setSchedForm(p => ({ ...p, startDate: e.target.value }))} />
                  </div>
                  <div className="bp-field">
                    <label className="bp-label">End Date <span className="bp-optional">(optional)</span></label>
                    <input className="bp-input" type="date" value={schedForm.endDate}
                      onChange={e => setSchedForm(p => ({ ...p, endDate: e.target.value }))} />
                    <span className="bp-hint">Leave blank to run indefinitely.</span>
                  </div>
                </div>

                <div className="bp-check-wrap">
                  <input type="checkbox" id="sched-autopay" checked={schedForm.autoPay}
                    style={{ marginTop: 2, flexShrink: 0 }}
                    onChange={e => setSchedForm(p => ({ ...p, autoPay: e.target.checked }))} />
                  <label className="bp-check-lbl" htmlFor="sched-autopay">
                    <strong>Enable AutoPay</strong> — automatically debit this amount on the scheduled date without manual confirmation. You can pause or cancel at any time.
                  </label>
                </div>

                <div className="bp-field">
                  <label className="bp-label">Notes <span className="bp-optional">(optional)</span></label>
                  <input className="bp-input" value={schedForm.notes} autoComplete="off"
                    onChange={e => setSchedForm(p => ({ ...p, notes: e.target.value }))}
                    placeholder="e.g. Monthly electricity — Meter #12345" />
                </div>

                <div className="bp-submit-row">
                  <button className="bp-submit" onClick={createSchedule}
                    disabled={loading || !schedForm.accountId || !schedForm.billerId || !schedForm.consumerNumber || !schedForm.amount || !schedForm.startDate}>
                    {loading ? "Saving…" : "Create Schedule →"}
                  </button>
                </div>
              </div>

              {/* Summary */}
              <div className="bp-summary-panel">
                <div className="bp-summary-title">Schedule Summary</div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">Biller</span>
                  <span className="bp-summary-val">{selectedSchedBiller?.name || "—"}</span>
                </div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">Frequency</span>
                  <span className="bp-summary-val">{schedForm.frequency || "—"}</span>
                </div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">Start Date</span>
                  <span className="bp-summary-val">{schedForm.startDate || "—"}</span>
                </div>
                <div className="bp-summary-row">
                  <span className="bp-summary-lbl">AutoPay</span>
                  <span className="bp-summary-val" style={{ color: schedForm.autoPay ? "var(--bp-green)" : "var(--bp-sub)" }}>
                    {schedForm.autoPay ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <hr className="bp-divider" />
                <div className="bp-summary-total">
                  <span className="bp-summary-total-lbl">Per Payment</span>
                  <span className="bp-summary-total-val">{schedForm.amount ? fmtAmt(schedForm.amount) : "₹0.00"}</span>
                </div>
                <div className="bp-nudge">
                  <strong>Chase-style AutoPay:</strong> Enabling AutoPay turns variable bills into predictable outflows — eliminating the risk of missed due dates entirely.
                </div>
              </div>
            </div>
          </div>

          {/* Existing scheduled payments */}
          <div className="bp-section bp-section--alt">
            <p className="bp-section-eye">Schedule Register</p>
            <h2 className="bp-section-title">Active Schedules</h2>
            <p className="bp-section-sub">Manage, pause, or cancel your existing recurring payment schedules.</p>

            {scheduled.length > 0 ? (
              <div className="bp-sched-grid">
                {scheduled.map(item => (
                  <div key={item.scheduledPaymentId}
                    className={`bp-sched-card bp-sched-card--${(item.status || "").toLowerCase()}`}>
                    <div className="bp-sched-head">
                      <div>
                        <div className="bp-sched-biller">{item.billerName}</div>
                        <div className="bp-sched-freq">{item.frequency}</div>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="bp-sched-meta">
                      <div className="bp-sched-meta-cell">
                        <div className="bp-sched-meta-lbl">Amount</div>
                        <div className="bp-sched-meta-val">{fmtAmt(item.amount)}</div>
                      </div>
                      <div className="bp-sched-meta-cell">
                        <div className="bp-sched-meta-lbl">Next Run</div>
                        <div className="bp-sched-meta-val">{fmtDate(item.nextExecutionDate)}</div>
                      </div>
                      <div className="bp-sched-meta-cell">
                        <div className="bp-sched-meta-lbl">AutoPay</div>
                        <div className="bp-sched-meta-val" style={{ color: item.autoPay ? "var(--bp-green)" : "var(--bp-sub)" }}>
                          {item.autoPay ? "On" : "Off"}
                        </div>
                      </div>
                    </div>
                    <div className="bp-sched-footer">
                      <button className="bp-sched-btn bp-sched-btn--pause"
                        disabled={loading || item.status !== "ACTIVE"}
                        onClick={() => pauseSchedule(item.scheduledPaymentId)}>Pause</button>
                      <button className="bp-sched-btn bp-sched-btn--resume"
                        disabled={loading || item.status !== "PAUSED"}
                        onClick={() => resumeSchedule(item.scheduledPaymentId)}>Resume</button>
                      <button className="bp-sched-btn bp-sched-btn--cancel"
                        disabled={loading || item.status === "CANCELLED"}
                        onClick={() => cancelSchedule(item.scheduledPaymentId)}>Cancel</button>
                    </div>
                    {item.lastReferenceNumber && (
                      <div style={{ padding: "6px 18px 12px", fontSize: 10, color: "var(--bp-sub)", letterSpacing: "0.04em" }}>
                        Last ref: <span style={{ fontFamily: "monospace" }}>{item.lastReferenceNumber}</span>
                        {item.lastExecutionAt && ` · ${fmtDate(item.lastExecutionAt)}`}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bp-empty">
                <div className="bp-empty-icon">🗓</div>
                <div className="bp-empty-title">No scheduled payments</div>
                <div className="bp-empty-sub">Use the form above to set up automatic recurring bill payments.</div>
                <button className="bp-empty-btn" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                  Create Schedule →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════════════ HISTORY TAB ════════════ */}
      {activeTab === "history" && (
        <div className="bp-fadein">
          <div className="bp-section">
            <p className="bp-section-eye">Transaction Ledger</p>
            <h2 className="bp-section-title">Bill Payment History</h2>
            <p className="bp-section-sub">
              A complete, auditable record of every bill payment processed through your Silverstone account.
              {history.length > 0 && ` ${history.length} transactions found.`}
            </p>

            {history.length > 0 ? (
              <div className="bp-history-wrap">
                <div className="bp-history-head">
                  {["Reference #", "Biller", "Category", "Consumer #", "Amount", "Status", "Date"].map(h => (
                    <div key={h} className="bp-history-hcell">{h}</div>
                  ))}
                </div>
                {history.map(p => (
                  <div key={p.paymentId} className="bp-history-row">
                    <div className="bp-history-cell bp-history-cell--mono">{p.referenceNumber}</div>
                    <div className="bp-history-cell" style={{ fontWeight: 600 }}>{p.billerName}</div>
                    <div className="bp-history-cell" style={{ fontSize: 11, color: "var(--bp-sub)" }}>
                      {CATEGORY_LABELS[p.billerCategory] || p.billerCategory}
                    </div>
                    <div className="bp-history-cell bp-history-cell--mono">{p.consumerNumber}</div>
                    <div className="bp-history-cell" style={{ fontWeight: 700 }}>{fmtAmt(p.amount)}</div>
                    <div className="bp-history-cell"><StatusBadge status={p.status} /></div>
                    <div className="bp-history-cell" style={{ fontSize: 11, color: "var(--bp-sub)" }}>{fmtDate(p.paymentDate)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bp-empty">
                <div className="bp-empty-icon">📋</div>
                <div className="bp-empty-title">No payment history</div>
                <div className="bp-empty-sub">Your bill payment history will appear here once you make your first payment.</div>
                <button className="bp-empty-btn" onClick={() => setActiveTab("pay")}>Pay Your First Bill →</button>
              </div>
            )}
          </div>

          {/* Analytics */}
          {history.length > 0 && (
            <div className="bp-section bp-section--alt">
              <p className="bp-section-eye">Analytics</p>
              <h2 className="bp-section-title">Payment Summary</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 0, border: "1.5px solid var(--bp-border)", overflow: "hidden" }}>
                {[
                  { label: "Total Paid",     val: fmtAmt(history.filter(h => h.status === "SUCCESS").reduce((s, h) => s + Number(h.amount || 0), 0)) },
                  { label: "Successful",     val: history.filter(h => h.status === "SUCCESS").length },
                  { label: "Failed",         val: history.filter(h => h.status === "FAILED").length },
                  { label: "Unique Billers", val: new Set(history.map(h => h.billerId)).size },
                ].map((s, i) => (
                  <div key={s.label} style={{ padding: "24px 22px", borderRight: i < 3 ? "1px solid var(--bp-border)" : "none", background: "var(--bp-card)" }}>
                    <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--bp-sub)", marginBottom: 8 }}>{s.label}</div>
                    <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 800, color: "var(--bp-text)", letterSpacing: "-0.02em" }}>{s.val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════ REMINDERS TAB ════════════ */}
      {activeTab === "reminders" && (
        <div className="bp-fadein">
          <div className="bp-section">
            <p className="bp-section-eye">Due Soon</p>
            <h2 className="bp-section-title">Upcoming Payments</h2>
            <p className="bp-section-sub">Scheduled payments flagged as due within your configured reminder window.</p>

            {dueSoon.length > 0 ? (
              <div className="bp-reminder-list">
                {dueSoon.map(item => {
                  const vis = getBillerVisual(item.billerCode || "", item.billerName || "");
                  return (
                    <div key={item.scheduledPaymentId} className="bp-reminder-card">
                      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 8, background: vis.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          {vis.icon}
                        </div>
                        <div>
                          <div className="bp-reminder-biller">{item.billerName}</div>
                          <div className="bp-reminder-due">Due: {fmtDate(item.nextExecutionDate)}</div>
                          {item.consumerNumber && <div className="bp-reminder-consumer">Consumer # {item.consumerNumber}</div>}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                        <div className="bp-reminder-amount">{fmtAmt(item.amount)}</div>
                        <StatusBadge status={item.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bp-empty">
                <div className="bp-empty-icon">✓</div>
                <div className="bp-empty-title">All clear</div>
                <div className="bp-empty-sub">No payments are due within your reminder window. You&apos;re up to date.</div>
              </div>
            )}
          </div>

          {/* Schedule overview */}
          {scheduled.length > 0 && (
            <div className="bp-section bp-section--alt">
              <p className="bp-section-eye">Overview</p>
              <h2 className="bp-section-title">All Scheduled Payments</h2>
              <div className="bp-history-wrap">
                <div className="bp-history-head" style={{ gridTemplateColumns: "1fr 120px 110px 110px 110px", minWidth: 560 }}>
                  {["Biller", "Frequency", "Next Run", "Amount", "Status"].map(h => (
                    <div key={h} className="bp-history-hcell">{h}</div>
                  ))}
                </div>
                {scheduled.map(s => (
                  <div key={s.scheduledPaymentId} className="bp-history-row"
                    style={{ gridTemplateColumns: "1fr 120px 110px 110px 110px", minWidth: 560 }}>
                    <div className="bp-history-cell" style={{ fontWeight: 600 }}>{s.billerName}</div>
                    <div className="bp-history-cell" style={{ fontSize: 11, color: "var(--bp-sub)" }}>{s.frequency}</div>
                    <div className="bp-history-cell" style={{ fontSize: 11, color: "var(--bp-sub)" }}>{fmtDate(s.nextExecutionDate)}</div>
                    <div className="bp-history-cell" style={{ fontWeight: 700 }}>{fmtAmt(s.amount)}</div>
                    <div className="bp-history-cell"><StatusBadge status={s.status} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Smart tips */}
          <div className="bp-pulse-grid">
            {[
              { tag: "Chase Model",    title: "AutoPay eliminates missed payments",         body: "Turn variable bills into predictable outflows. Set it once — never worry about due dates again." },
              { tag: "Goldman Model",  title: "Pay more than the minimum on loans",        body: "On loan EMIs, paying above the minimum balance reduces total interest and shortens your repayment timeline." },
              { tag: "Strategy",       title: "Audit schedules monthly",                   body: "Cancelled subscriptions often still have active AutoPay rules. Review your schedule register every 30 days." },
            ].map(t => (
              <div key={t.tag} className="bp-pulse-card">
                <p className="bp-pulse-tag">{t.tag}</p>
                <h3 className="bp-pulse-title">{t.title}</h3>
                <p className="bp-pulse-body">{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Marketing cards ── */}
      <div className="bp-mkt-grid">
        <div className="bp-mkt-card">
          <p className="bp-mkt-tag">AutoPay Hub</p>
          <h3 className="bp-mkt-title">Set-and-forget bill management.</h3>
          <p className="bp-mkt-body">Configure automatic payments for all recurring bills. Silverstone executes them on schedule — no action required.</p>
          <div className="bp-mkt-cta"><button className="bp-mkt-btn" onClick={() => setActiveTab("schedule")}>Set Up AutoPay</button></div>
        </div>
        <div className="bp-mkt-card bp-mkt-card--dark">
          <p className="bp-mkt-tag">Subscription Manager</p>
          <h3 className="bp-mkt-title">Track every recurring charge.</h3>
          <p className="bp-mkt-body">See all your OTT, telecom, and cloud subscriptions in one view. Identify unused ones and eliminate the financial drain.</p>
          <div className="bp-mkt-cta">
            <button className="bp-mkt-btn" onClick={() => { setCatFilter("SUBSCRIPTION"); setActiveTab("pay"); }}>
              View Subscriptions
            </button>
          </div>
        </div>
        <div className="bp-mkt-card">
          <p className="bp-mkt-tag">Cashback Rewards</p>
          <h3 className="bp-mkt-title">Earn on every bill payment.</h3>
          <p className="bp-mkt-body">Silverstone Premier members earn 2% cashback on all bill payments processed through the payment suite.</p>
          <div className="bp-mkt-cta"><button className="bp-mkt-btn" onClick={() => navigate("/rewards")}>Earn Points</button></div>
        </div>
      </div>

      {/* ── Upgrade banner ── */}
      <div className="bp-upgrade">
        <div>
          <p className="bp-upgrade-label">Premier Membership</p>
          <h2 className="bp-upgrade-title">Earn 2% cashback on all bill payments with Premier Checking.</h2>
        </div>
        <div className="bp-upgrade-btns">
          <button className="bp-upgrade-btn" onClick={() => navigate("/premier")}>Upgrade Account</button>
          <button className="bp-upgrade-btn ghost" onClick={() => navigate("/rewards")}>View Benefits</button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
