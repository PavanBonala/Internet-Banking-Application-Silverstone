// REBUILT — SIP (Systematic Investment Plan) · Silverstone Auto-Invest Hub
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line, AreaChart, Area,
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

/* ── helpers ── */
const toNum = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const fmtINR = (v) =>
  `₹${toNum(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const fmtDateShort = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "—";

/* ── constants ── */
const FREQ_LABELS = { WEEKLY: "Weekly", MONTHLY: "Monthly", QUARTERLY: "Quarterly", YEARLY: "Yearly" };
const TYPE_META = {
  STOCKS:         { label: "Stocks",       color: "#60a5fa", bg: "rgba(96,165,250,0.10)" },
  MUTUAL_FUNDS:   { label: "Mutual Funds", color: "#8b5cf6", bg: "rgba(139,92,246,0.10)" },
  BONDS:          { label: "Bonds",        color: "#fbbf24", bg: "rgba(251,191,36,0.10)"  },
  ETF:            { label: "ETF",          color: "#4ade80", bg: "rgba(74,222,128,0.10)"  },
  CRYPTOCURRENCY: { label: "Crypto",       color: "#f97316", bg: "rgba(249,115,22,0.10)"  },
};
const STATUS_META = {
  ACTIVE:    { label: "Active",    color: "#4ade80", bg: "rgba(74,222,128,0.10)"  },
  PAUSED:    { label: "Paused",    color: "#fbbf24", bg: "rgba(251,191,36,0.10)"  },
  COMPLETED: { label: "Completed", color: "#60a5fa", bg: "rgba(96,165,250,0.10)"  },
  FAILED:    { label: "Failed",    color: "#f87171", bg: "rgba(248,113,113,0.10)" },
};
const TENURE_OPTIONS = [
  { val: 6,   label: "6 Months" },
  { val: 12,  label: "1 Year" },
  { val: 24,  label: "2 Years" },
  { val: 36,  label: "3 Years" },
  { val: 60,  label: "5 Years" },
  { val: 120, label: "10 Years" },
];

/* ── SIP & wealth calculator ── */
function calcProjection(amountPerMonth, tenureMonths, annualReturn = 12) {
  const r = annualReturn / 100 / 12;
  if (r === 0) return amountPerMonth * tenureMonths;
  return amountPerMonth * (((Math.pow(1 + r, tenureMonths) - 1) / r) * (1 + r));
}

/* ═══════════════════════════════════════════════════════
   SCOPED CSS
   ═══════════════════════════════════════════════════════ */
const SIP_CSS = `
[data-pub-theme="dark"] .sip-shell{--sip-bg:#07090f;--sip-card:#111827;--sip-card2:#0d1220;--sip-border:rgba(255,255,255,0.07);--sip-text:#e2e8f0;--sip-sub:#64748b;--sip-label:#94a3b8;--sip-accent:#8b5cf6;--sip-green:#4ade80;--sip-red:#f87171;--sip-blue:#60a5fa;--sip-amber:#fbbf24;--sip-hover:rgba(255,255,255,0.03);--sip-input-bg:#0d1220;--sip-input-border:rgba(255,255,255,0.1);}
[data-pub-theme="light"] .sip-shell,.sip-shell{--sip-bg:#f5f7fa;--sip-card:#fff;--sip-card2:#fafbfc;--sip-border:#e4e8ef;--sip-text:#111827;--sip-sub:#6b7280;--sip-label:#4b5563;--sip-accent:#7c3aed;--sip-green:#16a34a;--sip-red:#dc2626;--sip-blue:#2563eb;--sip-amber:#b45309;--sip-hover:#f8f9fb;--sip-input-bg:#fafbfc;--sip-input-border:#d1d5db;}
.sip-shell{background:var(--sip-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--sip-text);font-size:14px;}

/* ── HERO ── */
.sip-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.sip-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 70% 40%,rgba(139,92,246,0.12) 0%,transparent 55%),radial-gradient(ellipse at 15% 80%,rgba(99,102,241,0.07) 0%,transparent 50%);background-image:linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px);background-size:32px 32px;pointer-events:none;}
.sip-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#8b5cf6 0%,transparent 70%);z-index:2;}
.sip-hero>*{position:relative;z-index:1;}
.sip-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.sip-hero-eye::before{content:'';display:inline-block;width:20px;height:1.5px;background:#8b5cf6;flex-shrink:0;}
.sip-hero-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:38px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.04em;line-height:1.1;}
.sip-hero-sub{font-size:13px;color:rgba(255,255,255,0.42);margin:0 0 32px;max-width:560px;line-height:1.7;}
.sip-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.sip-hero-stat{display:flex;flex-direction:column;}
.sip-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.sip-hero-stat-val--accent{color:#a78bfa;}
.sip-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.sip-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.sip-hero-btn{padding:10px 24px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.sip-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.sip-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.sip-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.sip-hero{padding:28px 20px 24px;}.sip-hero-title{font-size:26px;}.sip-hero-stats{gap:20px;}.sip-hero-stat-val{font-size:20px;}}

/* ── TABS ── */
.sip-tabs{background:#000;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;padding:0 56px;position:sticky;top:0;z-index:40;overflow-x:auto;}
.sip-tab{padding:16px 20px;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.38);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;transition:all 0.15s;white-space:nowrap;font-family:inherit;}
.sip-tab:hover{color:rgba(255,255,255,0.7);}
.sip-tab.active{color:#fff;border-bottom-color:#8b5cf6;}
@media(max-width:768px){.sip-tabs{padding:0 12px;}.sip-tab{padding:14px 12px;font-size:9px;}}

/* ── SECTIONS ── */
.sip-section{padding:48px 56px;}
.sip-section--alt{background:var(--sip-card2);}
.sip-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--sip-sub);margin-bottom:8px;}
.sip-section-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--sip-text);margin:0 0 6px;letter-spacing:-0.03em;}
.sip-section-sub{font-size:13px;color:var(--sip-sub);margin:0 0 28px;line-height:1.65;}
@media(max-width:768px){.sip-section,.sip-section--alt{padding:28px 18px;}}
/* grid bg on sections */
.sip-section,.sip-section--alt{background-image:linear-gradient(rgba(0,0,0,0.022) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.022) 1px,transparent 1px);background-size:32px 32px;}
[data-pub-theme="dark"] .sip-section,[data-pub-theme="dark"] .sip-section--alt{background-image:linear-gradient(rgba(255,255,255,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.018) 1px,transparent 1px);}

/* ── SUMMARY STRIP ── */
.sip-summary-strip{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--sip-border);border-bottom:1px solid var(--sip-border);margin-bottom:40px;}
.sip-summary-cell{padding:22px 20px;border-right:1px solid var(--sip-border);display:flex;flex-direction:column;gap:4px;}
.sip-summary-cell:last-child{border-right:none;}
.sip-summary-cell-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--sip-sub);}
.sip-summary-cell-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--sip-text);letter-spacing:-0.02em;}
.sip-summary-cell-val--accent{color:var(--sip-accent);}
.sip-summary-cell-val--green{color:var(--sip-green);}
.sip-summary-cell-val--red{color:var(--sip-red);}
@media(max-width:700px){.sip-summary-strip{grid-template-columns:1fr 1fr;}.sip-summary-cell{border-bottom:1px solid var(--sip-border);}}

/* ── SIP PLAN CARDS ── */
.sip-plan-grid{display:flex;flex-direction:column;gap:12px;margin-bottom:40px;}
.sip-plan-card{background:var(--sip-card);border:1.5px solid var(--sip-border);overflow:hidden;transition:border-color 0.15s;}
.sip-plan-card:hover{border-color:var(--sip-accent);}
.sip-plan-card--completed{opacity:0.6;}
.sip-plan-head{padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;flex-wrap:wrap;}
.sip-plan-left{display:flex;align-items:center;gap:14px;min-width:0;}
.sip-plan-symbol{font-family:monospace;font-size:15px;font-weight:800;letter-spacing:0.06em;color:var(--sip-text);min-width:70px;}
.sip-plan-name{font-size:13px;font-weight:600;color:var(--sip-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px;}
.sip-plan-type{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:3px 9px;border-radius:99px;}
.sip-plan-right{display:flex;align-items:center;gap:24px;flex-shrink:0;}
.sip-plan-amount{font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;font-weight:800;color:var(--sip-text);text-align:right;}
.sip-plan-amount-lbl{font-size:11px;color:var(--sip-sub);}
.sip-plan-badge{font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:3px 10px;border-radius:99px;}
.sip-plan-chevron{color:var(--sip-sub);transition:transform 0.2s;flex-shrink:0;}
.sip-plan-chevron--open{transform:rotate(180deg);}
.sip-plan-body{border-top:1px solid var(--sip-border);padding:20px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;}
@media(max-width:700px){.sip-plan-body{grid-template-columns:1fr 1fr;}}
.sip-plan-detail-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--sip-label);margin-bottom:3px;}
.sip-plan-detail-val{font-size:13px;font-weight:600;color:var(--sip-text);}
.sip-plan-progress{grid-column:1/-1;margin-top:8px;}
.sip-plan-progress-lbl{font-size:10px;color:var(--sip-sub);margin-bottom:6px;display:flex;justify-content:space-between;}
.sip-plan-progress-track{height:4px;background:var(--sip-border);overflow:hidden;}
.sip-plan-progress-fill{height:4px;background:var(--sip-accent);transition:width 0.4s;}
.sip-plan-actions{grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--sip-border);margin-top:8px;}
.sip-act-btn{padding:8px 18px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid var(--sip-border);background:transparent;color:var(--sip-text);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.sip-act-btn:disabled{opacity:0.35;cursor:not-allowed;}
.sip-act-btn--green:hover:not(:disabled){background:var(--sip-green);border-color:var(--sip-green);color:#000;}
.sip-act-btn--amber:hover:not(:disabled){background:var(--sip-amber);border-color:var(--sip-amber);color:#000;}
.sip-act-btn--blue:hover:not(:disabled){background:var(--sip-blue);border-color:var(--sip-blue);color:#fff;}

/* ── CONTRIBUTION HISTORY ── */
.sip-contrib-table-wrap{overflow-x:auto;border:1.5px solid var(--sip-border);margin-bottom:32px;}
.sip-contrib-table{width:100%;border-collapse:collapse;font-size:13px;}
.sip-contrib-table th{padding:10px 14px;text-align:left;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--sip-label);background:var(--sip-card2);border-bottom:1px solid var(--sip-border);}
.sip-contrib-table td{padding:12px 14px;border-bottom:1px solid var(--sip-border);color:var(--sip-text);vertical-align:middle;}
.sip-contrib-table tr:last-child td{border-bottom:none;}
.sip-contrib-table tr:hover td{background:var(--sip-hover);}

/* ── FORM ── */
.sip-form-layout{display:grid;grid-template-columns:1fr 340px;gap:40px;align-items:start;}
@media(max-width:960px){.sip-form-layout{grid-template-columns:1fr;}}
.sip-field{display:flex;flex-direction:column;gap:6px;margin-bottom:20px;}
.sip-lbl{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--sip-label);}
.sip-required{color:var(--sip-red);}
.sip-optional{color:var(--sip-sub);font-weight:400;text-transform:none;letter-spacing:0;}
.sip-input,.sip-select{padding:12px 14px;border:1.5px solid var(--sip-input-border);background:var(--sip-input-bg);color:var(--sip-text);font-size:13px;font-family:inherit;outline:none;transition:border-color 0.15s;width:100%;box-sizing:border-box;border-radius:0;}
.sip-input:focus,.sip-select:focus{border-color:var(--sip-accent);}
.sip-input::placeholder{color:var(--sip-sub);}
.sip-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
@media(max-width:600px){.sip-row{grid-template-columns:1fr;}}
.sip-amt-wrap{display:flex;border:1.5px solid var(--sip-input-border);background:var(--sip-input-bg);transition:border-color 0.15s;}
.sip-amt-wrap:focus-within{border-color:var(--sip-accent);}
.sip-amt-prefix{padding:12px 14px;background:var(--sip-card2);border-right:1.5px solid var(--sip-input-border);font-size:10px;font-weight:800;letter-spacing:0.1em;color:var(--sip-label);display:flex;align-items:center;}
.sip-amt-wrap .sip-input{border:none;background:transparent;}
.sip-amt-wrap .sip-input:focus{border:none;}
.sip-hint{font-size:11px;color:var(--sip-sub);margin-top:3px;line-height:1.5;}
.sip-submit{padding:13px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;background:var(--sip-accent);color:#fff;border:1.5px solid var(--sip-accent);cursor:pointer;transition:opacity 0.15s;font-family:inherit;width:100%;}
.sip-submit:hover:not(:disabled){opacity:0.85;}
.sip-submit:disabled{opacity:0.4;cursor:not-allowed;}
.sip-msg{padding:12px 16px;font-size:13px;font-weight:600;border:1.5px solid;margin-bottom:16px;}
.sip-msg--ok{border-color:rgba(22,163,74,0.3);background:rgba(22,163,74,0.06);color:var(--sip-green);}
.sip-msg--err{border-color:rgba(220,38,38,0.3);background:rgba(220,38,38,0.06);color:var(--sip-red);}

/* ── SIDEBAR PREVIEW PANEL ── */
.sip-preview-panel{background:var(--sip-card);border:1.5px solid var(--sip-border);padding:24px;position:sticky;top:80px;}
.sip-preview-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--sip-text);margin:0 0 18px;letter-spacing:-0.02em;}
.sip-preview-row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--sip-border);font-size:13px;}
.sip-preview-row:last-child{border-bottom:none;}
.sip-preview-lbl{color:var(--sip-sub);}
.sip-preview-val{font-weight:700;color:var(--sip-text);}
.sip-preview-total{display:flex;justify-content:space-between;align-items:center;padding:14px 0 0;margin-top:4px;}
.sip-preview-total-lbl{font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--sip-label);}
.sip-preview-total-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:24px;font-weight:800;color:var(--sip-text);}
.sip-preview-projected-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--sip-accent);}
.sip-preview-divider{border:none;border-top:1px solid var(--sip-border);margin:8px 0;}
.sip-nudge{padding:12px 14px;background:rgba(139,92,246,0.06);border:1.5px solid rgba(139,92,246,0.18);font-size:12px;color:var(--sip-accent);line-height:1.55;margin-top:14px;}
.sip-nudge strong{font-weight:700;}

/* ── CALCULATOR ── */
.sip-calc-grid{display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-bottom:40px;}
@media(max-width:800px){.sip-calc-grid{grid-template-columns:1fr;}}
.sip-calc-card{background:var(--sip-card);border:1.5px solid var(--sip-border);padding:24px;}
.sip-calc-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;letter-spacing:-0.01em;color:var(--sip-text);margin:0 0 20px;}
.sip-calc-result{margin-top:20px;padding:16px;background:var(--sip-card2);border:1.5px solid var(--sip-border);}
.sip-calc-result-lbl{font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--sip-sub);margin-bottom:6px;}
.sip-calc-result-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:28px;font-weight:800;color:var(--sip-accent);}
.sip-calc-result-sub{font-size:11px;color:var(--sip-sub);margin-top:4px;}
.sip-range{width:100%;accent-color:var(--sip-accent);margin:6px 0;}

/* ── ANALYTICS ── */
.sip-chart-wrap{border:1.5px solid var(--sip-border);background:var(--sip-card);padding:20px;margin-bottom:32px;}
.sip-chart-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--sip-text);margin:0 0 4px;letter-spacing:-0.02em;}
.sip-chart-sub{font-size:12px;color:var(--sip-sub);margin:0 0 16px;}

/* ── EMPTY STATE ── */
.sip-empty{text-align:center;padding:52px 24px;background:var(--sip-card);border:1.5px solid var(--sip-border);}
.sip-empty-icon{display:flex;align-items:center;justify-content:center;width:52px;height:52px;margin:0 auto 16px;color:var(--sip-label);}
.sip-empty-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;margin-bottom:8px;color:var(--sip-text);}
.sip-empty-sub{font-size:13px;color:var(--sip-sub);margin-bottom:20px;line-height:1.6;max-width:360px;margin-left:auto;margin-right:auto;}
.sip-empty-btn{padding:12px 28px;background:var(--sip-accent);color:#fff;border:none;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;font-family:inherit;}

/* ── MARKETING ── */
.sip-mkt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--sip-border);}
.sip-mkt-card{padding:35px 28px;background:var(--sip-card);border-right:1px solid var(--sip-border);border-bottom:1px solid var(--sip-border);display:flex;flex-direction:column;}
.sip-mkt-card:last-child{border-right:none;}
.sip-mkt-card--dark{background:#000!important;}
.sip-mkt-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--sip-sub);margin-bottom:10px;}
.sip-mkt-card--dark .sip-mkt-tag{color:rgba(255,255,255,0.35);}
.sip-mkt-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--sip-text);margin-bottom:12px;line-height:1.35;}
.sip-mkt-card--dark .sip-mkt-title{color:#fff;}
.sip-mkt-body{font-size:13px;color:var(--sip-sub);line-height:1.6;flex:1;}
.sip-mkt-card--dark .sip-mkt-body{color:rgba(255,255,255,0.4);}
.sip-mkt-cta{margin-top:20px;}
.sip-mkt-btn{padding:10px 22px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:1.5px solid var(--sip-border);color:var(--sip-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.sip-mkt-card--dark .sip-mkt-btn{border-color:rgba(255,255,255,0.2);color:rgba(255,255,255,0.5);}
.sip-mkt-btn:hover{background:var(--sip-accent);border-color:var(--sip-accent);color:#fff;}
@media(max-width:900px){.sip-mkt-grid{grid-template-columns:1fr;}.sip-mkt-card{border-right:none;}}
.sip-upgrade{background:#000;color:#fff;padding:40px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.sip-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.sip-upgrade-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.02em;}
.sip-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.sip-upgrade-btn{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;font-family:inherit;}
.sip-upgrade-btn:hover{background:transparent;color:#fff;}
.sip-upgrade-btn.ghost{background:transparent;color:#fff;}
.sip-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.sip-upgrade{padding:28px 20px;}}
@keyframes sipUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.sip-fadein{animation:sipUp 0.3s ease forwards;}
`;

/* ═══════════════════════════════════════════════════════
   SIP PLAN CARD (expandable)
   ═══════════════════════════════════════════════════════ */
function SipPlanCard({ sip, onExecute, onPause, onLoadContributions, loading }) {
  const [open, setOpen] = useState(false);
  const tm = TYPE_META[String(sip.investmentType || "")] || { label: sip.investmentType, color: "#94a3b8", bg: "rgba(148,163,184,0.12)" };
  const sm = STATUS_META[String(sip.status || "").toUpperCase()] || { label: sip.status, color: "#94a3b8", bg: "rgba(148,163,184,0.12)" };
  const progressPct = sip.tenureMonths ? Math.min(100, Math.round(((sip.executedInstallments || 0) / sip.tenureMonths) * 100)) : 0;
  const isActive = String(sip.status || "").toUpperCase() === "ACTIVE";
  const isDone = ["COMPLETED", "CANCELLED", "TERMINATED"].includes(String(sip.status || "").toUpperCase());

  return (
    <div className={`sip-plan-card${isDone ? " sip-plan-card--completed" : ""}`}>
      <div className="sip-plan-head" onClick={() => setOpen(o => !o)} role="button" tabIndex={0}
        onKeyDown={e => e.key === "Enter" && setOpen(o => !o)}>
        <div className="sip-plan-left">
          <span className="sip-plan-symbol">{sip.symbol || "—"}</span>
          <div>
            <div className="sip-plan-name">{sip.fundName || "—"}</div>
            <span className="sip-plan-type" style={{ background: tm.bg, color: tm.color }}>{tm.label}</span>
          </div>
        </div>
        <div className="sip-plan-right">
          <div>
            <div className="sip-plan-amount">{fmtINR(sip.amount)}</div>
            <div className="sip-plan-amount-lbl">{FREQ_LABELS[sip.frequency] || sip.frequency}</div>
          </div>
          <span className="sip-plan-badge" style={{ background: sm.bg, color: sm.color }}>{sm.label}</span>
          <svg className={`sip-plan-chevron${open ? " sip-plan-chevron--open" : ""}`}
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
      </div>
      {open && (
        <div className="sip-plan-body sip-fadein">
          {[
            { lbl: "SIP ID",              val: `#${sip.sipId}` },
            { lbl: "Total Contributed",   val: fmtINR(sip.totalContributed) },
            { lbl: "Current Value",       val: fmtINR(sip.currentValue) },
            { lbl: "Gain / Loss",         val: fmtINR(sip.gainLoss) },
            { lbl: "Instalments Done",    val: `${sip.executedInstallments || 0} / ${sip.tenureMonths}` },
            { lbl: "Ref Price / Unit",    val: sip.referencePrice ? fmtINR(sip.referencePrice) : "Live" },
            { lbl: "Start Date",          val: fmtDate(sip.startDate) },
            { lbl: "Next Execution",      val: fmtDate(sip.nextExecutionDate) },
            { lbl: "End Date",            val: fmtDate(sip.endDate) },
            { lbl: "Source Account",      val: `#${sip.sourceAccountId}` },
            { lbl: "Notes",               val: sip.notes || "—" },
          ].map(({ lbl, val }) => (
            <div key={lbl}>
              <div className="sip-plan-detail-lbl">{lbl}</div>
              <div className="sip-plan-detail-val">{val}</div>
            </div>
          ))}
          <div className="sip-plan-progress">
            <div className="sip-plan-progress-lbl">
              <span>Progress — {progressPct}%</span>
              <span>{sip.executedInstallments || 0} of {sip.tenureMonths} instalments</span>
            </div>
            <div className="sip-plan-progress-track">
              <div className="sip-plan-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          <div className="sip-plan-actions">
            <button className="sip-act-btn sip-act-btn--green"
              disabled={loading || !isActive} onClick={() => onExecute(sip.sipId)}>
              Execute Now
            </button>
            <button className="sip-act-btn sip-act-btn--amber"
              disabled={loading || !isActive} onClick={() => onPause(sip.sipId)}>
              Pause
            </button>
            <button className="sip-act-btn sip-act-btn--blue"
              onClick={() => onLoadContributions(sip.sipId)}>
              View History
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
const INITIAL_FORM = {
  fundName: "", symbol: "", investmentType: "MUTUAL_FUNDS",
  amount: "", frequency: "MONTHLY", tenureMonths: "",
  sourceAccountId: "", referencePrice: "", notes: "", startDate: "",
};

export default function SIP({ customerId, accounts: propAccounts = [], onBack }) {
  const navigate = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };

  /* ── state ── */
  const [activeTab, setActiveTab] = useState("plans");
  const [sips, setSips] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [selectedSipId, setSelectedSipId] = useState(null);
  const [accounts, setAccounts] = useState(propAccounts);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "ok" });

  /* calculator state */
  const [calcAmount, setCalcAmount] = useState(5000);
  const [calcTenure, setCalcTenure] = useState(36);
  const [calcReturn, setCalcReturn] = useState(12);

  /* ── helpers ── */
  const showMsg = (text, type = "ok") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "ok" }), 7000);
  };
  const upd = (f, v) => setForm(p => ({ ...p, [f]: v }));

  /* ── loaders ── */
  const loadSips = useCallback(async () => {
    if (!customerId) return;
    const data = await request(`/api/sip/${customerId}`);
    setSips(Array.isArray(data) ? data : []);
  }, [customerId]);

  useEffect(() => {
    loadSips().catch(e => showMsg(e.message, "err"));
  }, [loadSips]);

  useEffect(() => {
    if (propAccounts.length > 0) { setAccounts(propAccounts); return; }
    if (!customerId) return;
    request(`/api/accounts/customer/${customerId}`)
      .then(d => setAccounts(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, [customerId, propAccounts]);

  /* ── derived ── */
  const activeSips = useMemo(() => sips.filter(s => ["ACTIVE", "PAUSED"].includes(String(s.status || "").toUpperCase())), [sips]);
  const pastSips   = useMemo(() => sips.filter(s => ["COMPLETED", "CANCELLED", "TERMINATED", "FAILED"].includes(String(s.status || "").toUpperCase())), [sips]);
  const activeCount = useMemo(() => sips.filter(s => String(s.status || "").toUpperCase() === "ACTIVE").length, [sips]);

  const totalInvested = useMemo(() => activeSips.reduce((s, p) => s + toNum(p.totalContributed), 0), [activeSips]);
  const totalValue    = useMemo(() => activeSips.reduce((s, p) => s + toNum(p.currentValue || p.totalContributed), 0), [activeSips]);
  const monthlyTotal  = useMemo(() => activeSips.filter(s => String(s.status || "").toUpperCase() === "ACTIVE" && s.frequency === "MONTHLY").reduce((s, p) => s + toNum(p.amount), 0), [activeSips]);

  /* chart data — monthly contribution timeline from contributions */
  const barChartData = useMemo(() => {
    if (!contributions.length) return [];
    const grouped = {};
    contributions.forEach(c => {
      const key = fmtDateShort(c.contributionDate);
      grouped[key] = (grouped[key] || 0) + toNum(c.amount);
    });
    return Object.entries(grouped).slice(-12).map(([date, amount]) => ({ date, amount }));
  }, [contributions]);

  /* calculator projection */
  const projectedValue = useMemo(() => calcProjection(calcAmount, calcTenure, calcReturn), [calcAmount, calcTenure, calcReturn]);
  const totalCalcInvested = calcAmount * calcTenure;
  const projectedGain = projectedValue - totalCalcInvested;

  /* type needs manual price */
  const needsRefPrice = ["MUTUAL_FUNDS", "BONDS", "CRYPTOCURRENCY"].includes(form.investmentType);

  /* ── handlers ── */
  const createSip = async () => {
    if (!form.fundName || !form.symbol || !form.amount || !form.tenureMonths || !form.sourceAccountId) {
      showMsg("Fund name, symbol, amount, tenure and source account are required.", "err"); return;
    }
    if (needsRefPrice && !form.referencePrice) {
      showMsg("Reference price is required for Mutual Funds, Bonds and Crypto.", "err"); return;
    }
    try {
      setLoading(true);
      const res = await request(`/api/sip/create/${customerId}`, "POST", {
        fundName: form.fundName,
        symbol: form.symbol.trim().toUpperCase(),
        investmentType: form.investmentType,
        amount: Number(form.amount),
        frequency: form.frequency,
        tenureMonths: Number(form.tenureMonths),
        sourceAccountId: Number(form.sourceAccountId),
        referencePrice: form.referencePrice ? Number(form.referencePrice) : null,
        startDate: form.startDate || null,
        notes: form.notes || null,
      });
      showMsg(`SIP created! Plan #${res.sipId} · ${res.fundName} · ${fmtINR(res.amount)} ${res.frequency}`, "ok");
      setForm(INITIAL_FORM);
      await loadSips();
      setActiveTab("plans");
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const executeSip = async (sipId) => {
    try {
      setLoading(true);
      const res = await request(`/api/sip/${sipId}/execute`, "POST");
      showMsg(`SIP #${sipId} contribution executed. Instalments: ${res.executedInstallments}/${res.tenureMonths}`, "ok");
      await loadSips();
      if (selectedSipId === sipId) {
        const data = await request(`/api/sip/${sipId}/contributions`);
        setContributions(Array.isArray(data) ? data : []);
      }
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const pauseSip = async (sipId) => {
    try {
      setLoading(true);
      await request(`/api/sip/${sipId}/pause`, "POST");
      showMsg(`SIP #${sipId} paused successfully.`, "ok");
      await loadSips();
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const loadContributions = async (sipId) => {
    setSelectedSipId(sipId);
    try {
      const data = await request(`/api/sip/${sipId}/contributions`);
      setContributions(Array.isArray(data) ? data : []);
      setActiveTab("history");
    } catch (e) { showMsg(e.message, "err"); }
  };

  /* ── render helpers ── */
  const pnlPositive = totalValue >= totalInvested;

  return (
    <div className="sip-shell">
      <style>{SIP_CSS}</style>
      <Navbar activeTab="sip" onLogout={logout} />

      {/* ── HERO ── */}
      <section className="sip-hero">
        <p className="sip-hero-eye">Investment Automation</p>
        <h1 className="sip-hero-title">Auto-Invest · SIP Hub</h1>
        <p className="sip-hero-sub">
          Build wealth systematically with recurring investment plans. Set up DCA schedules across
          Mutual Funds, ETFs, Stocks, Bonds and Crypto.
        </p>
        <div className="sip-hero-stats">
          {[
            { val: fmtINR(totalInvested),           lbl: "Total Invested",     cls: "" },
            { val: fmtINR(totalValue),               lbl: "Current Value",      cls: "" },
            { val: `${pnlPositive ? "+" : ""}${fmtINR(totalValue - totalInvested)}`,
              lbl: "Net Gain / Loss",  cls: pnlPositive ? "sip-hero-stat-val--accent" : "" },
            { val: activeCount,                      lbl: "Active Plans",       cls: "sip-hero-stat-val--accent" },
            { val: fmtINR(monthlyTotal),             lbl: "Monthly Commitment", cls: "" },
          ].map(s => (
            <div key={s.lbl} className="sip-hero-stat">
              <div className={`sip-hero-stat-val ${s.cls}`}>{s.val}</div>
              <div className="sip-hero-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="sip-hero-actions">
          <button className="sip-hero-btn sip-hero-btn--solid" onClick={() => setActiveTab("create")}>New SIP Plan</button>
          <button className={`sip-hero-btn${activeTab === "plans" ? " sip-hero-btn--solid" : ""}`} onClick={() => setActiveTab("plans")}>My Plans</button>
          <button className={`sip-hero-btn${activeTab === "calculator" ? " sip-hero-btn--solid" : ""}`} onClick={() => setActiveTab("calculator")}>Calculator</button>
          <button className={`sip-hero-btn${activeTab === "analytics" ? " sip-hero-btn--solid" : ""}`} onClick={() => setActiveTab("analytics")}>Analytics</button>
          <button className="sip-hero-btn" onClick={() => navigate("/investments")}>Investments Hub</button>
          <button className="sip-hero-btn" onClick={() => navigate("/dashboard")}>Dashboard</button>
        </div>
      </section>

      {/* Global msg */}
      {msg.text && (
        <div style={{ padding: "16px 56px 0" }}>
          <div className={`sip-msg sip-msg--${msg.type} sip-fadein`}>{msg.text}</div>
        </div>
      )}

      {/* ── TABS ── */}
      <nav className="sip-tabs" role="tablist">
        {[
          { id: "plans",      label: "My Plans" },
          { id: "create",     label: "New Plan" },
          { id: "history",    label: "History" },
          { id: "calculator", label: "Calculator" },
          { id: "analytics",  label: "Analytics" },
        ].map(t => (
          <button key={t.id} role="tab" aria-selected={activeTab === t.id}
            className={`sip-tab${activeTab === t.id ? " active" : ""}`}
            onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      {/* ══ MY PLANS ══ */}
      {activeTab === "plans" && (
        <section className="sip-section sip-fadein">
          <p className="sip-section-eye">Active Mandate Register</p>
          <h2 className="sip-section-title">My SIP Plans</h2>
          <p className="sip-section-sub">
            {activeSips.length > 0
              ? `${activeSips.length} active/paused plan${activeSips.length !== 1 ? "s" : ""} · Monthly commitment: ${fmtINR(monthlyTotal)}`
              : "No active plans. Create your first SIP below."}
          </p>

          {/* Summary strip */}
          <div className="sip-summary-strip">
            {[
              { lbl: "Total Plans",        val: sips.length },
              { lbl: "Active",             val: activeCount, cls: "sip-summary-cell-val--accent" },
              { lbl: "Total Invested",     val: fmtINR(totalInvested) },
              { lbl: "Monthly Debit",      val: fmtINR(monthlyTotal) },
            ].map(c => (
              <div key={c.lbl} className="sip-summary-cell">
                <div className="sip-summary-cell-lbl">{c.lbl}</div>
                <div className={`sip-summary-cell-val ${c.cls || ""}`}>{c.val}</div>
              </div>
            ))}
          </div>

          {activeSips.length === 0 ? (
            <div className="sip-empty">
              <div className="sip-empty-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 12"/></svg>
              </div>
              <div className="sip-empty-title">No SIP plans yet</div>
              <p className="sip-empty-sub">Create your first Auto-Invest plan. Dollar-cost average into any fund, ETF or stock on a recurring schedule.</p>
              <button className="sip-empty-btn" onClick={() => setActiveTab("create")}>Create First Plan →</button>
            </div>
          ) : (
            <div className="sip-plan-grid">
              {activeSips.map(sip => (
                <SipPlanCard key={sip.sipId} sip={sip}
                  onExecute={executeSip} onPause={pauseSip}
                  onLoadContributions={loadContributions} loading={loading} />
              ))}
            </div>
          )}

          {pastSips.length > 0 && (
            <>
              <p className="sip-section-eye" style={{ marginTop: 40 }}>Closed Positions</p>
              <h2 className="sip-section-title" style={{ marginBottom: 20 }}>Completed &amp; Past Plans</h2>
              <div className="sip-plan-grid">
                {pastSips.map(sip => (
                  <SipPlanCard key={sip.sipId} sip={sip}
                    onExecute={executeSip} onPause={pauseSip}
                    onLoadContributions={loadContributions} loading={loading} />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* ══ CREATE NEW PLAN ══ */}
      {activeTab === "create" && (
        <section className="sip-section sip-fadein">
          <p className="sip-section-eye">New Auto-Invest Mandate</p>
          <h2 className="sip-section-title">Create SIP Plan</h2>
          <p className="sip-section-sub">
            Set up a recurring investment schedule. Debit happens automatically on your chosen frequency from your linked account.
          </p>

          <div className="sip-form-layout">
            {/* ── Left: form ── */}
            <div>
              <div className="sip-row">
                <div className="sip-field" style={{ margin: 0 }}>
                  <label className="sip-lbl">Fund / Asset Name <span className="sip-required">*</span></label>
                  <input className="sip-input" placeholder="e.g. Nifty 50 Index Fund"
                    value={form.fundName} onChange={e => upd("fundName", e.target.value)} />
                </div>
                <div className="sip-field" style={{ margin: 0 }}>
                  <label className="sip-lbl">Ticker Symbol <span className="sip-required">*</span></label>
                  <input className="sip-input" style={{ fontFamily: "monospace" }} placeholder="e.g. NIFTY50, VOO, BTC"
                    value={form.symbol} onChange={e => upd("symbol", e.target.value.toUpperCase())} />
                </div>
              </div>

              <div className="sip-field">
                <label className="sip-lbl">Investment Type <span className="sip-required">*</span></label>
                <select className="sip-select" value={form.investmentType} onChange={e => upd("investmentType", e.target.value)}>
                  <option value="STOCKS">Stocks — Equity in listed companies</option>
                  <option value="MUTUAL_FUNDS">Mutual Funds — Pooled professionally managed funds</option>
                  <option value="BONDS">Bonds — Fixed income instruments</option>
                  <option value="ETF">ETF — Exchange-traded index funds</option>
                  <option value="CRYPTOCURRENCY">Cryptocurrency — Digital assets</option>
                </select>
              </div>

              <div className="sip-row">
                <div className="sip-field" style={{ margin: 0 }}>
                  <label className="sip-lbl">Amount per Instalment <span className="sip-required">*</span></label>
                  <div className="sip-amt-wrap">
                    <span className="sip-amt-prefix">₹</span>
                    <input className="sip-input" type="number" min="100" step="100" placeholder="e.g. 5000"
                      value={form.amount} onChange={e => upd("amount", e.target.value)} />
                  </div>
                  <div className="sip-hint">Debited each instalment from your source account.</div>
                </div>
                <div className="sip-field" style={{ margin: 0 }}>
                  <label className="sip-lbl">Frequency <span className="sip-required">*</span></label>
                  <select className="sip-select" value={form.frequency} onChange={e => upd("frequency", e.target.value)}>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly (Recommended)</option>
                    <option value="QUARTERLY">Quarterly</option>
                    <option value="YEARLY">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="sip-row">
                <div className="sip-field" style={{ margin: 0 }}>
                  <label className="sip-lbl">Tenure <span className="sip-required">*</span></label>
                  <select className="sip-select" value={form.tenureMonths} onChange={e => upd("tenureMonths", e.target.value)}>
                    <option value="">— Select tenure —</option>
                    {TENURE_OPTIONS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
                  </select>
                </div>
                <div className="sip-field" style={{ margin: 0 }}>
                  <label className="sip-lbl">
                    Ref. Price / NAV {needsRefPrice ? <span className="sip-required">*</span> : <span className="sip-optional">(auto for STOCKS/ETF)</span>}
                  </label>
                  <div className="sip-amt-wrap">
                    <span className="sip-amt-prefix">₹</span>
                    <input className="sip-input" type="number" min="0" step="0.01"
                      placeholder={needsRefPrice ? "Current NAV / price" : "Auto-fetched live"}
                      value={form.referencePrice} onChange={e => upd("referencePrice", e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="sip-field">
                <label className="sip-lbl">Source Account <span className="sip-required">*</span></label>
                <select className="sip-select" value={form.sourceAccountId} onChange={e => upd("sourceAccountId", e.target.value)}>
                  <option value="">— Select account to debit —</option>
                  {accounts.map(a => (
                    <option key={a.accountId} value={a.accountId}>
                      {(a.accountType || "").replace(/_/g, " ")} · ****{String(a.accountNumber || "").slice(-4)} · {fmtINR(a.balance)}
                    </option>
                  ))}
                </select>
                <div className="sip-hint">Funds are debited from this account on each execution date.</div>
              </div>

              <div className="sip-row">
                <div className="sip-field" style={{ margin: 0 }}>
                  <label className="sip-lbl">Start Date <span className="sip-optional">(defaults to tomorrow)</span></label>
                  <input className="sip-input" type="date" value={form.startDate} onChange={e => upd("startDate", e.target.value)} />
                </div>
                <div className="sip-field" style={{ margin: 0 }}>
                  <label className="sip-lbl">Notes <span className="sip-optional">(optional)</span></label>
                  <input className="sip-input" placeholder="e.g. Retirement fund, child education"
                    value={form.notes} onChange={e => upd("notes", e.target.value)} />
                </div>
              </div>

              <button className="sip-submit"
                disabled={loading || !form.fundName || !form.symbol || !form.amount || !form.tenureMonths || !form.sourceAccountId}
                onClick={createSip}>
                {loading ? "Creating Plan…" : "Create Auto-Invest Plan →"}
              </button>
            </div>

            {/* ── Right: preview panel ── */}
            <div>
              <div className="sip-preview-panel">
                <div className="sip-preview-title">Plan Preview</div>
                <div className="sip-preview-row">
                  <span className="sip-preview-lbl">Fund</span>
                  <span className="sip-preview-val">{form.fundName || "—"}</span>
                </div>
                <div className="sip-preview-row">
                  <span className="sip-preview-lbl">Symbol</span>
                  <span className="sip-preview-val" style={{ fontFamily: "monospace" }}>{form.symbol || "—"}</span>
                </div>
                <div className="sip-preview-row">
                  <span className="sip-preview-lbl">Type</span>
                  <span className="sip-preview-val">{TYPE_META[form.investmentType]?.label || form.investmentType}</span>
                </div>
                <div className="sip-preview-row">
                  <span className="sip-preview-lbl">Amount / Cycle</span>
                  <span className="sip-preview-val">{form.amount ? fmtINR(form.amount) : "—"}</span>
                </div>
                <div className="sip-preview-row">
                  <span className="sip-preview-lbl">Frequency</span>
                  <span className="sip-preview-val">{FREQ_LABELS[form.frequency]}</span>
                </div>
                <div className="sip-preview-row">
                  <span className="sip-preview-lbl">Tenure</span>
                  <span className="sip-preview-val">{form.tenureMonths ? `${form.tenureMonths} months` : "—"}</span>
                </div>
                <hr className="sip-preview-divider" />
                <div className="sip-preview-total">
                  <span className="sip-preview-total-lbl">Total Commitment</span>
                  <span className="sip-preview-total-val">
                    {form.amount && form.tenureMonths
                      ? fmtINR(Number(form.amount) * Number(form.tenureMonths))
                      : "—"}
                  </span>
                </div>
                {form.amount && form.tenureMonths && (
                  <>
                    <hr className="sip-preview-divider" />
                    <div className="sip-preview-total">
                      <span className="sip-preview-total-lbl">Projected Value @ 12% p.a.</span>
                      <span className="sip-preview-projected-val">
                        {fmtINR(calcProjection(Number(form.amount), Number(form.tenureMonths), 12))}
                      </span>
                    </div>
                    <div className="sip-nudge">
                      <strong>Rupee Cost Averaging.</strong> Investing {fmtINR(form.amount)} consistently for {form.tenureMonths} months smooths out market volatility and builds disciplined wealth.
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ══ HISTORY ══ */}
      {activeTab === "history" && (
        <section className="sip-section sip-fadein">
          <p className="sip-section-eye">Contribution Ledger</p>
          <h2 className="sip-section-title">Instalment History</h2>
          <p className="sip-section-sub">
            {selectedSipId
              ? `Showing all contributions for SIP Plan #${selectedSipId}.`
              : "Select a plan from My Plans tab and click 'View History' to load contributions."}
          </p>

          {/* Plan selector */}
          {sips.length > 0 && (
            <div className="sip-field" style={{ maxWidth: 400, marginBottom: 28 }}>
              <label className="sip-lbl">Select Plan</label>
              <select className="sip-select" value={selectedSipId || ""} onChange={async e => {
                const id = Number(e.target.value);
                if (!id) return;
                setSelectedSipId(id);
                try {
                  const data = await request(`/api/sip/${id}/contributions`);
                  setContributions(Array.isArray(data) ? data : []);
                } catch (err) { showMsg(err.message, "err"); }
              }}>
                <option value="">— Select a SIP plan —</option>
                {sips.map(s => (
                  <option key={s.sipId} value={s.sipId}>
                    #{s.sipId} · {s.fundName} ({s.symbol}) · {FREQ_LABELS[s.frequency]} · {s.status}
                  </option>
                ))}
              </select>
            </div>
          )}

          {contributions.length === 0 ? (
            <div className="sip-empty">
              <div className="sip-empty-title">No contributions yet</div>
              <p className="sip-empty-sub">Execute a SIP plan to record the first instalment, or select a plan from the dropdown.</p>
            </div>
          ) : (
            <div className="sip-contrib-table-wrap">
              <table className="sip-contrib-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Reference</th>
                    <th>Amount</th>
                    <th>Units Purchased</th>
                    <th>Price / Unit</th>
                    <th>Status</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {contributions.map(c => {
                    const sm = STATUS_META[String(c.status || "").toUpperCase()] || { color: "#94a3b8" };
                    return (
                      <tr key={c.contributionId}>
                        <td>{fmtDate(c.contributionDate)}</td>
                        <td style={{ fontFamily: "monospace", fontSize: 11 }}>{c.referenceId || "—"}</td>
                        <td><strong>{fmtINR(c.amount)}</strong></td>
                        <td>{c.unitsPurchased != null ? Number(c.unitsPurchased).toFixed(4) : "—"}</td>
                        <td>{c.pricePerUnit != null ? fmtINR(c.pricePerUnit) : "—"}</td>
                        <td><span style={{ color: sm.color, fontWeight: 700 }}>{String(c.status || "").toUpperCase()}</span></td>
                        <td style={{ color: "var(--sip-sub)" }}>{c.remarks || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ══ CALCULATOR ══ */}
      {activeTab === "calculator" && (
        <section className="sip-section sip-fadein">
          <p className="sip-section-eye">Goal Planning</p>
          <h2 className="sip-section-title">SIP / DCA Calculator</h2>
          <p className="sip-section-sub">
            Project your wealth with Dollar-Cost Averaging. Adjust the sliders to model different investment scenarios.
          </p>

          <div className="sip-calc-grid">
            <div className="sip-calc-card">
              <div className="sip-calc-title">Investment Parameters</div>
              <div className="sip-field">
                <label className="sip-lbl">Monthly Investment</label>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div className="sip-amt-wrap" style={{ flex: 1 }}>
                    <span className="sip-amt-prefix">₹</span>
                    <input className="sip-input" type="number" value={calcAmount} onChange={e => setCalcAmount(Number(e.target.value))} />
                  </div>
                </div>
                <input type="range" className="sip-range" min="500" max="100000" step="500" value={calcAmount} onChange={e => setCalcAmount(Number(e.target.value))} />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--sip-sub)" }}><span>₹500</span><span>₹1,00,000</span></div>
              </div>
              <div className="sip-field">
                <label className="sip-lbl">Tenure (months)</label>
                <input className="sip-input" type="number" value={calcTenure} onChange={e => setCalcTenure(Number(e.target.value))} />
                <input type="range" className="sip-range" min="6" max="360" step="6" value={calcTenure} onChange={e => setCalcTenure(Number(e.target.value))} />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--sip-sub)" }}><span>6 mo</span><span>30 yr</span></div>
              </div>
              <div className="sip-field">
                <label className="sip-lbl">Expected Annual Return (%)</label>
                <input className="sip-input" type="number" min="1" max="30" step="0.5" value={calcReturn} onChange={e => setCalcReturn(Number(e.target.value))} />
                <input type="range" className="sip-range" min="1" max="30" step="0.5" value={calcReturn} onChange={e => setCalcReturn(Number(e.target.value))} />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--sip-sub)" }}><span>1%</span><span>30%</span></div>
              </div>
            </div>

            <div className="sip-calc-card">
              <div className="sip-calc-title">Projected Results</div>
              <div className="sip-calc-result">
                <div className="sip-calc-result-lbl">Projected Value</div>
                <div className="sip-calc-result-val">{fmtINR(projectedValue)}</div>
                <div className="sip-calc-result-sub">at {calcReturn}% p.a. compounded monthly for {calcTenure} months</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                {[
                  { lbl: "Total Invested", val: fmtINR(totalCalcInvested) },
                  { lbl: "Projected Gain", val: fmtINR(projectedGain) },
                  { lbl: "Return Multiple", val: `${(projectedValue / totalCalcInvested).toFixed(2)}×` },
                  { lbl: "Effective Period", val: `${Math.floor(calcTenure / 12)}y ${calcTenure % 12}m` },
                ].map(c => (
                  <div key={c.lbl} style={{ padding: "12px 14px", background: "var(--sip-card2)", border: "1px solid var(--sip-border)" }}>
                    <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--sip-sub)", marginBottom: 4 }}>{c.lbl}</div>
                    <div style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontWeight: 800, fontSize: 16, color: "var(--sip-text)" }}>{c.val}</div>
                  </div>
                ))}
              </div>

              <ResponsiveContainer width="100%" height={160} style={{ marginTop: 20 }}>
                <AreaChart data={Array.from({ length: Math.min(calcTenure, 60) }, (_, i) => {
                  const month = Math.round(((i + 1) / Math.min(calcTenure, 60)) * calcTenure);
                  return { month, value: Math.round(calcProjection(calcAmount, month, calcReturn)), invested: calcAmount * month };
                })}>
                  <defs>
                    <linearGradient id="sipGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--sip-border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 9, fill: "var(--sip-sub)" }} tickFormatter={v => `${v}m`} />
                  <YAxis tick={{ fontSize: 9, fill: "var(--sip-sub)" }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={v => fmtINR(v)} contentStyle={{ background: "var(--sip-card)", border: "1px solid var(--sip-border)", borderRadius: 0, fontSize: 12 }} />
                  <Area type="monotone" dataKey="invested" name="Invested" stroke="#475569" strokeWidth={1.5} fill="none" />
                  <Area type="monotone" dataKey="value" name="Projected" stroke="#8b5cf6" strokeWidth={2} fill="url(#sipGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      )}

      {/* ══ ANALYTICS ══ */}
      {activeTab === "analytics" && (
        <section className="sip-section sip-fadein">
          <p className="sip-section-eye">Portfolio Insights</p>
          <h2 className="sip-section-title">SIP Analytics</h2>
          <p className="sip-section-sub">Visualise your contribution history and plan performance across all active mandates.</p>

          <div className="sip-summary-strip" style={{ marginBottom: 40 }}>
            {[
              { lbl: "Total Plans",       val: sips.length },
              { lbl: "Active",            val: activeCount, cls: "sip-summary-cell-val--accent" },
              { lbl: "Total Invested",    val: fmtINR(totalInvested) },
              { lbl: "Net Gain / Loss",   val: `${pnlPositive ? "+" : ""}${fmtINR(totalValue - totalInvested)}`,
                cls: pnlPositive ? "sip-summary-cell-val--green" : "sip-summary-cell-val--red" },
            ].map(c => (
              <div key={c.lbl} className="sip-summary-cell">
                <div className="sip-summary-cell-lbl">{c.lbl}</div>
                <div className={`sip-summary-cell-val ${c.cls || ""}`}>{c.val}</div>
              </div>
            ))}
          </div>

          {/* Bar chart — per-plan contributions */}
          {activeSips.length > 0 ? (
            <div className="sip-chart-wrap" style={{ marginBottom: 32 }}>
              <div className="sip-chart-title">Invested vs Plan Amount · Active Plans</div>
              <p className="sip-chart-sub">Comparing total contributed against per-instalment amount for each active plan</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={activeSips.slice(0, 10).map(s => ({
                  name: s.symbol, contrib: toNum(s.totalContributed), amount: toNum(s.amount)
                }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--sip-border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--sip-sub)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--sip-sub)" }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={v => fmtINR(v)} contentStyle={{ background: "var(--sip-card)", border: "1px solid var(--sip-border)", borderRadius: 0, fontSize: 12 }} />
                  <Bar dataKey="contrib" name="Contributed" fill="#8b5cf6" radius={[2,2,0,0]} />
                  <Bar dataKey="amount"  name="Per Instalment" fill="#475569" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : null}

          {/* Contribution history chart */}
          {barChartData.length > 0 ? (
            <div className="sip-chart-wrap">
              <div className="sip-chart-title">Contribution Timeline · SIP #{selectedSipId}</div>
              <p className="sip-chart-sub">Amount executed per instalment over time</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--sip-border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--sip-sub)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--sip-sub)" }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={v => fmtINR(v)} contentStyle={{ background: "var(--sip-card)", border: "1px solid var(--sip-border)", borderRadius: 0, fontSize: 12 }} />
                  <Bar dataKey="amount" name="Contribution" fill="#a78bfa" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="sip-empty">
              <div className="sip-empty-title">No contribution data</div>
              <p className="sip-empty-sub">Execute a SIP plan to generate contribution records, then come back to view analytics.</p>
              <button className="sip-empty-btn" onClick={() => setActiveTab("plans")}>Go to My Plans</button>
            </div>
          )}
        </section>
      )}

      {/* ── Marketing ── */}
      <div className="sip-mkt-grid">
        {[
          { tag: "Goal-Based SIP", title: "Invest towards milestones, not markets", body: "Define your goal — retirement, education, or a home — and build an optimal SIP schedule to hit it.", dark: true },
          { tag: "Step-Up SIP", title: "Increase contributions as income grows", body: "Annually step up your SIP amount to match salary increments and compound wealth faster." },
          { tag: "Tax Saver", title: "ELSS SIPs for Section 80C benefits", body: "Invest in equity-linked savings schemes via monthly SIP and save taxes while building equity exposure." },
        ].map(card => (
          <div key={card.tag} className={`sip-mkt-card${card.dark ? " sip-mkt-card--dark" : ""}`}>
            <div className="sip-mkt-tag">{card.tag}</div>
            <div className="sip-mkt-title">{card.title}</div>
            <p className="sip-mkt-body">{card.body}</p>
            <div className="sip-mkt-cta"><button className="sip-mkt-btn">Learn More →</button></div>
          </div>
        ))}
      </div>

      {/* ── Upgrade banner ── */}
      <div className="sip-upgrade">
        <div>
          <div className="sip-upgrade-label">SIP + Protection</div>
          <div className="sip-upgrade-title">Bundle your SIP with term insurance at zero additional cost.</div>
        </div>
        <div className="sip-upgrade-btns">
          <button className="sip-upgrade-btn" onClick={() => navigate("/insurance")}>Explore Insurance</button>
          <button className="sip-upgrade-btn ghost" onClick={() => navigate("/investments")}>Investments Hub</button>
          <button className="sip-upgrade-btn ghost" onClick={() => navigate("/rewards")}>Rewards</button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
