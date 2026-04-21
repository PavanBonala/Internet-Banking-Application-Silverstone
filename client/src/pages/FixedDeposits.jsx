// REBUILT — Fixed Deposits · Silverstone Predictable Wealth Engine
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar,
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
const daysToLabel = (d) => {
  if (d < 30) return `${d}d`;
  if (d < 365) return `${Math.round(d / 30)}m`;
  return `${(d / 365).toFixed(1)}y`;
};
const daysFromNow = (date) => {
  if (!date) return null;
  return Math.ceil((new Date(date) - new Date()) / 86400000);
};

function calcMaturity(principal, ratePercent, tenureDays, cumulative = true) {
  if (!principal || !ratePercent || !tenureDays) return { maturity: 0, interest: 0 };
  const r = ratePercent / 100;
  const t = tenureDays / 365;
  const interest = cumulative
    ? principal * (Math.pow(1 + r / 4, 4 * t) - 1)
    : principal * r * t;
  return { maturity: principal + interest, interest };
}

const RATE_SCHEDULE = [
  { minDays: 7,    maxDays: 45,   rate: 3.0  },
  { minDays: 46,   maxDays: 90,   rate: 3.5  },
  { minDays: 91,   maxDays: 180,  rate: 4.5  },
  { minDays: 181,  maxDays: 364,  rate: 6.0  },
  { minDays: 365,  maxDays: 730,  rate: 6.7  },
  { minDays: 731,  maxDays: 1095, rate: 6.85 },
  { minDays: 1096, maxDays: 1825, rate: 7.0  },
  { minDays: 1826, maxDays: 3650, rate: 6.5  },
];

function getRateForDays(days) {
  const slab = RATE_SCHEDULE.find((s) => days >= s.minDays && days <= s.maxDays);
  return slab ? slab.rate : 6.7;
}

const TENURE_PRESETS = [
  { label: "15 Days",  days: 15   },
  { label: "1 Month",  days: 30   },
  { label: "3 Months", days: 90   },
  { label: "6 Months", days: 180  },
  { label: "1 Year",   days: 365  },
  { label: "2 Years",  days: 730  },
  { label: "3 Years",  days: 1095 },
  { label: "5 Years",  days: 1825 },
];

const STATUS_META = {
  ACTIVE:    { label: "Active",    color: "#4ade80", bg: "rgba(74,222,128,0.1)"  },
  MATURED:   { label: "Matured",   color: "#60a5fa", bg: "rgba(96,165,250,0.1)"  },
  CLOSED:    { label: "Closed",    color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
  WITHDRAWN: { label: "Withdrawn", color: "#fbbf24", bg: "rgba(251,191,36,0.1)"  },
};

const FD_CSS = `
[data-pub-theme="dark"] .fd-shell{--fd-bg:#07090f;--fd-card:#111827;--fd-card2:#0d1220;--fd-border:rgba(255,255,255,0.07);--fd-text:#e2e8f0;--fd-sub:#64748b;--fd-label:#94a3b8;--fd-accent:#10b981;--fd-green:#4ade80;--fd-red:#f87171;--fd-blue:#60a5fa;--fd-amber:#fbbf24;--fd-hover:rgba(255,255,255,0.03);--fd-input-bg:#0d1220;--fd-input-border:rgba(255,255,255,0.1);--fd-range-track:rgba(255,255,255,0.08);}
[data-pub-theme="light"] .fd-shell,.fd-shell{--fd-bg:#f5f7fa;--fd-card:#fff;--fd-card2:#fafbfc;--fd-border:#e4e8ef;--fd-text:#111827;--fd-sub:#6b7280;--fd-label:#4b5563;--fd-accent:#059669;--fd-green:#16a34a;--fd-red:#dc2626;--fd-blue:#2563eb;--fd-amber:#b45309;--fd-hover:#f8f9fb;--fd-input-bg:#fafbfc;--fd-input-border:#d1d5db;--fd-range-track:#d1d5db;}
.fd-shell{background:var(--fd-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--fd-text);font-size:14px;}
.fd-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.fd-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 70% 40%,rgba(16,185,129,0.10) 0%,transparent 55%),radial-gradient(ellipse at 10% 80%,rgba(5,150,105,0.07) 0%,transparent 50%);background-image:linear-gradient(rgba(255,255,255,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.018) 1px,transparent 1px);background-size:32px 32px;pointer-events:none;}
.fd-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#10b981 0%,transparent 70%);z-index:2;}
.fd-hero>*{position:relative;z-index:1;}
.fd-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.fd-hero-eye::before{content:'';display:inline-block;width:20px;height:1.5px;background:#10b981;flex-shrink:0;}
.fd-hero-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:38px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.04em;line-height:1.1;}
.fd-hero-sub{font-size:13px;color:rgba(255,255,255,0.42);margin:0 0 32px;max-width:580px;line-height:1.7;}
.fd-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.fd-hero-stat{display:flex;flex-direction:column;}
.fd-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.fd-hero-stat-val--accent{color:#6ee7b7;}
.fd-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.fd-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.fd-hero-btn{padding:10px 24px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.fd-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.fd-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.fd-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.fd-hero{padding:28px 20px 24px;}.fd-hero-title{font-size:26px;}.fd-hero-stats{gap:20px;}.fd-hero-stat-val{font-size:20px;}}
.fd-tabs{background:#000;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;padding:0 56px;position:sticky;top:0;z-index:40;overflow-x:auto;}
.fd-tab{padding:16px 20px;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.38);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;transition:all 0.15s;white-space:nowrap;font-family:inherit;}
.fd-tab:hover{color:rgba(255,255,255,0.7);}
.fd-tab.active{color:#fff;border-bottom-color:#10b981;}
@media(max-width:768px){.fd-tabs{padding:0 12px;}.fd-tab{padding:14px 12px;font-size:9px;}}
.fd-section{padding:48px 56px;}
.fd-section--alt{background:var(--fd-card2);}
.fd-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--fd-sub);margin-bottom:8px;}
.fd-section-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--fd-text);margin:0 0 6px;letter-spacing:-0.03em;}
.fd-section-sub{font-size:13px;color:var(--fd-sub);margin:0 0 28px;line-height:1.65;}
@media(max-width:768px){.fd-section,.fd-section--alt{padding:28px 18px;}}
.fd-section,.fd-section--alt{background-image:linear-gradient(rgba(0,0,0,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.02) 1px,transparent 1px);background-size:32px 32px;}
[data-pub-theme="dark"] .fd-section,[data-pub-theme="dark"] .fd-section--alt{background-image:linear-gradient(rgba(255,255,255,0.016) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.016) 1px,transparent 1px);}
.fd-summary-strip{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--fd-border);border-bottom:1px solid var(--fd-border);margin-bottom:40px;}
.fd-summary-cell{padding:22px 20px;border-right:1px solid var(--fd-border);display:flex;flex-direction:column;gap:4px;}
.fd-summary-cell:last-child{border-right:none;}
.fd-summary-cell-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--fd-sub);}
.fd-summary-cell-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--fd-text);letter-spacing:-0.02em;}
.fd-summary-cell-val--accent{color:var(--fd-accent);}
.fd-summary-cell-val--blue{color:var(--fd-blue);}
@media(max-width:700px){.fd-summary-strip{grid-template-columns:1fr 1fr;}.fd-summary-cell{border-bottom:1px solid var(--fd-border);}}
.fd-cards-grid{display:flex;flex-direction:column;gap:12px;margin-bottom:40px;}
.fd-card{background:var(--fd-card);border:1.5px solid var(--fd-border);overflow:hidden;transition:border-color 0.15s;}
.fd-card:hover{border-color:var(--fd-accent);}
.fd-card--closed{opacity:0.6;}
.fd-card-head{padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;flex-wrap:wrap;}
.fd-card-left{display:flex;align-items:center;gap:16px;min-width:0;}
.fd-card-id{font-family:monospace;font-size:12px;font-weight:800;letter-spacing:0.06em;color:var(--fd-label);}
.fd-card-principal{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--fd-text);letter-spacing:-0.02em;}
.fd-card-rate{font-size:13px;color:var(--fd-sub);}
.fd-card-right{display:flex;align-items:center;gap:24px;flex-shrink:0;}
.fd-card-maturity-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:800;color:var(--fd-text);}
.fd-card-maturity-lbl{font-size:11px;color:var(--fd-sub);text-align:right;}
.fd-card-badge{font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:3px 10px;border-radius:99px;}
.fd-card-chevron{color:var(--fd-sub);transition:transform 0.2s;flex-shrink:0;}
.fd-card-chevron--open{transform:rotate(180deg);}
.fd-maturity-alert{display:flex;align-items:center;gap:8px;padding:6px 20px;font-size:11px;font-weight:600;border-bottom:1px solid var(--fd-border);}
.fd-maturity-alert--near{background:rgba(251,191,36,0.07);color:var(--fd-amber);}
.fd-maturity-alert--matured{background:rgba(96,165,250,0.07);color:var(--fd-blue);}
.fd-maturity-alert--future{background:rgba(16,185,129,0.06);color:var(--fd-accent);}
.fd-maturity-alert-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex-shrink:0;}
.fd-card-body{border-top:1px solid var(--fd-border);padding:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
@media(max-width:700px){.fd-card-body{grid-template-columns:1fr 1fr;}}
.fd-card-detail-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--fd-label);margin-bottom:3px;}
.fd-card-detail-val{font-size:13px;font-weight:600;color:var(--fd-text);}
.fd-card-progress{grid-column:1/-1;margin-top:8px;}
.fd-card-progress-lbl{font-size:10px;color:var(--fd-sub);margin-bottom:6px;display:flex;justify-content:space-between;}
.fd-card-progress-track{height:4px;background:var(--fd-border);overflow:hidden;}
.fd-card-progress-fill{height:4px;background:var(--fd-accent);transition:width 0.4s;}
.fd-card-actions{grid-column:1/-1;padding-top:8px;border-top:1px solid var(--fd-border);margin-top:8px;}
.fd-withdraw-toggle{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:var(--fd-sub);cursor:pointer;padding:8px 0;background:none;border:none;font-family:inherit;}
.fd-withdraw-toggle:hover{color:var(--fd-red);}
.fd-withdraw-form{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-top:12px;}
.fd-withdraw-input{padding:10px 14px;border:1.5px solid var(--fd-input-border);background:var(--fd-input-bg);color:var(--fd-text);font-size:13px;font-family:inherit;outline:none;width:200px;}
.fd-withdraw-input:focus{border-color:var(--fd-red);}
.fd-withdraw-btn{padding:10px 20px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid rgba(248,113,113,0.4);color:var(--fd-red);background:transparent;cursor:pointer;transition:all 0.15s;font-family:inherit;}
.fd-withdraw-btn:hover:not(:disabled){background:var(--fd-red);color:#fff;border-color:var(--fd-red);}
.fd-withdraw-btn:disabled{opacity:0.4;cursor:not-allowed;}
.fd-create-layout{display:grid;grid-template-columns:1fr 360px;gap:40px;align-items:start;}
@media(max-width:960px){.fd-create-layout{grid-template-columns:1fr;}}
.fd-field{display:flex;flex-direction:column;gap:6px;margin-bottom:20px;}
.fd-lbl{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--fd-label);}
.fd-required{color:var(--fd-red);}
.fd-optional{color:var(--fd-sub);font-weight:400;text-transform:none;letter-spacing:0;}
.fd-input,.fd-select{padding:12px 14px;border:1.5px solid var(--fd-input-border);background:var(--fd-input-bg);color:var(--fd-text);font-size:13px;font-family:inherit;outline:none;transition:border-color 0.15s;width:100%;box-sizing:border-box;border-radius:0;}
.fd-input:focus,.fd-select:focus{border-color:var(--fd-accent);}
.fd-input::placeholder{color:var(--fd-sub);}
.fd-amt-wrap{display:flex;border:1.5px solid var(--fd-input-border);background:var(--fd-input-bg);transition:border-color 0.15s;}
.fd-amt-wrap:focus-within{border-color:var(--fd-accent);}
.fd-amt-prefix{padding:12px 14px;background:var(--fd-card2);border-right:1.5px solid var(--fd-input-border);font-size:10px;font-weight:800;letter-spacing:0.1em;color:var(--fd-label);display:flex;align-items:center;}
.fd-amt-wrap .fd-input{border:none;background:transparent;}
.fd-amt-wrap .fd-input:focus{border:none;}
.fd-hint{font-size:11px;color:var(--fd-sub);margin-top:3px;line-height:1.5;}
.fd-submit{padding:13px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;background:var(--fd-accent);color:#fff;border:1.5px solid var(--fd-accent);cursor:pointer;transition:opacity 0.15s;font-family:inherit;width:100%;}
.fd-submit:hover:not(:disabled){opacity:0.85;}
.fd-submit:disabled{opacity:0.4;cursor:not-allowed;}
.fd-msg{padding:12px 16px;font-size:13px;font-weight:600;border:1.5px solid;margin-bottom:16px;}
.fd-msg--ok{border-color:rgba(16,185,129,0.3);background:rgba(16,185,129,0.06);color:var(--fd-accent);}
.fd-msg--err{border-color:rgba(220,38,38,0.3);background:rgba(220,38,38,0.06);color:var(--fd-red);}
.fd-tenure-slider-wrap{margin-bottom:20px;}
.fd-slider-track{position:relative;height:4px;background:var(--fd-range-track);margin:14px 0;}
.fd-slider-fill{position:absolute;left:0;height:100%;background:var(--fd-accent);pointer-events:none;}
.fd-range{width:100%;cursor:pointer;-webkit-appearance:none;appearance:none;height:4px;background:transparent;position:relative;z-index:2;margin:0;}
.fd-range::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:var(--fd-accent);border:2px solid var(--fd-bg);cursor:pointer;box-shadow:0 0 0 3px var(--fd-card);}
.fd-range::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:var(--fd-accent);border:2px solid var(--fd-bg);cursor:pointer;}
.fd-tenure-labels{display:flex;justify-content:space-between;font-size:9px;color:var(--fd-sub);margin-top:4px;}
.fd-tenure-presets{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;}
.fd-preset-btn{padding:5px 12px;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;border:1.5px solid var(--fd-input-border);background:transparent;color:var(--fd-sub);cursor:pointer;transition:all 0.12s;font-family:inherit;}
.fd-preset-btn:hover,.fd-preset-btn.active{background:var(--fd-accent);border-color:var(--fd-accent);color:#fff;}
.fd-payout-toggle{display:flex;border:1.5px solid var(--fd-input-border);overflow:hidden;margin-bottom:4px;}
.fd-payout-opt{flex:1;padding:11px 14px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;border:none;background:transparent;color:var(--fd-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;text-align:center;}
.fd-payout-opt.active{background:var(--fd-accent);color:#fff;}
.fd-payout-divider{width:1px;background:var(--fd-input-border);flex-shrink:0;}
.fd-preview-panel{background:var(--fd-card);border:1.5px solid var(--fd-border);padding:24px;position:sticky;top:80px;}
.fd-preview-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--fd-text);margin:0 0 18px;letter-spacing:-0.02em;}
.fd-preview-row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--fd-border);font-size:13px;}
.fd-preview-row:last-child{border-bottom:none;}
.fd-preview-lbl{color:var(--fd-sub);}
.fd-preview-val{font-weight:700;color:var(--fd-text);}
.fd-preview-divider{border:none;border-top:1px solid var(--fd-border);margin:8px 0;}
.fd-preview-total{padding:14px 0 0;}
.fd-preview-total-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--fd-label);margin-bottom:6px;}
.fd-preview-total-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:28px;font-weight:800;color:var(--fd-accent);}
.fd-preview-interest{font-size:12px;color:var(--fd-sub);margin-top:4px;}
.fd-maturity-date-badge{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1.5px solid rgba(16,185,129,0.25);background:rgba(16,185,129,0.06);margin-top:12px;}
.fd-maturity-date-badge-icon{color:var(--fd-accent);flex-shrink:0;}
.fd-maturity-date-badge-text{font-size:12px;font-weight:600;color:var(--fd-text);}
.fd-maturity-date-badge-sub{font-size:10px;color:var(--fd-sub);}
.fd-auto-renew-row{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-top:1px solid var(--fd-border);margin-top:8px;}
.fd-auto-renew-lbl{font-size:12px;font-weight:600;color:var(--fd-text);}
.fd-toggle-switch{position:relative;width:36px;height:20px;cursor:pointer;display:flex;align-items:center;}
.fd-toggle-switch input{opacity:0;width:0;height:0;position:absolute;}
.fd-toggle-track{position:absolute;inset:0;background:var(--fd-range-track);transition:background 0.2s;border-radius:10px;}
.fd-toggle-knob{position:absolute;top:2px;left:2px;width:16px;height:16px;background:#fff;border-radius:50%;transition:transform 0.2s;box-shadow:0 1px 4px rgba(0,0,0,0.2);}
.fd-toggle-switch input:checked ~ .fd-toggle-track{background:var(--fd-accent);}
.fd-toggle-switch input:checked ~ .fd-toggle-knob{transform:translateX(16px);}
.fd-rate-table-wrap{border:1.5px solid var(--fd-border);overflow:hidden;margin-bottom:32px;}
.fd-rate-table{width:100%;border-collapse:collapse;}
.fd-rate-table th{padding:10px 16px;text-align:left;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--fd-label);background:var(--fd-card2);border-bottom:1px solid var(--fd-border);}
.fd-rate-table td{padding:13px 16px;border-bottom:1px solid var(--fd-border);color:var(--fd-text);font-size:13px;}
.fd-rate-table tr:last-child td{border-bottom:none;}
.fd-rate-table tr:hover td{background:var(--fd-hover);}
.fd-rate-highlight{font-weight:800;color:var(--fd-accent);font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;}
.fd-rate-bar-wrap{height:4px;background:var(--fd-border);margin-top:4px;width:120px;}
.fd-rate-bar{height:4px;background:var(--fd-accent);}
.fd-idle-nudge{display:flex;align-items:flex-start;gap:16px;padding:18px 20px;border:1.5px solid rgba(16,185,129,0.2);background:rgba(16,185,129,0.04);margin-bottom:32px;}
.fd-idle-nudge-icon{color:var(--fd-accent);flex-shrink:0;margin-top:2px;}
.fd-idle-nudge-title{font-size:13px;font-weight:700;color:var(--fd-text);margin-bottom:4px;}
.fd-idle-nudge-body{font-size:12px;color:var(--fd-sub);line-height:1.6;}
.fd-idle-nudge-cta{margin-top:8px;padding:8px 18px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:var(--fd-accent);color:#fff;border:none;cursor:pointer;font-family:inherit;}
.fd-chart-wrap{border:1.5px solid var(--fd-border);background:var(--fd-card);padding:20px;margin-bottom:32px;}
.fd-chart-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--fd-text);margin:0 0 4px;letter-spacing:-0.02em;}
.fd-chart-sub{font-size:12px;color:var(--fd-sub);margin:0 0 16px;}
.fd-empty{text-align:center;padding:52px 24px;background:var(--fd-card);border:1.5px solid var(--fd-border);}
.fd-empty-icon{display:flex;align-items:center;justify-content:center;width:52px;height:52px;margin:0 auto 16px;color:var(--fd-label);}
.fd-empty-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;margin-bottom:8px;color:var(--fd-text);}
.fd-empty-sub{font-size:13px;color:var(--fd-sub);margin-bottom:20px;line-height:1.6;max-width:360px;margin-left:auto;margin-right:auto;}
.fd-empty-btn{padding:12px 28px;background:var(--fd-accent);color:#fff;border:none;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;font-family:inherit;}
.fd-mkt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--fd-border);}
.fd-mkt-card{padding:35px 28px;background:var(--fd-card);border-right:1px solid var(--fd-border);border-bottom:1px solid var(--fd-border);display:flex;flex-direction:column;}
.fd-mkt-card:last-child{border-right:none;}
.fd-mkt-card--dark{background:#000!important;}
.fd-mkt-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--fd-sub);margin-bottom:10px;}
.fd-mkt-card--dark .fd-mkt-tag{color:rgba(255,255,255,0.35);}
.fd-mkt-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--fd-text);margin-bottom:12px;line-height:1.35;}
.fd-mkt-card--dark .fd-mkt-title{color:#fff;}
.fd-mkt-body{font-size:13px;color:var(--fd-sub);line-height:1.6;flex:1;}
.fd-mkt-card--dark .fd-mkt-body{color:rgba(255,255,255,0.4);}
.fd-mkt-cta{margin-top:20px;}
.fd-mkt-btn{padding:10px 22px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:1.5px solid var(--fd-border);color:var(--fd-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.fd-mkt-card--dark .fd-mkt-btn{border-color:rgba(255,255,255,0.2);color:rgba(255,255,255,0.5);}
.fd-mkt-btn:hover{background:var(--fd-accent);border-color:var(--fd-accent);color:#fff;}
@media(max-width:900px){.fd-mkt-grid{grid-template-columns:1fr;}.fd-mkt-card{border-right:none;}}
.fd-upgrade{background:#000;color:#fff;padding:40px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.fd-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.fd-upgrade-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.02em;}
.fd-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.fd-upgrade-btn{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;font-family:inherit;}
.fd-upgrade-btn:hover{background:transparent;color:#fff;}
.fd-upgrade-btn.ghost{background:transparent;color:#fff;}
.fd-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.fd-upgrade{padding:28px 20px;}}
@keyframes fdUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.fd-fadein{animation:fdUp 0.3s ease forwards;}
`;

/* ═══════════════════════════ FD CARD ═══════════════════════════ */
function FdCard({ fd, onWithdraw, loading }) {
  const [open, setOpen] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [password, setPassword] = useState("");

  const sm = STATUS_META[String(fd.status || "").toUpperCase()] ||
    { label: fd.status, color: "#94a3b8", bg: "rgba(148,163,184,0.1)" };
  const daysLeft = daysFromNow(fd.maturityDate);
  const isActive = String(fd.status || "").toUpperCase() === "ACTIVE";
  const isClosed = ["CLOSED", "WITHDRAWN"].includes(String(fd.status || "").toUpperCase());

  const pct = useMemo(() => {
    if (!fd.startDate || !fd.maturityDate) return 0;
    const total = new Date(fd.maturityDate) - new Date(fd.startDate);
    const elapsed = Date.now() - new Date(fd.startDate);
    return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
  }, [fd.startDate, fd.maturityDate]);

  const maturityAlert = useMemo(() => {
    if (!isActive || daysLeft === null) return null;
    if (daysLeft <= 0) return { cls: "fd-maturity-alert--matured", msg: "This FD has matured and is ready for withdrawal." };
    if (daysLeft <= 30) return { cls: "fd-maturity-alert--near", msg: `Matures in ${daysLeft} days \u2014 ${fmtDate(fd.maturityDate)}. Consider renewing.` };
    return { cls: "fd-maturity-alert--future", msg: `Matures ${fmtDate(fd.maturityDate)} \u00b7 ${daysLeft} days remaining.` };
  }, [isActive, daysLeft, fd.maturityDate]);

  return (
    <div className={`fd-card${isClosed ? " fd-card--closed" : ""}`}>
      {maturityAlert && (
        <div className={`fd-maturity-alert ${maturityAlert.cls}`}>
          <span className="fd-maturity-alert-dot" />
          {maturityAlert.msg}
        </div>
      )}
      <div
        className="fd-card-head"
        onClick={() => setOpen((o) => !o)}
        role="button" tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setOpen((o) => !o)}
      >
        <div className="fd-card-left">
          <div className="fd-card-id">{fd.fdNumber || `#${fd.fdId}`}</div>
          <div>
            <div className="fd-card-principal">{fmtINR(fd.principal)}</div>
            <div className="fd-card-rate">@ {fd.annualInterestRate}% p.a. &middot; {daysToLabel(fd.tenureDays)}</div>
          </div>
        </div>
        <div className="fd-card-right">
          <div>
            <div className="fd-card-maturity-val">{fmtINR(fd.maturityAmount)}</div>
            <div className="fd-card-maturity-lbl">at maturity</div>
          </div>
          <span className="fd-card-badge" style={{ background: sm.bg, color: sm.color }}>{sm.label}</span>
          <svg className={`fd-card-chevron${open ? " fd-card-chevron--open" : ""}`}
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>

      {open && (
        <div className="fd-fadein">
          <div className="fd-card-body">
            {[
              { lbl: "FD Number",       val: fd.fdNumber || "\u2014" },
              { lbl: "Interest Rate",   val: `${fd.annualInterestRate}% p.a.` },
              { lbl: "Tenure",          val: `${fd.tenureDays} days (${daysToLabel(fd.tenureDays)})` },
              { lbl: "Start Date",      val: fmtDate(fd.startDate) },
              { lbl: "Maturity Date",   val: fmtDate(fd.maturityDate) },
              { lbl: "Interest Earned", val: fmtINR(toNum(fd.maturityAmount) - toNum(fd.principal)) },
              { lbl: "Auto-Renew",      val: fd.autoRenew ? "Yes" : "No" },
              { lbl: "Grace Period",    val: `${fd.gracePeriodDays ?? 10} days` },
              { lbl: "Source Account",  val: fd.sourceAccountNumber ? `****${String(fd.sourceAccountNumber).slice(-4)}` : `#${fd.sourceAccountId}` },
              ...(fd.closedDate ? [{ lbl: "Closed Date", val: fmtDate(fd.closedDate) }] : []),
              ...(toNum(fd.penaltyAmount) > 0 ? [{ lbl: "Penalty", val: fmtINR(fd.penaltyAmount) }] : []),
              ...(toNum(fd.netPayout) > 0 ? [{ lbl: "Net Payout", val: fmtINR(fd.netPayout) }] : []),
            ].map(({ lbl, val }) => (
              <div key={lbl}>
                <div className="fd-card-detail-lbl">{lbl}</div>
                <div className="fd-card-detail-val">{val}</div>
              </div>
            ))}
            <div className="fd-card-progress">
              <div className="fd-card-progress-lbl"><span>Elapsed</span><span>{pct}%</span></div>
              <div className="fd-card-progress-track">
                <div className="fd-card-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
            {isActive && (
              <div className="fd-card-actions">
                <button className="fd-withdraw-toggle" onClick={() => setShowWithdraw((s) => !s)}>
                  {showWithdraw ? "\u25b2 Cancel" : "\u25bc Withdraw this FD (premature or at maturity)"}
                </button>
                {showWithdraw && (
                  <div className="fd-withdraw-form">
                    <input className="fd-withdraw-input" type="password" placeholder="Confirm your password"
                      value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button className="fd-withdraw-btn" disabled={loading || !password}
                      onClick={() => { onWithdraw(fd.fdId, password); setPassword(""); setShowWithdraw(false); }}>
                      Confirm Withdrawal
                    </button>
                    <span style={{ fontSize: 11, color: "var(--fd-sub)", alignSelf: "center" }}>
                      Premature withdrawal may attract penalty.
                    </span>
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

/* ═══════════════════════════ MAIN ═══════════════════════════ */
const INITIAL_FORM = { principal: "", tenureDays: 365, sourceAccountId: "", autoRenew: false, cumulative: true, notes: "", startDate: "" };

export default function FixedDeposits({ customerId, accounts: propAccounts = [], onBack }) {
  const navigate = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };

  const [activeTab, setActiveTab] = useState("overview");
  const [fds, setFds] = useState([]);
  const [accounts, setAccounts] = useState(propAccounts);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "ok" });

  const showMsg = (text, type = "ok") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "ok" }), 8000); };
  const upd = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const rate = useMemo(() => getRateForDays(form.tenureDays), [form.tenureDays]);
  const { maturity, interest } = useMemo(
    () => calcMaturity(toNum(form.principal), rate, form.tenureDays, form.cumulative),
    [form.principal, rate, form.tenureDays, form.cumulative]
  );
  const maturityDate = useMemo(() => {
    const s = form.startDate ? new Date(form.startDate) : new Date();
    s.setDate(s.getDate() + Number(form.tenureDays));
    return s;
  }, [form.startDate, form.tenureDays]);
  const sliderPct = useMemo(() => ((form.tenureDays - 7) / (3650 - 7)) * 100, [form.tenureDays]);

  const loadFds = useCallback(async () => {
    if (!customerId) return;
    const data = await request(`/api/deposits/${customerId}`);
    setFds(Array.isArray(data) ? data : []);
  }, [customerId]);

  useEffect(() => { loadFds().catch((e) => showMsg(e.message, "err")); }, [loadFds]);

  useEffect(() => {
    if (propAccounts.length > 0) { setAccounts(propAccounts); return; }
    if (!customerId) return;
    request(`/api/accounts/customer/${customerId}`).then((d) => setAccounts(Array.isArray(d) ? d : [])).catch(() => {});
  }, [customerId, propAccounts]);

  const activeFds = useMemo(() => fds.filter((f) => String(f.status || "").toUpperCase() === "ACTIVE"), [fds]);
  const totalPrincipal = useMemo(() => activeFds.reduce((s, f) => s + toNum(f.principal), 0), [activeFds]);
  const totalAtMaturity = useMemo(() => activeFds.reduce((s, f) => s + toNum(f.maturityAmount), 0), [activeFds]);
  const totalInterestEarning = useMemo(() => totalAtMaturity - totalPrincipal, [totalAtMaturity, totalPrincipal]);
  const idleAccount = useMemo(() => accounts.find((a) => toNum(a.balance) > 10000 && String(a.accountType || "").toUpperCase().includes("SAVING")), [accounts]);

  const maturityChartData = useMemo(() =>
    activeFds.filter((f) => f.maturityDate).sort((a, b) => new Date(a.maturityDate) - new Date(b.maturityDate))
      .map((f) => ({ name: fmtDate(f.maturityDate), principal: toNum(f.principal), interest: toNum(f.maturityAmount) - toNum(f.principal) })),
    [activeFds]);

  const growthChartData = useMemo(() => {
    if (!form.principal || !form.tenureDays) return [];
    return Array.from({ length: 8 }, (_, i) => {
      const days = Math.round(((i + 1) / 8) * form.tenureDays);
      const { maturity: m } = calcMaturity(toNum(form.principal), rate, days, form.cumulative);
      return { period: `${Math.round(days / 30)}m`, value: Math.round(m), invested: Math.round(toNum(form.principal)) };
    });
  }, [form.principal, form.tenureDays, rate, form.cumulative]);

  const createFd = async () => {
    if (!form.principal || !form.tenureDays || !form.sourceAccountId) { showMsg("Principal, tenure and source account are required.", "err"); return; }
    try {
      setLoading(true);
      const res = await request(`/api/deposits/fd/${customerId}`, "POST", {
        principal: Number(form.principal), annualInterestRate: rate, tenureDays: Number(form.tenureDays),
        sourceAccountId: Number(form.sourceAccountId), autoRenew: form.autoRenew, gracePeriodDays: 10,
        startDate: form.startDate || null, notes: form.notes || null,
      });
      showMsg(`FD created! ${res.fdNumber} \u00b7 ${fmtINR(res.principal)} @ ${res.annualInterestRate}% \u00b7 Matures ${fmtDate(res.maturityDate)}`, "ok");
      setForm(INITIAL_FORM); await loadFds(); setActiveTab("overview");
    } catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  const withdrawFd = async (fdId, password) => {
    try {
      setLoading(true);
      await request(`/api/deposits/${fdId}/withdraw`, "POST", { userId: customerId, password });
      showMsg("FD withdrawn successfully.", "ok"); await loadFds();
    } catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  return (
    <div className="fd-shell">
      <style>{FD_CSS}</style>
      <Navbar activeTab="fixedDeposits" onLogout={logout} />

      <section className="fd-hero">
        <p className="fd-hero-eye">Capital Preservation</p>
        <h1 className="fd-hero-title">Fixed Deposits &middot; Predictable Wealth</h1>
        <p className="fd-hero-sub">Guaranteed returns with zero market risk. Lock in today&rsquo;s rates and watch your money compound &mdash; quarter by quarter, year by year.</p>
        <div className="fd-hero-stats">
          {[
            { val: fmtINR(totalPrincipal),      lbl: "Principal Locked",  cls: "" },
            { val: fmtINR(totalAtMaturity),      lbl: "Total at Maturity", cls: "fd-hero-stat-val--accent" },
            { val: fmtINR(totalInterestEarning), lbl: "Interest Earning",  cls: "fd-hero-stat-val--accent" },
            { val: activeFds.length,             lbl: "Active FDs",        cls: "" },
          ].map((s) => (
            <div key={s.lbl} className="fd-hero-stat">
              <div className={`fd-hero-stat-val ${s.cls}`}>{s.val}</div>
              <div className="fd-hero-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="fd-hero-actions">
          <button className="fd-hero-btn fd-hero-btn--solid" onClick={() => setActiveTab("book")}>Book New FD</button>
          <button className={`fd-hero-btn${activeTab === "overview" ? " fd-hero-btn--solid" : ""}`} onClick={() => setActiveTab("overview")}>My FDs</button>
          <button className={`fd-hero-btn${activeTab === "rates" ? " fd-hero-btn--solid" : ""}`} onClick={() => setActiveTab("rates")}>Rate Card</button>
          <button className={`fd-hero-btn${activeTab === "analytics" ? " fd-hero-btn--solid" : ""}`} onClick={() => setActiveTab("analytics")}>Analytics</button>
          <button className="fd-hero-btn" onClick={() => navigate("/sip")}>Auto-Invest (SIP)</button>
        </div>
      </section>

      {msg.text && <div style={{ padding: "16px 56px 0" }}><div className={`fd-msg fd-msg--${msg.type} fd-fadein`}>{msg.text}</div></div>}

      <nav className="fd-tabs" role="tablist">
        {[{ id: "overview", label: "My FDs" }, { id: "book", label: "Book New FD" }, { id: "rates", label: "Rate Card" }, { id: "analytics", label: "Analytics" }].map((t) => (
          <button key={t.id} role="tab" aria-selected={activeTab === t.id}
            className={`fd-tab${activeTab === t.id ? " active" : ""}`} onClick={() => setActiveTab(t.id)}>{t.label}</button>
        ))}
      </nav>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <section className="fd-section fd-fadein">
          <p className="fd-section-eye">Active Fixed Deposit Register</p>
          <h2 className="fd-section-title">My Fixed Deposits</h2>
          <p className="fd-section-sub">{activeFds.length > 0 ? `${activeFds.length} active FD${activeFds.length !== 1 ? "s" : ""} \u00b7 Principal: ${fmtINR(totalPrincipal)} \u00b7 At maturity: ${fmtINR(totalAtMaturity)}` : "No active FDs. Book your first Fixed Deposit below."}</p>
          {idleAccount && activeFds.length === 0 && (
            <div className="fd-idle-nudge">
              <svg className="fd-idle-nudge-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <div>
                <div className="fd-idle-nudge-title">You have {fmtINR(idleAccount.balance)} sitting idle in your Savings account</div>
                <div className="fd-idle-nudge-body">Earn up to {getRateForDays(365)}% p.a. by locking it in a 1-year Fixed Deposit. Guaranteed returns, zero market risk.</div>
                <button className="fd-idle-nudge-cta" onClick={() => setActiveTab("book")}>Book FD Now &rarr;</button>
              </div>
            </div>
          )}
          <div className="fd-summary-strip">
            {[{ lbl: "Total FDs", val: fds.length }, { lbl: "Active", val: activeFds.length, cls: "fd-summary-cell-val--accent" }, { lbl: "Principal", val: fmtINR(totalPrincipal) }, { lbl: "Interest Earning", val: fmtINR(totalInterestEarning), cls: "fd-summary-cell-val--blue" }].map((c) => (
              <div key={c.lbl} className="fd-summary-cell"><div className="fd-summary-cell-lbl">{c.lbl}</div><div className={`fd-summary-cell-val ${c.cls || ""}`}>{c.val}</div></div>
            ))}
          </div>
          {fds.length === 0 ? (
            <div className="fd-empty">
              <div className="fd-empty-icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
              <div className="fd-empty-title">No Fixed Deposits yet</div>
              <p className="fd-empty-sub">Lock in guaranteed returns today. Book your first FD in minutes with no paperwork.</p>
              <button className="fd-empty-btn" onClick={() => setActiveTab("book")}>Book First FD &rarr;</button>
            </div>
          ) : (
            <div className="fd-cards-grid">{fds.map((fd) => <FdCard key={fd.fdId} fd={fd} onWithdraw={withdrawFd} loading={loading} />)}</div>
          )}
        </section>
      )}

      {/* BOOK */}
      {activeTab === "book" && (
        <section className="fd-section fd-fadein">
          <p className="fd-section-eye">New Fixed Deposit</p>
          <h2 className="fd-section-title">Book a Fixed Deposit</h2>
          <p className="fd-section-sub">Drag the tenure slider &mdash; rates and maturity value update in real-time.</p>
          <div className="fd-create-layout">
            <div>
              <div className="fd-field">
                <label className="fd-lbl">Principal Amount <span className="fd-required">*</span></label>
                <div className="fd-amt-wrap">
                  <span className="fd-amt-prefix">&#8377;</span>
                  <input className="fd-input" type="number" min="1000" step="1000" placeholder="e.g. 1,00,000" value={form.principal} onChange={(e) => upd("principal", e.target.value)} />
                </div>
                <div className="fd-hint">Minimum &#8377;1,000. Debited from source account on booking.</div>
              </div>

              <div className="fd-tenure-slider-wrap">
                <div className="fd-lbl" style={{ marginBottom: 8 }}>Tenure &mdash; <strong style={{ color: "var(--fd-accent)" }}>{daysToLabel(form.tenureDays)}</strong> ({form.tenureDays} days)</div>
                <div className="fd-slider-track">
                  <div className="fd-slider-fill" style={{ width: `${sliderPct}%` }} />
                  <input type="range" className="fd-range" min="7" max="3650" step="1" value={form.tenureDays} onChange={(e) => upd("tenureDays", Number(e.target.value))} />
                </div>
                <div className="fd-tenure-labels"><span>7 Days</span><span>6 Months</span><span>1 Year</span><span>5 Years</span><span>10 Years</span></div>
                <div className="fd-tenure-presets">
                  {TENURE_PRESETS.map((p) => (
                    <button key={p.days} className={`fd-preset-btn${form.tenureDays === p.days ? " active" : ""}`} onClick={() => upd("tenureDays", p.days)}>{p.label}</button>
                  ))}
                </div>
              </div>

              <div className="fd-field" style={{ marginTop: 8 }}>
                <div className="fd-lbl">Applicable Rate (auto-set by slab)</div>
                <div style={{ padding: "10px 14px", border: "1.5px solid var(--fd-border)", background: "var(--fd-card2)", display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontSize: 24, fontWeight: 800, color: "var(--fd-accent)" }}>{rate}%</span>
                  <span style={{ fontSize: 11, color: "var(--fd-sub)" }}>p.a. &middot; Compounded quarterly</span>
                </div>
              </div>

              <div className="fd-field">
                <label className="fd-lbl">Interest Type</label>
                <div className="fd-payout-toggle">
                  <button className={`fd-payout-opt${form.cumulative ? " active" : ""}`} onClick={() => upd("cumulative", true)}>Cumulative (reinvest)</button>
                  <div className="fd-payout-divider" />
                  <button className={`fd-payout-opt${!form.cumulative ? " active" : ""}`} onClick={() => upd("cumulative", false)}>Non-Cumulative (payout)</button>
                </div>
                <div className="fd-hint">{form.cumulative ? "Interest compounded quarterly, paid at maturity \u2014 maximum growth." : "Simple interest paid periodically to your savings account."}</div>
              </div>

              <div className="fd-field">
                <label className="fd-lbl">Source Account <span className="fd-required">*</span></label>
                <select className="fd-select" value={form.sourceAccountId} onChange={(e) => upd("sourceAccountId", e.target.value)}>
                  <option value="">&#8212; Select account to debit &#8212;</option>
                  {accounts.map((a) => <option key={a.accountId} value={a.accountId}>{(a.accountType || "").replace(/_/g, " ")} &middot; ****{String(a.accountNumber || "").slice(-4)} &middot; {fmtINR(a.balance)}</option>)}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                <div className="fd-field" style={{ margin: 0 }}>
                  <label className="fd-lbl">Start Date <span className="fd-optional">(defaults today)</span></label>
                  <input className="fd-input" type="date" value={form.startDate} onChange={(e) => upd("startDate", e.target.value)} />
                </div>
                <div className="fd-field" style={{ margin: 0 }}>
                  <label className="fd-lbl">Notes <span className="fd-optional">(optional)</span></label>
                  <input className="fd-input" placeholder="e.g. Emergency fund" value={form.notes} onChange={(e) => upd("notes", e.target.value)} />
                </div>
              </div>

              <button className="fd-submit" disabled={loading || !form.principal || !form.tenureDays || !form.sourceAccountId} onClick={createFd}>
                {loading ? "Creating FD\u2026" : "Lock In Fixed Deposit \u2192"}
              </button>
            </div>

            <div>
              <div className="fd-preview-panel">
                <div className="fd-preview-title">Maturity Calculator</div>
                <div className="fd-preview-row"><span className="fd-preview-lbl">Principal</span><span className="fd-preview-val">{form.principal ? fmtINR(form.principal) : "\u2014"}</span></div>
                <div className="fd-preview-row"><span className="fd-preview-lbl">Rate</span><span className="fd-preview-val">{rate}% p.a.</span></div>
                <div className="fd-preview-row"><span className="fd-preview-lbl">Tenure</span><span className="fd-preview-val">{form.tenureDays} days</span></div>
                <div className="fd-preview-row"><span className="fd-preview-lbl">Type</span><span className="fd-preview-val">{form.cumulative ? "Cumulative" : "Non-Cumulative"}</span></div>
                <hr className="fd-preview-divider" />
                <div className="fd-preview-total">
                  <div className="fd-preview-total-lbl">Maturity Value</div>
                  <div className="fd-preview-total-val">{form.principal ? fmtINR(maturity) : "\u2014"}</div>
                  {form.principal && <div className="fd-preview-interest">Principal {fmtINR(form.principal)} + Interest {fmtINR(interest)}</div>}
                </div>
                {form.principal && (
                  <div className="fd-maturity-date-badge">
                    <svg className="fd-maturity-date-badge-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    <div>
                      <div className="fd-maturity-date-badge-text">Available {fmtDate(maturityDate.toISOString().split("T")[0])}</div>
                      <div className="fd-maturity-date-badge-sub">{Math.ceil((maturityDate - new Date()) / 86400000)} days from today</div>
                    </div>
                  </div>
                )}
                <div className="fd-auto-renew-row">
                  <span className="fd-auto-renew-lbl">Auto-Renew at Maturity</span>
                  <label className="fd-toggle-switch">
                    <input type="checkbox" checked={form.autoRenew} onChange={(e) => upd("autoRenew", e.target.checked)} />
                    <div className="fd-toggle-track" /><div className="fd-toggle-knob" />
                  </label>
                </div>
              </div>
              {growthChartData.length > 0 && (
                <div className="fd-chart-wrap" style={{ marginTop: 16 }}>
                  <div className="fd-chart-title">Growth Curve</div>
                  <p className="fd-chart-sub">Compounding over the tenure</p>
                  <ResponsiveContainer width="100%" height={160}>
                    <AreaChart data={growthChartData}>
                      <defs><linearGradient id="fdGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--fd-border)" />
                      <XAxis dataKey="period" tick={{ fontSize: 9, fill: "var(--fd-sub)" }} />
                      <YAxis tick={{ fontSize: 9, fill: "var(--fd-sub)" }} tickFormatter={(v) => `\u20b9${(v/1000).toFixed(0)}K`} />
                      <Tooltip formatter={(v) => fmtINR(v)} contentStyle={{ background: "var(--fd-card)", border: "1px solid var(--fd-border)", borderRadius: 0, fontSize: 12 }} />
                      <Area type="monotone" dataKey="invested" name="Principal" stroke="#475569" strokeWidth={1.5} fill="none" />
                      <Area type="monotone" dataKey="value" name="Maturity Value" stroke="#10b981" strokeWidth={2} fill="url(#fdGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* RATE CARD */}
      {activeTab === "rates" && (
        <section className="fd-section fd-fadein">
          <p className="fd-section-eye">Silverstone Rates</p>
          <h2 className="fd-section-title">FD Rate Card</h2>
          <p className="fd-section-sub">Current applicable interest rates. Rates are locked at booking. Senior citizens receive an additional 0.5% p.a.</p>
          <div className="fd-rate-table-wrap">
            <table className="fd-rate-table">
              <thead><tr><th>Tenure</th><th>Rate (p.a.)</th><th>&#8377;1L grows to (Cumulative)</th><th>Visual</th></tr></thead>
              <tbody>
                {RATE_SCHEDULE.map((s) => {
                  const midDays = Math.round((s.minDays + s.maxDays) / 2);
                  const { maturity: m } = calcMaturity(100000, s.rate, midDays, true);
                  return (
                    <tr key={s.minDays}>
                      <td>{daysToLabel(s.minDays)} &ndash; {daysToLabel(s.maxDays)}</td>
                      <td><span className="fd-rate-highlight">{s.rate}%</span></td>
                      <td style={{ fontWeight: 700 }}>{fmtINR(m)}</td>
                      <td><div className="fd-rate-bar-wrap"><div className="fd-rate-bar" style={{ width: `${Math.min(100, Math.round(((s.rate - 2.5) / 5) * 100))}%` }} /></div></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "16px", background: "var(--fd-card2)", border: "1.5px solid var(--fd-border)", fontSize: 12, color: "var(--fd-sub)", lineHeight: 1.7 }}>
            <strong style={{ color: "var(--fd-text)" }}>Disclaimer:</strong> Rates are indicative. TDS at 10% on interest exceeding &#8377;40,000/year (&#8377;50,000 for senior citizens). Premature withdrawal within 6 months: savings rate only. After 6 months: applicable rate minus 1% penalty.
          </div>
        </section>
      )}

      {/* ANALYTICS */}
      {activeTab === "analytics" && (
        <section className="fd-section fd-fadein">
          <p className="fd-section-eye">Portfolio Insights</p>
          <h2 className="fd-section-title">FD Analytics</h2>
          <p className="fd-section-sub">Maturity schedule and interest projections for all your Fixed Deposits.</p>
          <div className="fd-summary-strip" style={{ marginBottom: 40 }}>
            {[{ lbl: "Total FDs", val: fds.length }, { lbl: "Active", val: activeFds.length, cls: "fd-summary-cell-val--accent" }, { lbl: "Avg Rate", val: activeFds.length ? `${(activeFds.reduce((s, f) => s + f.annualInterestRate, 0) / activeFds.length).toFixed(2)}%` : "\u2014" }, { lbl: "Total Interest", val: fmtINR(totalInterestEarning), cls: "fd-summary-cell-val--blue" }].map((c) => (
              <div key={c.lbl} className="fd-summary-cell"><div className="fd-summary-cell-lbl">{c.lbl}</div><div className={`fd-summary-cell-val ${c.cls || ""}`}>{c.val}</div></div>
            ))}
          </div>
          {maturityChartData.length > 0 ? (
            <div className="fd-chart-wrap">
              <div className="fd-chart-title">Maturity Schedule</div>
              <p className="fd-chart-sub">Principal + interest breakdown by maturity date</p>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={maturityChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--fd-border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: "var(--fd-sub)" }} />
                  <YAxis tick={{ fontSize: 9, fill: "var(--fd-sub)" }} tickFormatter={(v) => `\u20b9${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v) => fmtINR(v)} contentStyle={{ background: "var(--fd-card)", border: "1px solid var(--fd-border)", borderRadius: 0, fontSize: 12 }} />
                  <Bar dataKey="principal" name="Principal" stackId="a" fill="#10b981" />
                  <Bar dataKey="interest" name="Interest" stackId="a" fill="#6ee7b7" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="fd-empty">
              <div className="fd-empty-title">No FD data to visualise</div>
              <p className="fd-empty-sub">Book a Fixed Deposit to see maturity analytics.</p>
              <button className="fd-empty-btn" onClick={() => setActiveTab("book")}>Book FD &rarr;</button>
            </div>
          )}
        </section>
      )}

      {/* Marketing */}
      <div className="fd-mkt-grid">
        {[{ tag: "Guaranteed Returns", dark: true, title: "No market risk. No volatility. Just steady compounding.", body: "Fixed Deposits give you a contractual guarantee \u2014 the exact maturity amount, to the paisa." },
          { tag: "Tax Saver FD", title: "5-year FDs qualify for Section 80C deduction up to \u20b91.5L.", body: "Claim tax deductions while earning guaranteed returns. Note: premature withdrawal is not permitted." },
          { tag: "Senior Citizen Rates", title: "0.5% additional rate for customers aged 60+.", body: "Senior citizens earn enhanced rates on all FD tenures. Contact us to register your status." }
        ].map((c) => (
          <div key={c.tag} className={`fd-mkt-card${c.dark ? " fd-mkt-card--dark" : ""}`}>
            <div className="fd-mkt-tag">{c.tag}</div>
            <div className="fd-mkt-title">{c.title}</div>
            <p className="fd-mkt-body">{c.body}</p>
            <div className="fd-mkt-cta"><button className="fd-mkt-btn">Learn More &rarr;</button></div>
          </div>
        ))}
      </div>

      <div className="fd-upgrade">
        <div>
          <div className="fd-upgrade-label">Wealth Diversification</div>
          <div className="fd-upgrade-title">Pair your FDs with SIP for balanced guaranteed + growth wealth.</div>
        </div>
        <div className="fd-upgrade-btns">
          <button className="fd-upgrade-btn" onClick={() => navigate("/sip")}>Start a SIP &rarr;</button>
          <button className="fd-upgrade-btn ghost" onClick={() => navigate("/investments")}>Investments Hub</button>
          <button className="fd-upgrade-btn ghost" onClick={() => navigate("/insurance")}>Insurance</button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
