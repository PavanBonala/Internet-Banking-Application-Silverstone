// REBUILT — Loans · Silverstone Debt Management Hub
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from "recharts";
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
  const ct = response.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await response.json() : await response.text();
  if (!response.ok) throw new Error(typeof data === "string" ? data : data?.message || "Request failed");
  return data;
}

const toNum = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const fmtINR = (v) =>
  `\u20b9${toNum(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "\u2014";
const daysFromNow = (d) => d ? Math.ceil((new Date(d) - new Date()) / 86400000) : null;

function calcEmi(principal, annualRate, tenureMonths) {
  if (!principal || !annualRate || !tenureMonths) return 0;
  const r = annualRate / 12 / 100;
  const n = tenureMonths;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

function generateAmortization(principal, annualRate, tenureMonths) {
  const r = annualRate / 12 / 100;
  const emi = calcEmi(principal, annualRate, tenureMonths);
  let balance = principal;
  const rows = [];
  const base = new Date();
  for (let i = 1; i <= tenureMonths; i++) {
    const interest = balance * r;
    const principalPart = emi - interest;
    balance = Math.max(0, balance - principalPart);
    const due = new Date(base);
    due.setMonth(due.getMonth() + i);
    rows.push({ n: i, due: due.toISOString().split("T")[0], principal: principalPart, interest, emi, balance });
  }
  return rows;
}

const LOAN_SVG = {
  PERSONAL:               "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  HOME:                   "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  AUTO:                   "M7 17a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4zM1 11l2-6h18l2 6M1 11h22M5 11V7m14 4V7",
  BUSINESS:               "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0H5m-2 0h2m4-8h2m-2 4h2m4-4h2m-2 4h2",
  EDUCATION:              "M12 14l9-5-9-5-9 5 9 5zm0 0v6m-4-3.5l4 2 4-2",
  MORTGAGE:               "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  COMMERCIAL_REAL_ESTATE: "M3 21h18M3 10h18M3 7l9-4 9 4M4 10h2v11H4zm7 0h2v11h-2zm7 0h2v11h-2z",
  SBA:                    "M2 20h20M4 20V10M8 20V10M12 20V10M16 20V10M20 20V10M2 10l10-8 10 8",
  LINE_OF_CREDIT:         "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
};

function LoanIcon({ type, size = 20 }) {
  const d = LOAN_SVG[type] || LOAN_SVG.PERSONAL;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const LOAN_TYPE_META = {
  PERSONAL:               { label: "Personal Loan",   color: "#f59e0b" },
  HOME:                   { label: "Home Loan",        color: "#10b981" },
  AUTO:                   { label: "Auto Loan",        color: "#3b82f6" },
  BUSINESS:               { label: "Business Loan",   color: "#8b5cf6" },
  EDUCATION:              { label: "Education Loan",  color: "#ec4899" },
  MORTGAGE:               { label: "Mortgage",         color: "#06b6d4" },
  COMMERCIAL_REAL_ESTATE: { label: "Commercial RE",   color: "#f97316" },
  SBA:                    { label: "SBA Loan",         color: "#84cc16" },
  LINE_OF_CREDIT:         { label: "Line of Credit",  color: "#a78bfa" },
};

const STATUS_META = {
  APPLIED:      { label: "Applied",      color: "#fbbf24", bg: "rgba(251,191,36,0.1)"  },
  UNDER_REVIEW: { label: "Under Review", color: "#60a5fa", bg: "rgba(96,165,250,0.1)"  },
  APPROVED:     { label: "Approved",     color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  REJECTED:     { label: "Rejected",     color: "#f87171", bg: "rgba(248,113,113,0.1)" },
  ACTIVE:       { label: "Active",       color: "#4ade80", bg: "rgba(74,222,128,0.1)"  },
  CLOSED:       { label: "Closed",       color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
  DEFAULTED:    { label: "Defaulted",    color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
};

function creditGrade(score) {
  if (score >= 800) return { grade: "Excellent", color: "#4ade80" };
  if (score >= 740) return { grade: "Very Good", color: "#34d399" };
  if (score >= 670) return { grade: "Good",      color: "#fbbf24" };
  if (score >= 580) return { grade: "Fair",      color: "#f97316" };
  return { grade: "Poor", color: "#f87171" };
}

const LN_CSS = `
[data-pub-theme="dark"] .ln-shell{--ln-bg:#07090f;--ln-card:#111827;--ln-card2:#0d1220;--ln-border:rgba(255,255,255,0.07);--ln-text:#e2e8f0;--ln-sub:#64748b;--ln-label:#94a3b8;--ln-accent:#f59e0b;--ln-green:#4ade80;--ln-red:#f87171;--ln-blue:#60a5fa;--ln-hover:rgba(255,255,255,0.03);--ln-input-bg:#0d1220;--ln-input-border:rgba(255,255,255,0.1);--ln-range-track:rgba(255,255,255,0.08);}
[data-pub-theme="light"] .ln-shell,.ln-shell{--ln-bg:#f5f7fa;--ln-card:#fff;--ln-card2:#fafbfc;--ln-border:#e4e8ef;--ln-text:#111827;--ln-sub:#6b7280;--ln-label:#4b5563;--ln-accent:#d97706;--ln-green:#16a34a;--ln-red:#dc2626;--ln-blue:#2563eb;--ln-hover:#f8f9fb;--ln-input-bg:#fafbfc;--ln-input-border:#d1d5db;--ln-range-track:#d1d5db;}
.ln-shell{background:var(--ln-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--ln-text);font-size:14px;}
.ln-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.ln-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 70% 40%,rgba(245,158,11,0.10) 0%,transparent 55%),radial-gradient(ellipse at 10% 80%,rgba(217,119,6,0.07) 0%,transparent 50%);background-image:linear-gradient(rgba(255,255,255,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.018) 1px,transparent 1px);background-size:32px 32px;pointer-events:none;}
.ln-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#f59e0b 0%,transparent 70%);z-index:2;}
.ln-hero>*{position:relative;z-index:1;}
.ln-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.ln-hero-eye::before{content:'';display:inline-block;width:20px;height:1.5px;background:#f59e0b;flex-shrink:0;}
.ln-hero-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:38px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.04em;line-height:1.1;}
.ln-hero-sub{font-size:13px;color:rgba(255,255,255,0.42);margin:0 0 32px;max-width:580px;line-height:1.7;}
.ln-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.ln-hero-stat{display:flex;flex-direction:column;}
.ln-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.ln-hero-stat-val--accent{color:#fcd34d;}
.ln-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.ln-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.ln-hero-btn{padding:10px 24px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.ln-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.ln-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.ln-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.ln-hero{padding:28px 20px 24px;}.ln-hero-title{font-size:26px;}.ln-hero-stats{gap:20px;}.ln-hero-stat-val{font-size:20px;}}
.ln-tabs{background:#000;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;padding:0 56px;position:sticky;top:0;z-index:40;overflow-x:auto;}
.ln-tab{padding:16px 20px;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.38);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;transition:all 0.15s;white-space:nowrap;font-family:inherit;}
.ln-tab:hover{color:rgba(255,255,255,0.7);}
.ln-tab.active{color:#fff;border-bottom-color:#f59e0b;}
@media(max-width:768px){.ln-tabs{padding:0 12px;}.ln-tab{padding:14px 12px;font-size:9px;}}
.ln-section{padding:48px 56px;}
.ln-section,.ln-section--alt{background-image:linear-gradient(rgba(0,0,0,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.02) 1px,transparent 1px);background-size:32px 32px;}
[data-pub-theme="dark"] .ln-section,[data-pub-theme="dark"] .ln-section--alt{background-image:linear-gradient(rgba(255,255,255,0.016) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.016) 1px,transparent 1px);}
.ln-section--alt{background:var(--ln-card2);}
.ln-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--ln-sub);margin-bottom:8px;}
.ln-section-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--ln-text);margin:0 0 6px;letter-spacing:-0.03em;}
.ln-section-sub{font-size:13px;color:var(--ln-sub);margin:0 0 28px;line-height:1.65;}
@media(max-width:768px){.ln-section{padding:28px 18px;}}
.ln-msg{padding:12px 16px;font-size:13px;font-weight:600;border:1.5px solid;margin-bottom:16px;}
.ln-msg--ok{border-color:rgba(16,185,129,0.3);background:rgba(16,185,129,0.06);color:var(--ln-green);}
.ln-msg--err{border-color:rgba(220,38,38,0.3);background:rgba(220,38,38,0.06);color:var(--ln-red);}
.ln-summary-strip{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--ln-border);border-bottom:1px solid var(--ln-border);margin-bottom:40px;}
.ln-summary-cell{padding:22px 20px;border-right:1px solid var(--ln-border);display:flex;flex-direction:column;gap:4px;}
.ln-summary-cell:last-child{border-right:none;}
.ln-summary-cell-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ln-sub);}
.ln-summary-cell-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--ln-text);letter-spacing:-0.02em;}
.ln-summary-cell-val--accent{color:var(--ln-accent);}
.ln-summary-cell-val--red{color:var(--ln-red);}
.ln-summary-cell-val--green{color:var(--ln-green);}
@media(max-width:700px){.ln-summary-strip{grid-template-columns:1fr 1fr;}.ln-summary-cell{border-bottom:1px solid var(--ln-border);}}
.ln-cards-grid{display:flex;flex-direction:column;gap:16px;margin-bottom:40px;}
.ln-card{background:var(--ln-card);border:1.5px solid var(--ln-border);overflow:hidden;transition:border-color 0.15s;}
.ln-card:hover{border-color:var(--ln-accent);}
.ln-card--inactive{opacity:0.6;}
.ln-card-head{padding:18px 20px;display:flex;align-items:center;gap:16px;cursor:pointer;flex-wrap:wrap;}
.ln-card-type-icon{display:flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(0,0,0,0.06);border:1px solid rgba(0,0,0,0.08);flex-shrink:0;color:var(--ln-text);}
[data-pub-theme="dark"] .ln-card-type-icon{background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.08);}
.ln-card-left{flex:1;min-width:0;}
.ln-card-type{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ln-label);}
.ln-card-amount{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--ln-text);letter-spacing:-0.02em;}
.ln-card-meta{font-size:12px;color:var(--ln-sub);}
.ln-card-right{display:flex;align-items:center;gap:20px;flex-shrink:0;}
.ln-card-emi-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--ln-text);}
.ln-card-emi-lbl{font-size:10px;color:var(--ln-sub);}
.ln-card-badge{font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:3px 10px;border-radius:99px;}
.ln-card-chevron{color:var(--ln-sub);transition:transform 0.2s;flex-shrink:0;}
.ln-card-chevron--open{transform:rotate(180deg);}
.ln-alert-ribbon{display:flex;align-items:center;gap:8px;padding:7px 20px;font-size:11px;font-weight:600;border-bottom:1px solid var(--ln-border);}
.ln-alert-ribbon--due{background:rgba(248,113,113,0.07);color:var(--ln-red);}
.ln-alert-ribbon--soon{background:rgba(251,191,36,0.07);color:var(--ln-accent);}
.ln-alert-ribbon--ok{background:rgba(74,222,128,0.06);color:var(--ln-green);}
.ln-alert-ribbon-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex-shrink:0;}
.ln-card-body{border-top:1px solid var(--ln-border);padding:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
@media(max-width:700px){.ln-card-body{grid-template-columns:1fr 1fr;}}
.ln-detail-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--ln-label);margin-bottom:3px;}
.ln-detail-val{font-size:13px;font-weight:600;color:var(--ln-text);}
.ln-progress-wrap{grid-column:1/-1;margin-top:8px;}
.ln-progress-row{display:flex;justify-content:space-between;font-size:10px;color:var(--ln-sub);margin-bottom:6px;}
.ln-progress-track{height:6px;background:var(--ln-border);overflow:hidden;}
.ln-progress-fill{height:6px;background:linear-gradient(90deg,var(--ln-green),var(--ln-accent));transition:width 0.4s;}
.ln-actions-row{grid-column:1/-1;border-top:1px solid var(--ln-border);padding-top:16px;margin-top:4px;display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start;}
.ln-repay-input{padding:10px 14px;border:1.5px solid var(--ln-input-border);background:var(--ln-input-bg);color:var(--ln-text);font-size:13px;font-family:inherit;outline:none;width:180px;}
.ln-repay-input:focus{border-color:var(--ln-accent);}
.ln-repay-btn{padding:10px 18px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid;cursor:pointer;font-family:inherit;transition:all 0.15s;}
.ln-repay-btn--emi{border-color:var(--ln-accent);color:var(--ln-accent);background:transparent;}
.ln-repay-btn--emi:hover:not(:disabled){background:var(--ln-accent);color:#fff;}
.ln-repay-btn--pre{border-color:var(--ln-green);color:var(--ln-green);background:transparent;}
.ln-repay-btn--pre:hover:not(:disabled){background:var(--ln-green);color:#fff;}
.ln-repay-btn:disabled{opacity:0.4;cursor:not-allowed;}
.ln-prepay-tag{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--ln-green);border:1px solid rgba(74,222,128,0.3);padding:2px 7px;align-self:center;}
.ln-repay-toggle{font-size:11px;color:var(--ln-sub);cursor:pointer;background:none;border:none;font-family:inherit;padding:0;display:flex;align-items:center;gap:6px;}
.ln-repay-toggle:hover{color:var(--ln-text);}
.ln-schedule-btn{padding:8px 16px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid var(--ln-input-border);color:var(--ln-sub);background:transparent;cursor:pointer;font-family:inherit;transition:all 0.12s;}
.ln-schedule-btn:hover{border-color:var(--ln-accent);color:var(--ln-accent);}
.ln-schedule-table-wrap{grid-column:1/-1;margin-top:8px;max-height:220px;overflow-y:auto;}
.ln-table{width:100%;border-collapse:collapse;}
.ln-table th{padding:8px 12px;text-align:left;font-size:8px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--ln-label);background:var(--ln-card2);border-bottom:1px solid var(--ln-border);position:sticky;top:0;z-index:1;}
.ln-table td{padding:9px 12px;border-bottom:1px solid var(--ln-border);font-size:12px;color:var(--ln-text);}
.ln-table tr:last-child td{border-bottom:none;}
.ln-table tr:hover td{background:var(--ln-hover);}
.ln-apply-layout{display:grid;grid-template-columns:1fr 340px;gap:40px;align-items:start;}
@media(max-width:960px){.ln-apply-layout{grid-template-columns:1fr;}}
.ln-product-picker{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:24px;}
@media(max-width:900px){.ln-product-picker{grid-template-columns:1fr 1fr;}}
.ln-product-card{padding:14px 16px;border:1.5px solid var(--ln-border);background:var(--ln-card);cursor:pointer;transition:all 0.12s;display:flex;flex-direction:column;gap:4px;}
.ln-product-card:hover{border-color:var(--ln-accent);}
.ln-product-card.selected{border-color:var(--ln-accent);background:rgba(245,158,11,0.04);}
.ln-product-card-icon{display:flex;align-items:center;justify-content:center;width:34px;height:34px;background:rgba(0,0,0,0.05);border:1px solid rgba(0,0,0,0.07);color:var(--ln-text);margin-bottom:4px;}
[data-pub-theme="dark"] .ln-product-card-icon{background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.07);}
.ln-product-card-name{font-size:11px;font-weight:700;color:var(--ln-text);}
.ln-product-card-rate{font-size:10px;color:var(--ln-accent);font-weight:700;}
.ln-product-card-range{font-size:10px;color:var(--ln-sub);}
.ln-field{display:flex;flex-direction:column;gap:6px;margin-bottom:18px;}
.ln-lbl{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--ln-label);}
.ln-required{color:var(--ln-red);}
.ln-input,.ln-select,.ln-textarea{padding:12px 14px;border:1.5px solid var(--ln-input-border);background:var(--ln-input-bg);color:var(--ln-text);font-size:13px;font-family:inherit;outline:none;transition:border-color 0.15s;width:100%;box-sizing:border-box;border-radius:0;}
.ln-input:focus,.ln-select:focus,.ln-textarea:focus{border-color:var(--ln-accent);}
.ln-input::placeholder{color:var(--ln-sub);}
.ln-textarea{resize:vertical;min-height:64px;}
.ln-amt-wrap{display:flex;border:1.5px solid var(--ln-input-border);background:var(--ln-input-bg);transition:border-color 0.15s;}
.ln-amt-wrap:focus-within{border-color:var(--ln-accent);}
.ln-amt-prefix{padding:12px 14px;background:var(--ln-card2);border-right:1.5px solid var(--ln-input-border);font-size:10px;font-weight:800;color:var(--ln-label);display:flex;align-items:center;}
.ln-amt-wrap .ln-input{border:none;background:transparent;}
.ln-hint{font-size:11px;color:var(--ln-sub);margin-top:3px;line-height:1.5;}
.ln-submit{padding:13px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;background:var(--ln-accent);color:#fff;border:1.5px solid var(--ln-accent);cursor:pointer;transition:opacity 0.15s;font-family:inherit;width:100%;}
.ln-submit:hover:not(:disabled){opacity:0.85;}
.ln-submit:disabled{opacity:0.4;cursor:not-allowed;}
.ln-preview-panel{background:var(--ln-card);border:1.5px solid var(--ln-border);padding:24px;position:sticky;top:80px;}
.ln-preview-title{font-size:13px;font-weight:800;color:var(--ln-text);margin:0 0 16px;}
.ln-preview-row{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--ln-border);font-size:13px;}
.ln-preview-lbl{color:var(--ln-sub);}
.ln-preview-val{font-weight:700;color:var(--ln-text);}
.ln-preview-emi{font-family:"Plus Jakarta Sans",sans-serif;font-size:30px;font-weight:800;color:var(--ln-accent);margin-top:14px;}
.ln-preview-emi-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ln-label);margin-bottom:4px;}
.ln-credit-box{display:flex;align-items:center;gap:12px;padding:10px 14px;border:1.5px solid var(--ln-border);background:var(--ln-card2);margin-top:14px;}
.ln-catalog-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--ln-border);}
@media(max-width:900px){.ln-catalog-grid{grid-template-columns:1fr 1fr;}}
@media(max-width:600px){.ln-catalog-grid{grid-template-columns:1fr;}}
.ln-catalog-card{padding:30px 24px;border-right:1px solid var(--ln-border);border-bottom:1px solid var(--ln-border);display:flex;flex-direction:column;gap:8px;background:var(--ln-card);}
.ln-catalog-card:nth-child(3n){border-right:none;}
.ln-catalog-icon{display:flex;align-items:center;justify-content:center;width:44px;height:44px;background:rgba(0,0,0,0.05);border:1px solid rgba(0,0,0,0.08);color:var(--ln-text);margin-bottom:4px;}
[data-pub-theme="dark"] .ln-catalog-icon{background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.08);}
.ln-catalog-type{font-size:9px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:var(--ln-sub);}
.ln-catalog-name{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--ln-text);line-height:1.3;}
.ln-catalog-rate{font-size:22px;font-weight:800;font-family:"Plus Jakarta Sans",sans-serif;}
.ln-catalog-desc{font-size:12px;color:var(--ln-sub);line-height:1.6;flex:1;}
.ln-catalog-range{font-size:11px;color:var(--ln-label);}
.ln-catalog-btn{margin-top:12px;padding:9px 18px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid var(--ln-input-border);background:transparent;color:var(--ln-sub);cursor:pointer;transition:all 0.12s;font-family:inherit;align-self:flex-start;}
.ln-catalog-btn:hover{border-color:var(--ln-accent);color:var(--ln-accent);}
.ln-calc-layout{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start;}
@media(max-width:900px){.ln-calc-layout{grid-template-columns:1fr;}}
.ln-calc-panel{background:var(--ln-card);border:1.5px solid var(--ln-border);padding:24px;}
.ln-calc-panel-title{font-size:14px;font-weight:800;color:var(--ln-text);margin:0 0 18px;}
.ln-slider-wrap{margin-bottom:18px;}
.ln-slider-label-row{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;}
.ln-slider-lbl{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--ln-label);}
.ln-slider-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--ln-accent);}
.ln-slider-track{position:relative;height:4px;background:var(--ln-range-track);margin:4px 0 12px;}
.ln-slider-fill{position:absolute;left:0;height:100%;background:var(--ln-accent);pointer-events:none;}
.ln-range{width:100%;cursor:pointer;-webkit-appearance:none;appearance:none;height:4px;background:transparent;position:relative;z-index:2;margin:0;}
.ln-range::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:var(--ln-accent);border:2px solid var(--ln-bg);cursor:pointer;box-shadow:0 0 0 3px var(--ln-card);}
.ln-range::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:var(--ln-accent);border:2px solid var(--ln-bg);cursor:pointer;}
.ln-calc-result{padding:16px;border:1.5px solid var(--ln-border);background:var(--ln-card2);margin-top:16px;}
.ln-calc-result-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ln-label);margin-bottom:6px;}
.ln-calc-result-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:32px;font-weight:800;color:var(--ln-accent);}
.ln-calc-result-sub{font-size:12px;color:var(--ln-sub);margin-top:4px;}
.ln-what-if{background:var(--ln-card2);border:1.5px solid var(--ln-border);padding:20px;margin-top:24px;}
.ln-what-if-title{font-size:13px;font-weight:700;color:var(--ln-text);margin:0 0 12px;}
.ln-what-if-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--ln-border);font-size:12px;}
.ln-what-if-row:last-child{border-bottom:none;}
.ln-what-if-lbl{color:var(--ln-sub);}
.ln-what-if-val{font-weight:700;color:var(--ln-text);}
.ln-what-if-val--good{color:var(--ln-green);}
.ln-amort-wrap{max-height:320px;overflow-y:auto;border:1.5px solid var(--ln-border);}
.ln-credit-gauge-wrap{display:flex;align-items:center;gap:32px;padding:24px;background:var(--ln-card);border:1.5px solid var(--ln-border);margin-bottom:28px;flex-wrap:wrap;}
.ln-credit-gauge{position:relative;width:120px;height:120px;flex-shrink:0;}
.ln-credit-gauge-track{fill:none;stroke:var(--ln-border);stroke-width:10;}
.ln-credit-gauge-fill{fill:none;stroke-width:10;stroke-linecap:round;transition:stroke-dashoffset 0.6s ease;}
.ln-credit-gauge-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:900;fill:var(--ln-text);}
.ln-credit-gauge-lbl{font-size:10px;fill:var(--ln-sub);}
.ln-credit-details{flex:1;min-width:200px;}
.ln-credit-row2{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--ln-border);font-size:13px;}
.ln-credit-row2:last-child{border-bottom:none;}
.ln-credit-row2-lbl{color:var(--ln-sub);}
.ln-credit-row2-val{font-weight:700;color:var(--ln-text);}
.ln-chart-wrap{border:1.5px solid var(--ln-border);background:var(--ln-card);padding:20px;margin-bottom:28px;}
.ln-chart-title{font-size:14px;font-weight:800;color:var(--ln-text);margin:0 0 4px;}
.ln-chart-sub{font-size:12px;color:var(--ln-sub);margin:0 0 16px;}
.ln-empty{text-align:center;padding:52px 24px;background:var(--ln-card);border:1.5px solid var(--ln-border);}
.ln-empty-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;margin-bottom:8px;color:var(--ln-text);}
.ln-empty-sub{font-size:13px;color:var(--ln-sub);margin-bottom:20px;line-height:1.6;max-width:360px;margin-left:auto;margin-right:auto;}
.ln-empty-btn{padding:12px 28px;background:var(--ln-accent);color:#fff;border:none;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;font-family:inherit;}
.ln-mkt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--ln-border);}
@media(max-width:900px){.ln-mkt-grid{grid-template-columns:1fr;}}
.ln-mkt-card{padding:35px 28px;border-right:1px solid var(--ln-border);border-bottom:1px solid var(--ln-border);display:flex;flex-direction:column;background:var(--ln-card);}
.ln-mkt-card:last-child{border-right:none;}
.ln-mkt-card--dark{background:#000!important;}
.ln-mkt-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--ln-sub);margin-bottom:10px;}
.ln-mkt-card--dark .ln-mkt-tag{color:rgba(255,255,255,0.35);}
.ln-mkt-title{font-size:16px;font-weight:700;color:var(--ln-text);margin-bottom:10px;line-height:1.35;}
.ln-mkt-card--dark .ln-mkt-title{color:#fff;}
.ln-mkt-body{font-size:13px;color:var(--ln-sub);line-height:1.6;flex:1;}
.ln-mkt-card--dark .ln-mkt-body{color:rgba(255,255,255,0.4);}
.ln-mkt-cta{margin-top:20px;}
.ln-mkt-btn{padding:10px 22px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:1.5px solid var(--ln-border);color:var(--ln-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.ln-mkt-card--dark .ln-mkt-btn{border-color:rgba(255,255,255,0.2);color:rgba(255,255,255,0.5);}
.ln-mkt-btn:hover{background:var(--ln-accent);border-color:var(--ln-accent);color:#fff;}
.ln-upgrade{background:#000;color:#fff;padding:40px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.ln-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.ln-upgrade-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.02em;}
.ln-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.ln-upgrade-btn{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;font-family:inherit;}
.ln-upgrade-btn:hover{background:transparent;color:#fff;}
.ln-upgrade-btn.ghost{background:transparent;color:#fff;}
.ln-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.ln-upgrade{padding:28px 20px;}}
@keyframes lnUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.ln-fadein{animation:lnUp 0.3s ease forwards;}
`;

/* ═══════════════════════════ LOAN CARD ═══════════════════════════ */
function LoanCard({ loan, onRepay, loading }) {
  const [open, setOpen] = useState(false);
  const [showRepay, setShowRepay] = useState(false);
  const [repayAmount, setRepayAmount] = useState("");
  const [isPrepay, setIsPrepay] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState(null);

  const sm = STATUS_META[String(loan.status || "").toUpperCase()] || STATUS_META.APPLIED;
  const meta = LOAN_TYPE_META[String(loan.loanType || "")] || { label: loan.loanType, color: "#f59e0b" };
  const isActive = ["ACTIVE", "APPROVED"].includes(String(loan.status || "").toUpperCase());

  const totalPrincipalPaid = useMemo(() => (history || []).reduce((s, r) => s + toNum(r.principalComponent), 0), [history]);
  const outstanding = useMemo(() => Math.max(0, toNum(loan.approvedAmount) - totalPrincipalPaid), [loan.approvedAmount, totalPrincipalPaid]);
  const paidPct = useMemo(() => {
    const a = toNum(loan.approvedAmount);
    return a ? Math.min(100, Math.round((totalPrincipalPaid / a) * 100)) : 0;
  }, [loan.approvedAmount, totalPrincipalPaid]);

  const daysLeft = daysFromNow(loan.dueDate);
  const overdue = daysLeft !== null && daysLeft < 0;
  const dueSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;

  const loadHistory = useCallback(async () => {
    try {
      const data = await request(`/api/loans/${loan.loanId}/schedule`);
      setHistory(Array.isArray(data) ? data : []);
    } catch { setHistory([]); }
  }, [loan.loanId]);

  const handleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next && history === null) loadHistory();
  };

  const emiAmount = toNum(loan.emiAmount);

  return (
    <div className={`ln-card${!isActive ? " ln-card--inactive" : ""}`}>
      {isActive && (
        overdue
          ? <div className="ln-alert-ribbon ln-alert-ribbon--due"><span className="ln-alert-ribbon-dot" />EMI overdue by {Math.abs(daysLeft)} day{Math.abs(daysLeft) !== 1 ? "s" : ""} \u2014 {fmtDate(loan.dueDate)}. Pay now to avoid default.</div>
          : dueSoon
            ? <div className="ln-alert-ribbon ln-alert-ribbon--soon"><span className="ln-alert-ribbon-dot" />EMI due in {daysLeft} day{daysLeft !== 1 ? "s" : ""} \u2014 {fmtDate(loan.dueDate)}.</div>
            : daysLeft !== null && <div className="ln-alert-ribbon ln-alert-ribbon--ok"><span className="ln-alert-ribbon-dot" />Next payment: {fmtDate(loan.dueDate)} ({daysLeft} days).</div>
      )}

      <div className="ln-card-head" onClick={handleOpen} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && handleOpen()}>
        <span className="ln-card-type-icon"><LoanIcon type={String(loan.loanType || "")} size={22} /></span>
        <div className="ln-card-left">
          <div className="ln-card-type">{meta.label}</div>
          <div className="ln-card-amount">{fmtINR(loan.approvedAmount)}</div>
          <div className="ln-card-meta">@ {loan.interestRate}% p.a. &middot; {loan.tenureMonths}m</div>
        </div>
        <div className="ln-card-right">
          <div>
            <div className="ln-card-emi-lbl">Monthly EMI</div>
            <div className="ln-card-emi-val">{fmtINR(emiAmount)}</div>
          </div>
          <span className="ln-card-badge" style={{ background: sm.bg, color: sm.color }}>{sm.label}</span>
          <svg className={`ln-card-chevron${open ? " ln-card-chevron--open" : ""}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>

      {open && (
        <div className="ln-fadein">
          <div className="ln-card-body">
            {[
              { lbl: "Loan ID",        val: `#${loan.loanId}` },
              { lbl: "Applied Amount", val: fmtINR(loan.requestedAmount) },
              { lbl: "Interest Rate",  val: `${loan.interestRate}% p.a.` },
              { lbl: "Tenure",         val: `${loan.tenureMonths} months` },
              { lbl: "Applied On",     val: fmtDate(loan.applicationDate) },
              { lbl: "Disbursed On",   val: fmtDate(loan.disbursementDate) },
              { lbl: "Due Date",       val: fmtDate(loan.dueDate) },
              { lbl: "Principal Paid", val: fmtINR(totalPrincipalPaid) },
              { lbl: "Outstanding",    val: fmtINR(outstanding) },
              ...(loan.purpose  ? [{ lbl: "Purpose",  val: loan.purpose  }] : []),
              ...(loan.remarks  ? [{ lbl: "Remarks",  val: loan.remarks  }] : []),
            ].map(({ lbl, val }) => (
              <div key={lbl}><div className="ln-detail-lbl">{lbl}</div><div className="ln-detail-val">{val}</div></div>
            ))}

            <div className="ln-progress-wrap">
              <div className="ln-progress-row"><span>Repaid: {paidPct}%</span><span>Outstanding: {fmtINR(outstanding)}</span></div>
              <div className="ln-progress-track"><div className="ln-progress-fill" style={{ width: `${paidPct}%` }} /></div>
            </div>

            <div style={{ gridColumn: "1/-1" }}>
              <button className="ln-schedule-btn" onClick={() => { setShowHistory((s) => !s); if (!showHistory && history === null) loadHistory(); }}>
                {showHistory ? "\u25b2 Hide Payment History" : "\u25bc View Payment History"}
              </button>
              {showHistory && history && (
                history.length > 0 ? (
                  <div className="ln-schedule-table-wrap" style={{ marginTop: 10 }}>
                    <table className="ln-table">
                      <thead><tr><th>Ref</th><th>Date</th><th>Amount</th><th>Principal</th><th>Interest</th><th>Status</th></tr></thead>
                      <tbody>
                        {history.map((r, i) => (
                          <tr key={r.referenceId || i}>
                            <td style={{ fontFamily: "monospace", fontSize: 11 }}>{r.referenceId || "\u2014"}</td>
                            <td>{fmtDate(r.paymentDate)}</td>
                            <td>{fmtINR(r.amountPaid)}</td>
                            <td style={{ color: "var(--ln-green)", fontWeight: 600 }}>{fmtINR(r.principalComponent)}</td>
                            <td style={{ color: "var(--ln-accent)" }}>{fmtINR(r.interestComponent)}</td>
                            <td style={{ fontSize: 9, fontWeight: 800 }}>{r.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <p style={{ fontSize: 12, color: "var(--ln-sub)", marginTop: 8 }}>No repayments recorded yet.</p>
              )}
            </div>

            {isActive && (
              <div className="ln-actions-row">
                <button className="ln-repay-toggle" onClick={() => setShowRepay((s) => !s)}>
                  <span>&#9654;</span> {showRepay ? "Cancel" : "Make a Payment"}
                </button>
                {showRepay && (
                  <div style={{ width: "100%" }}>
                    <label style={{ fontSize: 12, color: "var(--ln-sub)", display: "flex", alignItems: "center", gap: 6, cursor: "pointer", marginBottom: 10 }}>
                      <input type="checkbox" checked={isPrepay} onChange={(e) => setIsPrepay(e.target.checked)} />
                      Apply toward Principal only (Prepayment)
                      {isPrepay && <span className="ln-prepay-tag">PREPAYMENT</span>}
                    </label>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
                      <input className="ln-repay-input" type="number" min="1"
                        placeholder={`Amount (EMI: ${fmtINR(emiAmount)})`}
                        value={repayAmount} onChange={(e) => setRepayAmount(e.target.value)} />
                      <button className="ln-repay-btn ln-repay-btn--emi" disabled={loading || !repayAmount}
                        onClick={() => { onRepay(loan.loanId, Number(repayAmount), isPrepay ? "PREPAYMENT \u2014 apply toward principal" : undefined); setRepayAmount(""); setShowRepay(false); loadHistory(); }}>
                        {isPrepay ? "Prepay Principal" : "Pay Amount"}
                      </button>
                      <button className="ln-repay-btn ln-repay-btn--emi" disabled={loading}
                        onClick={() => { onRepay(loan.loanId, emiAmount, "Regular EMI payment"); setRepayAmount(""); setShowRepay(false); loadHistory(); }}>
                        Pay EMI ({fmtINR(emiAmount)})
                      </button>
                    </div>
                    {isPrepay && <p style={{ fontSize: 11, color: "var(--ln-green)", marginTop: 8 }}>Prepayments reduce your principal balance directly, saving interest over the remaining tenure.</p>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════ CREDIT GAUGE ═══════════════════════════ */
function CreditGauge({ score }) {
  const { grade, color } = creditGrade(score || 0);
  const pct = Math.min(1, Math.max(0, ((score || 0) - 300) / 550));
  const r = 50;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75;
  const offset = arc - pct * arc;
  return (
    <div className="ln-credit-gauge">
      <svg viewBox="0 0 120 120" width="120" height="120">
        <circle className="ln-credit-gauge-track" cx="60" cy="60" r={r} strokeDasharray={`${arc} ${circ}`} strokeDashoffset={-circ * 0.125} transform="rotate(-135 60 60)" />
        <circle className="ln-credit-gauge-fill" cx="60" cy="60" r={r} stroke={color} strokeDasharray={`${arc} ${circ}`} strokeDashoffset={offset + circ * 0.125} transform="rotate(-135 60 60)" />
        <text x="60" y="62" textAnchor="middle" className="ln-credit-gauge-val" dominantBaseline="middle">{score ?? "\u2014"}</text>
        <text x="60" y="80" textAnchor="middle" className="ln-credit-gauge-lbl">{grade}</text>
      </svg>
    </div>
  );
}

/* ═══════════════════════════ MAIN ═══════════════════════════ */
const INITIAL_FORM = { loanType: "PERSONAL", requestedAmount: "", tenureMonths: 36, purpose: "" };
const CALC_INIT = { principal: 500000, annualRate: 9.5, tenure: 60, extra: 0 };

export default function Loans({ customerId, onBack }) {
  const navigate = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };

  const [activeTab, setActiveTab] = useState("myloans");
  const [catalog, setCatalog] = useState([]);
  const [creditProfile, setCreditProfile] = useState(null);
  const [loans, setLoans] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [calc, setCalc] = useState(CALC_INIT);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "ok" });

  const showMsg = (text, type = "ok") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "ok" }), 8000); };
  const upd = (f, v) => setForm((p) => ({ ...p, [f]: v }));
  const updC = (f, v) => setCalc((p) => ({ ...p, [f]: v }));

  const loadData = useCallback(async () => {
    if (!customerId) return;
    const [catalogData, creditData, loanData] = await Promise.all([
      request("/api/loans/products"),
      request(`/api/loans/credit-profile/${customerId}`),
      request(`/api/loans/${customerId}`),
    ]);
    setCatalog(Array.isArray(catalogData) ? catalogData : []);
    setCreditProfile(creditData);
    setLoans(Array.isArray(loanData) ? loanData : []);
  }, [customerId]);

  useEffect(() => { loadData().catch((e) => showMsg(e.message, "err")); }, [loadData]);

  const applyForLoan = async () => {
    if (!form.requestedAmount || !form.tenureMonths) { showMsg("Amount and tenure are required.", "err"); return; }
    try {
      setLoading(true);
      const res = await request(`/api/loans/apply/${customerId}`, "POST", {
        loanType: form.loanType,
        requestedAmount: Number(form.requestedAmount),
        tenureMonths: Number(form.tenureMonths),
        purpose: form.purpose || null,
      });
      showMsg(`Application ${res.status}! Loan #${res.loanId}${res.status === "APPROVED" ? " \u2014 EMI " + fmtINR(res.emiAmount) : res.remarks ? " \u2014 " + res.remarks : ""}`, "ok");
      setForm(INITIAL_FORM); await loadData(); setActiveTab("myloans");
    } catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  const repayLoan = async (loanId, amount, note) => {
    try {
      setLoading(true);
      const res = await request(`/api/loans/${loanId}/repay`, "POST", { amountPaid: amount, note: note || "Dashboard payment" });
      showMsg(`Payment recorded: Ref ${res.referenceId} \u00b7 Principal: ${fmtINR(res.principalComponent)} \u00b7 Interest: ${fmtINR(res.interestComponent)}`, "ok");
      await loadData();
    } catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  /* ── derived ── */
  const activeLoans = useMemo(() => loans.filter((l) => ["ACTIVE", "APPROVED", "APPLIED", "UNDER_REVIEW"].includes(String(l.status || "").toUpperCase())), [loans]);
  const closedLoans = useMemo(() => loans.filter((l) => ["CLOSED", "REJECTED", "DEFAULTED"].includes(String(l.status || "").toUpperCase())), [loans]);
  const totalEmi = useMemo(() => activeLoans.filter((l) => ["ACTIVE", "APPROVED"].includes(String(l.status || "").toUpperCase())).reduce((s, l) => s + toNum(l.emiAmount), 0), [activeLoans]);
  const totalApproved = useMemo(() => activeLoans.filter((l) => toNum(l.approvedAmount) > 0).reduce((s, l) => s + toNum(l.approvedAmount), 0), [activeLoans]);

  const selectedProduct = useMemo(() => catalog.find((c) => c.loanType === form.loanType), [catalog, form.loanType]);
  const previewEmi = useMemo(() => {
    if (!form.requestedAmount || !form.tenureMonths || !selectedProduct) return 0;
    return calcEmi(toNum(form.requestedAmount), selectedProduct.indicativeRate, Number(form.tenureMonths));
  }, [form.requestedAmount, form.tenureMonths, selectedProduct]);
  const previewTotalPayable = useMemo(() => previewEmi * Number(form.tenureMonths), [previewEmi, form.tenureMonths]);
  const previewTotalInterest = useMemo(() => previewTotalPayable - toNum(form.requestedAmount), [previewTotalPayable, form.requestedAmount]);

  const calcEmiVal = useMemo(() => calcEmi(calc.principal, calc.annualRate, calc.tenure), [calc.principal, calc.annualRate, calc.tenure]);
  const calcTotalPayable = useMemo(() => calcEmiVal * calc.tenure, [calcEmiVal, calc.tenure]);
  const calcTotalInterest = useMemo(() => calcTotalPayable - calc.principal, [calcTotalPayable, calc.principal]);

  const whatIf = useMemo(() => {
    if (!calc.extra || calc.extra <= 0) return null;
    const r = calc.annualRate / 12 / 100;
    const newEmi = calcEmiVal + calc.extra;
    let bal = calc.principal, months = 0, totalInt = 0;
    while (bal > 0 && months < 1000) {
      const int = bal * r;
      totalInt += int;
      bal = Math.max(0, bal - (newEmi - int));
      months++;
    }
    return { newMonths: months, savedMonths: calc.tenure - months, savedInterest: calcTotalInterest - totalInt };
  }, [calc.extra, calc.annualRate, calc.tenure, calc.principal, calcEmiVal, calcTotalInterest]);

  const amortData = useMemo(() => {
    const rows = generateAmortization(calc.principal, calc.annualRate, calc.tenure);
    const step = Math.max(1, Math.floor(rows.length / 24));
    return rows.filter((_, i) => i % step === 0).map((r) => ({
      mo: `${r.n}m`, principal: Math.round(r.principal), interest: Math.round(r.interest), balance: Math.round(r.balance),
    }));
  }, [calc.principal, calc.annualRate, calc.tenure]);

  const amortTable = useMemo(() =>
    generateAmortization(toNum(form.requestedAmount) || calc.principal, selectedProduct?.indicativeRate || calc.annualRate, Number(form.tenureMonths) || calc.tenure).slice(0, 12),
    [form.requestedAmount, form.tenureMonths, selectedProduct, calc]);

  const { grade: cGrade, color: cColor } = creditGrade(creditProfile?.creditScore || 0);

  const eligibility = useMemo(() => {
    const s = creditProfile?.creditScore || 0;
    if (s >= 700) return { txt: "Auto-approval likely based on your credit profile.", color: "var(--ln-green)" };
    if (s >= 650) return { txt: "Manual review required. Approval possible.", color: "var(--ln-accent)" };
    return { txt: "Credit score may not meet threshold. Consider improving before applying.", color: "var(--ln-red)" };
  }, [creditProfile]);

  return (
    <div className="ln-shell">
      <style>{LN_CSS}</style>
      <Navbar activeTab="loans" onLogout={logout} />

      <section className="ln-hero">
        <p className="ln-hero-eye">Debt Management Hub</p>
        <h1 className="ln-hero-title">Loans &amp; Credit Suite</h1>
        <p className="ln-hero-sub">Monitor obligations, make payments, and simulate what-if scenarios &mdash; all in one transparent workspace.</p>
        <div className="ln-hero-stats">
          {[
            { val: creditProfile ? creditProfile.creditScore : "\u2014", lbl: `Credit Score (${cGrade})`, cls: "ln-hero-stat-val--accent" },
            { val: activeLoans.length,   lbl: "Active Loans",          cls: "" },
            { val: fmtINR(totalApproved), lbl: "Total Sanctioned",     cls: "" },
            { val: fmtINR(totalEmi),      lbl: "Monthly EMI Obligation", cls: "ln-hero-stat-val--accent" },
          ].map((s) => (
            <div key={s.lbl} className="ln-hero-stat">
              <div className={`ln-hero-stat-val ${s.cls}`}>{s.val}</div>
              <div className="ln-hero-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="ln-hero-actions">
          <button className="ln-hero-btn ln-hero-btn--solid" onClick={() => setActiveTab("apply")}>Apply for Loan</button>
          <button className={`ln-hero-btn${activeTab === "myloans"    ? " ln-hero-btn--solid" : ""}`} onClick={() => setActiveTab("myloans")}>My Loans</button>
          <button className={`ln-hero-btn${activeTab === "products"   ? " ln-hero-btn--solid" : ""}`} onClick={() => setActiveTab("products")}>Products</button>
          <button className={`ln-hero-btn${activeTab === "calculator" ? " ln-hero-btn--solid" : ""}`} onClick={() => setActiveTab("calculator")}>EMI Calculator</button>
          <button className={`ln-hero-btn${activeTab === "credit"     ? " ln-hero-btn--solid" : ""}`} onClick={() => setActiveTab("credit")}>Credit Profile</button>
        </div>
      </section>

      {msg.text && <div style={{ padding: "16px 56px 0" }}><div className={`ln-msg ln-msg--${msg.type} ln-fadein`}>{msg.text}</div></div>}

      <nav className="ln-tabs" role="tablist">
        {[{ id: "myloans", label: "My Loans" }, { id: "apply", label: "Apply" }, { id: "products", label: "Products" }, { id: "calculator", label: "EMI Calculator" }, { id: "credit", label: "Credit Profile" }].map((t) => (
          <button key={t.id} role="tab" aria-selected={activeTab === t.id}
            className={`ln-tab${activeTab === t.id ? " active" : ""}`} onClick={() => setActiveTab(t.id)}>{t.label}</button>
        ))}
      </nav>

      {/* MY LOANS */}
      {activeTab === "myloans" && (
        <section className="ln-section ln-fadein">
          <p className="ln-section-eye">Active Facilities</p>
          <h2 className="ln-section-title">My Loans</h2>
          <p className="ln-section-sub">{activeLoans.length > 0 ? `${activeLoans.length} active loan${activeLoans.length !== 1 ? "s" : ""} \u00b7 Sanctioned: ${fmtINR(totalApproved)} \u00b7 Monthly EMI: ${fmtINR(totalEmi)}` : "No active loans. Apply below."}</p>
          <div className="ln-summary-strip">
            {[
              { lbl: "Total Loans",  val: loans.length },
              { lbl: "Active",       val: activeLoans.length, cls: "ln-summary-cell-val--accent" },
              { lbl: "Monthly EMI",  val: fmtINR(totalEmi),   cls: "ln-summary-cell-val--red"    },
              { lbl: "Credit Score", val: creditProfile?.creditScore ?? "\u2014", cls: "ln-summary-cell-val--green" },
            ].map((c) => (
              <div key={c.lbl} className="ln-summary-cell">
                <div className="ln-summary-cell-lbl">{c.lbl}</div>
                <div className={`ln-summary-cell-val ${c.cls || ""}`}>{c.val}</div>
              </div>
            ))}
          </div>
          {activeLoans.length === 0 ? (
            <div className="ln-empty">
              <div className="ln-empty-title">No Active Loans</div>
              <p className="ln-empty-sub">Apply for a personal, home, auto or business loan with competitive rates and fast approvals.</p>
              <button className="ln-empty-btn" onClick={() => setActiveTab("apply")}>Apply Now &rarr;</button>
            </div>
          ) : (
            <div className="ln-cards-grid">{activeLoans.map((l) => <LoanCard key={l.loanId} loan={l} onRepay={repayLoan} loading={loading} />)}</div>
          )}
          {closedLoans.length > 0 && (
            <>
              <h3 style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontWeight: 700, fontSize: 16, margin: "32px 0 16px", color: "var(--ln-text)" }}>Closed &amp; Past Loans</h3>
              <div className="ln-cards-grid">{closedLoans.map((l) => <LoanCard key={l.loanId} loan={l} onRepay={repayLoan} loading={loading} />)}</div>
            </>
          )}
        </section>
      )}

      {/* APPLY */}
      {activeTab === "apply" && (
        <section className="ln-section ln-fadein">
          <p className="ln-section-eye">New Application</p>
          <h2 className="ln-section-title">Apply for a Loan</h2>
          <p className="ln-section-sub">Select a product, enter your requirements, and get an instant decision based on your credit profile.</p>
          <div className="ln-apply-layout">
            <div>
              <div className="ln-field">
                <div className="ln-lbl">Select Loan Type <span className="ln-required">*</span></div>
                <div className="ln-product-picker">
                  {catalog.map((c) => {
                    const m = LOAN_TYPE_META[c.loanType] || { label: c.title, color: "#f59e0b" };
                    return (
                      <div key={c.loanType} className={`ln-product-card${form.loanType === c.loanType ? " selected" : ""}`}
                        onClick={() => upd("loanType", c.loanType)} role="button" tabIndex={0}
                        onKeyDown={(e) => e.key === "Enter" && upd("loanType", c.loanType)}>
                        <div className="ln-product-card-icon"><LoanIcon type={c.loanType} size={18} /></div>
                        <div className="ln-product-card-name">{m.label}</div>
                        <div className="ln-product-card-rate">{c.indicativeRate}% p.a.</div>
                        <div className="ln-product-card-range">{fmtINR(c.minAmount)} \u2013 {fmtINR(c.maxAmount)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="ln-field">
                <label className="ln-lbl">Loan Amount <span className="ln-required">*</span></label>
                <div className="ln-amt-wrap">
                  <span className="ln-amt-prefix">&#8377;</span>
                  <input className="ln-input" type="number" min="1000" step="1000"
                    placeholder={selectedProduct ? `${fmtINR(selectedProduct.minAmount)} \u2013 ${fmtINR(selectedProduct.maxAmount)}` : "Amount"}
                    value={form.requestedAmount} onChange={(e) => upd("requestedAmount", e.target.value)} />
                </div>
                {selectedProduct && <div className="ln-hint">Range: {fmtINR(selectedProduct.minAmount)} \u2013 {fmtINR(selectedProduct.maxAmount)}</div>}
              </div>

              <div className="ln-slider-wrap">
                <div className="ln-slider-label-row">
                  <span className="ln-slider-lbl">Tenure</span>
                  <span className="ln-slider-val">{form.tenureMonths} months ({(form.tenureMonths / 12).toFixed(1)}y)</span>
                </div>
                <div className="ln-slider-track">
                  <div className="ln-slider-fill" style={{ width: `${Math.min(100, ((form.tenureMonths - (selectedProduct?.minTenureMonths || 6)) / ((selectedProduct?.maxTenureMonths || 360) - (selectedProduct?.minTenureMonths || 6))) * 100)}%` }} />
                  <input type="range" className="ln-range"
                    min={selectedProduct?.minTenureMonths || 6} max={selectedProduct?.maxTenureMonths || 360}
                    step="1" value={form.tenureMonths} onChange={(e) => upd("tenureMonths", Number(e.target.value))} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "var(--ln-sub)", marginTop: 4 }}>
                  <span>{selectedProduct?.minTenureMonths || 6}m</span><span>{selectedProduct?.maxTenureMonths || 360}m</span>
                </div>
              </div>

              <div className="ln-field">
                <label className="ln-lbl">Purpose <span style={{ color: "var(--ln-sub)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
                <textarea className="ln-textarea" placeholder="e.g. Home renovation, vehicle purchase..." value={form.purpose} onChange={(e) => upd("purpose", e.target.value)} />
              </div>

              <div style={{ padding: "12px 14px", border: "1.5px solid var(--ln-border)", background: "var(--ln-card2)", fontSize: 12, marginBottom: 18, color: eligibility.color }}>{eligibility.txt}</div>

              <button className="ln-submit" disabled={loading || !form.requestedAmount || !form.tenureMonths} onClick={applyForLoan}>
                {loading ? "Processing\u2026" : "Submit Loan Application \u2192"}
              </button>
            </div>

            <div>
              <div className="ln-preview-panel">
                <div className="ln-preview-title">Real-Time EMI Preview</div>
                <div className="ln-preview-row"><span className="ln-preview-lbl">Loan Type</span><span className="ln-preview-val">{LOAN_TYPE_META[form.loanType]?.label || form.loanType}</span></div>
                <div className="ln-preview-row"><span className="ln-preview-lbl">Amount</span><span className="ln-preview-val">{form.requestedAmount ? fmtINR(form.requestedAmount) : "\u2014"}</span></div>
                <div className="ln-preview-row"><span className="ln-preview-lbl">Interest Rate</span><span className="ln-preview-val">{selectedProduct ? `${selectedProduct.indicativeRate}% p.a.` : "\u2014"}</span></div>
                <div className="ln-preview-row"><span className="ln-preview-lbl">Tenure</span><span className="ln-preview-val">{form.tenureMonths} months</span></div>
                <div className="ln-preview-row"><span className="ln-preview-lbl">Total Payable</span><span className="ln-preview-val">{previewEmi ? fmtINR(previewTotalPayable) : "\u2014"}</span></div>
                <div className="ln-preview-row"><span className="ln-preview-lbl">Total Interest</span><span className="ln-preview-val" style={{ color: "var(--ln-red)" }}>{previewEmi ? fmtINR(previewTotalInterest) : "\u2014"}</span></div>
                <div className="ln-preview-emi-lbl" style={{ marginTop: 16 }}>Monthly EMI</div>
                <div className="ln-preview-emi">{previewEmi ? fmtINR(previewEmi) : "\u2014"}</div>
              </div>
              {creditProfile && (
                <div className="ln-credit-box" style={{ marginTop: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ln-sub)" }}>Your Credit Score</div>
                    <div style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontSize: 20, fontWeight: 800, color: cColor }}>{creditProfile.creditScore}</div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: cColor }}>{cGrade}</div>
                  </div>
                  <div style={{ flex: 1, fontSize: 11, color: "var(--ln-sub)", lineHeight: 1.6 }}>CIBIL: {creditProfile.cibilScore || "\u2014"} &middot; Active Loans: {creditProfile.activeLoans}</div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* PRODUCTS */}
      {activeTab === "products" && (
        <section className="ln-section ln-fadein">
          <p className="ln-section-eye">Loan Catalog</p>
          <h2 className="ln-section-title">Available Products</h2>
          <p className="ln-section-sub">Competitive rates across all product categories. Rates are indicative; final rate subject to credit assessment.</p>
          <div className="ln-catalog-grid">
            {catalog.map((c) => {
              const m = LOAN_TYPE_META[c.loanType] || { label: c.title, color: "#f59e0b" };
              const exEmi = calcEmi(toNum(c.minAmount) * 5, c.indicativeRate, c.minTenureMonths + 6);
              return (
                <div key={c.loanType} className="ln-catalog-card">
                  <div className="ln-catalog-icon"><LoanIcon type={c.loanType} size={26} /></div>
                  <div className="ln-catalog-type">{c.loanType.replace(/_/g, " ")}</div>
                  <div className="ln-catalog-name">{c.title || m.label}</div>
                  <div className="ln-catalog-rate" style={{ color: m.color }}>{c.indicativeRate}% <span style={{ fontSize: 12, color: "var(--ln-sub)", fontWeight: 400 }}>p.a.</span></div>
                  <p className="ln-catalog-desc">{c.description}</p>
                  <div className="ln-catalog-range">
                    <strong>Amount:</strong> {fmtINR(c.minAmount)} &ndash; {fmtINR(c.maxAmount)}<br />
                    <strong>Tenure:</strong> {c.minTenureMonths} &ndash; {c.maxTenureMonths} months<br />
                    <strong>Example EMI:</strong> {fmtINR(exEmi)} /mo
                  </div>
                  <button className="ln-catalog-btn" onClick={() => { upd("loanType", c.loanType); setActiveTab("apply"); }}>Apply Now &rarr;</button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* CALCULATOR */}
      {activeTab === "calculator" && (
        <section className="ln-section ln-fadein">
          <p className="ln-section-eye">Planning Tools</p>
          <h2 className="ln-section-title">EMI &amp; Payoff Calculator</h2>
          <p className="ln-section-sub">Simulate EMI, total interest, and payoff savings from extra monthly contributions. EMI&nbsp;=&nbsp;[P&times;R&times;(1+R)^n]&nbsp;/&nbsp;[(1+R)^n&minus;1]</p>
          <div className="ln-calc-layout">
            <div>
              <div className="ln-calc-panel">
                <div className="ln-calc-panel-title">Loan Parameters</div>
                {[
                  { lbl: "Principal Amount", field: "principal", min: 10000, max: 10000000, step: 10000, fmt: fmtINR },
                  { lbl: "Annual Interest Rate (%)", field: "annualRate", min: 1, max: 30, step: 0.25, fmt: (v) => `${v}%` },
                  { lbl: "Tenure (months)", field: "tenure", min: 1, max: 360, step: 1, fmt: (v) => `${v}m (${(v/12).toFixed(1)}y)` },
                ].map(({ lbl, field, min, max, step, fmt }) => (
                  <div className="ln-slider-wrap" key={field}>
                    <div className="ln-slider-label-row">
                      <span className="ln-slider-lbl">{lbl}</span>
                      <span className="ln-slider-val">{fmt(calc[field])}</span>
                    </div>
                    <div className="ln-slider-track">
                      <div className="ln-slider-fill" style={{ width: `${((calc[field] - min) / (max - min)) * 100}%` }} />
                      <input type="range" className="ln-range" min={min} max={max} step={step} value={calc[field]} onChange={(e) => updC(field, Number(e.target.value))} />
                    </div>
                  </div>
                ))}
                <div className="ln-calc-result">
                  <div className="ln-calc-result-lbl">Monthly EMI</div>
                  <div className="ln-calc-result-val">{fmtINR(calcEmiVal)}</div>
                  <div className="ln-calc-result-sub">Total: {fmtINR(calcTotalPayable)} &middot; Interest: <span style={{ color: "var(--ln-red)" }}>{fmtINR(calcTotalInterest)}</span></div>
                </div>
              </div>

              <div className="ln-what-if" style={{ marginTop: 16 }}>
                <div className="ln-what-if-title">What-If: Extra Monthly Payment</div>
                <div className="ln-slider-wrap">
                  <div className="ln-slider-label-row">
                    <span className="ln-slider-lbl">Extra Amount / Month</span>
                    <span className="ln-slider-val">{fmtINR(calc.extra)}</span>
                  </div>
                  <div className="ln-slider-track">
                    <div className="ln-slider-fill" style={{ width: `${(calc.extra / 50000) * 100}%` }} />
                    <input type="range" className="ln-range" min={0} max={50000} step={500} value={calc.extra} onChange={(e) => updC("extra", Number(e.target.value))} />
                  </div>
                </div>
                {whatIf && calc.extra > 0 ? (
                  <>
                    <div className="ln-what-if-row"><span className="ln-what-if-lbl">New Tenure</span><span className="ln-what-if-val ln-what-if-val--good">{whatIf.newMonths}m</span></div>
                    <div className="ln-what-if-row"><span className="ln-what-if-lbl">Months Saved</span><span className="ln-what-if-val ln-what-if-val--good">{whatIf.savedMonths} months</span></div>
                    <div className="ln-what-if-row"><span className="ln-what-if-lbl">Interest Saved</span><span className="ln-what-if-val ln-what-if-val--good">{fmtINR(whatIf.savedInterest)}</span></div>
                  </>
                ) : (
                  <p style={{ fontSize: 12, color: "var(--ln-sub)" }}>Drag the slider to see how extra payments reduce your tenure and total interest.</p>
                )}
              </div>
            </div>

            <div>
              <div className="ln-chart-wrap">
                <div className="ln-chart-title">Principal vs Interest Over Time</div>
                <p className="ln-chart-sub">Monthly breakdown across the loan tenure</p>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={amortData}>
                    <defs>
                      <linearGradient id="lnPrinGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient>
                      <linearGradient id="lnIntGrad"  x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f87171" stopOpacity={0.3}/><stop offset="95%" stopColor="#f87171" stopOpacity={0}/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--ln-border)" />
                    <XAxis dataKey="mo" tick={{ fontSize: 9, fill: "var(--ln-sub)" }} />
                    <YAxis tick={{ fontSize: 9, fill: "var(--ln-sub)" }} tickFormatter={(v) => `\u20b9${(v/1000).toFixed(0)}K`} />
                    <Tooltip formatter={(v) => fmtINR(v)} contentStyle={{ background: "var(--ln-card)", border: "1px solid var(--ln-border)", borderRadius: 0, fontSize: 12 }} />
                    <Area type="monotone" dataKey="principal" name="Principal" stroke="#f59e0b" strokeWidth={2} fill="url(#lnPrinGrad)" />
                    <Area type="monotone" dataKey="interest"  name="Interest"  stroke="#f87171" strokeWidth={2} fill="url(#lnIntGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="ln-chart-wrap">
                <div className="ln-chart-title">Outstanding Balance Over Time</div>
                <p className="ln-chart-sub">Amortization curve month by month</p>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={amortData}>
                    <defs><linearGradient id="lnBalGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3}/><stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--ln-border)" />
                    <XAxis dataKey="mo" tick={{ fontSize: 9, fill: "var(--ln-sub)" }} />
                    <YAxis tick={{ fontSize: 9, fill: "var(--ln-sub)" }} tickFormatter={(v) => `\u20b9${(v/1000).toFixed(0)}K`} />
                    <Tooltip formatter={(v) => fmtINR(v)} contentStyle={{ background: "var(--ln-card)", border: "1px solid var(--ln-border)", borderRadius: 0, fontSize: 12 }} />
                    <Area type="monotone" dataKey="balance" name="Balance" stroke="#60a5fa" strokeWidth={2} fill="url(#lnBalGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div style={{ fontSize: 11, color: "var(--ln-sub)", marginBottom: 8 }}>First 12-month amortization schedule</div>
              <div className="ln-amort-wrap">
                <table className="ln-table">
                  <thead><tr><th>#</th><th>Principal</th><th>Interest</th><th>EMI</th><th>Balance</th></tr></thead>
                  <tbody>
                    {amortTable.map((r) => (
                      <tr key={r.n}>
                        <td>{r.n}</td>
                        <td style={{ color: "var(--ln-green)", fontWeight: 600 }}>{fmtINR(r.principal)}</td>
                        <td style={{ color: "var(--ln-red)" }}>{fmtINR(r.interest)}</td>
                        <td>{fmtINR(r.emi)}</td>
                        <td>{fmtINR(r.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CREDIT PROFILE */}
      {activeTab === "credit" && (
        <section className="ln-section ln-fadein">
          <p className="ln-section-eye">Credit Intelligence</p>
          <h2 className="ln-section-title">Your Credit Profile</h2>
          <p className="ln-section-sub">Your lending eligibility is calculated from account history, active loans, and payment behaviour.</p>
          {creditProfile ? (
            <>
              <div className="ln-credit-gauge-wrap">
                <CreditGauge score={creditProfile.creditScore} />
                <div className="ln-credit-details">
                  {[
                    { lbl: "Credit Score",       val: `${creditProfile.creditScore}`,                                                           clr: cColor },
                    { lbl: "CIBIL Score",         val: `${creditProfile.cibilScore || "\u2014"}` },
                    { lbl: "Grade",               val: cGrade,                                                                                    clr: cColor },
                    { lbl: "Active Loans",        val: `${creditProfile.activeLoans}` },
                    { lbl: "Total Accounts",      val: `${creditProfile.totalAccounts}` },
                    { lbl: "On-time Payments",    val: `${creditProfile.onTimePayments ?? "\u2014"}` },
                    { lbl: "Late Payments",       val: `${creditProfile.latePayments ?? 0}`, clr: creditProfile.latePayments > 0 ? "var(--ln-red)" : undefined },
                    { lbl: "Utilization Ratio",   val: `${(toNum(creditProfile.utilizationRatio) * 100).toFixed(1)}%` },
                    { lbl: "Avg Monthly Balance", val: fmtINR(creditProfile.monthlyAverageBalance) },
                    { lbl: "Last Evaluated",      val: creditProfile.lastEvaluatedAt ? fmtDate(creditProfile.lastEvaluatedAt.split("T")[0]) : "\u2014" },
                  ].map(({ lbl, val, clr }) => (
                    <div key={lbl} className="ln-credit-row2">
                      <span className="ln-credit-row2-lbl">{lbl}</span>
                      <span className="ln-credit-row2-val" style={clr ? { color: clr } : {}}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: "var(--ln-card)", border: "1.5px solid var(--ln-border)", padding: 24, marginBottom: 28 }}>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 16, color: "var(--ln-text)" }}>How Your Score is Calculated</div>
                {[
                  { factor: "Payment History",      weight: "35%", note: "On-time payments are the single biggest factor." },
                  { factor: "Credit Utilization",   weight: "30%", note: "Keep below 30% for optimal score." },
                  { factor: "Length of History",    weight: "15%", note: "Longer history signals reliability." },
                  { factor: "Credit Mix",           weight: "10%", note: "Diverse loans and cards help." },
                  { factor: "New Credit Inquiries", weight: "10%", note: "Multiple applications in short time hurt score." },
                ].map((f) => (
                  <div key={f.factor} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--ln-border)", fontSize: 13, flexWrap: "wrap", gap: 8 }}>
                    <span style={{ fontWeight: 600, color: "var(--ln-text)" }}>{f.factor}</span>
                    <span style={{ color: "var(--ln-accent)", fontWeight: 700, fontSize: 12 }}>{f.weight}</span>
                    <span style={{ color: "var(--ln-sub)" }}>{f.note}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={{ background: "var(--ln-card)", border: "1.5px solid var(--ln-border)", padding: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ln-sub)", marginBottom: 12, letterSpacing: "0.08em", textTransform: "uppercase" }}>Loan Mix</div>
                  {activeLoans.length > 0 ? (
                    <ResponsiveContainer width="100%" height={140}>
                      <PieChart>
                        <Pie dataKey="value" data={activeLoans.map((l) => ({ name: l.loanType, value: toNum(l.approvedAmount) }))} cx="50%" cy="50%" outerRadius={55} label={({ name }) => name?.slice(0, 4)}>
                          {activeLoans.map((l, i) => <Cell key={i} fill={LOAN_TYPE_META[l.loanType]?.color || "#f59e0b"} />)}
                        </Pie>
                        <Tooltip formatter={(v) => fmtINR(v)} contentStyle={{ background: "var(--ln-card)", border: "1px solid var(--ln-border)", borderRadius: 0, fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <p style={{ fontSize: 12, color: "var(--ln-sub)" }}>No active loan mix data.</p>}
                </div>
                <div style={{ background: "var(--ln-card)", border: "1.5px solid var(--ln-border)", padding: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ln-sub)", marginBottom: 12, letterSpacing: "0.08em", textTransform: "uppercase" }}>Score Range</div>
                  {[{ range: "800-850", grade: "Exceptional" }, { range: "740-799", grade: "Very Good" }, { range: "670-739", grade: "Good" }, { range: "580-669", grade: "Fair" }, { range: "300-579", grade: "Poor" }].map((r) => {
                    const [lo, hi] = r.range.split("-").map(Number);
                    const isUser = creditProfile.creditScore >= lo && creditProfile.creditScore <= hi;
                    return (
                      <div key={r.range} style={{ display: "flex", justifyContent: "space-between", padding: "6px 8px", marginBottom: 2, background: isUser ? "rgba(245,158,11,0.08)" : "transparent", border: isUser ? "1px solid rgba(245,158,11,0.3)" : "1px solid transparent", fontSize: 12 }}>
                        <span style={{ fontWeight: isUser ? 800 : 400, color: isUser ? "var(--ln-accent)" : "var(--ln-sub)" }}>{r.range}</span>
                        <span style={{ color: isUser ? "var(--ln-accent)" : "var(--ln-sub)" }}>{r.grade}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="ln-empty">
              <div className="ln-empty-title">Credit profile not available</div>
              <p className="ln-empty-sub">Your credit profile will be generated once you apply for a loan.</p>
            </div>
          )}
        </section>
      )}

      {/* Marketing */}
      <div className="ln-mkt-grid">
        {[
          { tag: "Refinance", dark: true, title: "Lower your rate. Reduce your burden.", body: "Consolidate multiple loans into a single lower-rate facility. Reduce total interest and simplify repayment." },
          { tag: "Prepayment Strategy", title: "Shave years off your loan with extra monthly payments.", body: "Our What-If Calculator shows exactly how much time and interest you save by contributing an extra amount each month." },
          { tag: "Credit Health", title: "A score above 750 unlocks the best rates.", body: "Timely repayments, low utilization, and a diverse credit mix are the three fastest ways to improve your lending profile." },
        ].map((c) => (
          <div key={c.tag} className={`ln-mkt-card${c.dark ? " ln-mkt-card--dark" : ""}`}>
            <div className="ln-mkt-tag">{c.tag}</div>
            <div className="ln-mkt-title">{c.title}</div>
            <p className="ln-mkt-body">{c.body}</p>
            <div className="ln-mkt-cta"><button className="ln-mkt-btn">Learn More &rarr;</button></div>
          </div>
        ))}
      </div>

      <div className="ln-upgrade">
        <div>
          <div className="ln-upgrade-label">Smart Wealth Pairing</div>
          <div className="ln-upgrade-title">Balance debt with Fixed Deposits and SIP for net-positive wealth trajectory.</div>
        </div>
        <div className="ln-upgrade-btns">
          <button className="ln-upgrade-btn" onClick={() => navigate("/fixed-deposits")}>Fixed Deposits</button>
          <button className="ln-upgrade-btn ghost" onClick={() => navigate("/sip")}>Auto-Invest SIP</button>
          <button className="ln-upgrade-btn ghost" onClick={() => navigate("/investments")}>Investments Hub</button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
