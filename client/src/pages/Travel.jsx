// REBUILT — Travel · Silverstone Travel Suite
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { clearSession } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function request(path, method = "GET", body) {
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

const fmtINR = (v) =>
  `\u20b9${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "\u2014";

const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / 86400000);
};

/* ── CATEGORY CONFIG ── */
const CAT_META = {
  BUSINESS:    { label: "Business",     d: "M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM8 21v-4m8 4v-4M8 7V3m8 4V3" },
  LUXURY:      { label: "Luxury",       d: "M5 3l14 9-14 9V3z" },
  FAMILY:      { label: "Family",       d: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" },
  CITY_BREAK:  { label: "City Break",   d: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0H5m-2 0h2m4-8h2m-2 4h2m4-4h2m-2 4h2" },
  FLIGHT_ONLY: { label: "Flight Only",  d: "M12 19l9 2-9-18-9 18 9-2zm0 0v-8" },
  HOTEL_ONLY:  { label: "Hotel Only",   d: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  CRUISE:      { label: "Cruise",       d: "M22 16.92V19a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.66A2 2 0 012 0h2.91a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91" },
  CAR_RENTAL:  { label: "Car Rental",   d: "M7 17a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4zM1 11l2-6h18l2 6M1 11h22M5 11V7m14 4V7" },
  ADVENTURE:   { label: "Adventure",    d: "M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-2-2 2M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" },
  WELLNESS:    { label: "Wellness",     d: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" },
};

const STATUS_META = {
  CONFIRMED: { label: "Confirmed",  color: "#4ade80", bg: "rgba(74,222,128,0.1)"  },
  COMPLETED: { label: "Completed",  color: "#60a5fa", bg: "rgba(96,165,250,0.1)"  },
  CANCELLED: { label: "Cancelled",  color: "#f87171", bg: "rgba(248,113,113,0.1)" },
};

const DESTINATION_ALERTS = {
  "New York":      "Peak season: Jun-Aug & Dec-Jan. Book early for best availability.",
  "Dubai":         "Please note local dress code requirements for public spaces.",
  "London":        "Expect variable weather; layered clothing recommended year-round.",
  "Singapore":     "No days without things to do. Check visa requirements for your nationality.",
  "Bali":          "Rainy season: Nov-Mar. Dry season ideal for outdoor activities.",
  "Mediterranean": "Peak cruise season May-Sep. Shoulder season offers better value.",
  "Manali":        "Road conditions variable Nov-Feb. Check snow status before travel.",
  "Kerala":        "Monsoon season: Jun-Aug features unique backwater experiences.",
  "Goa":           "Avoid peak Carnival season (Feb) unless booked 3+ months ahead.",
  "California":    "Wildfire season: Jul-Oct. Monitor local advisories during travel.",
};

function CatIcon({ cat, size = 18 }) {
  const m = CAT_META[cat];
  const d = m ? m.d : "M12 2L2 7l10 5 10-5-10-5z";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const TR_CSS = `
[data-pub-theme="dark"] .tr-shell{--tr-bg:#07090f;--tr-card:#111827;--tr-card2:#0d1220;--tr-border:rgba(255,255,255,0.07);--tr-text:#e2e8f0;--tr-sub:#64748b;--tr-label:#94a3b8;--tr-accent:#0ea5e9;--tr-green:#4ade80;--tr-red:#f87171;--tr-blue:#60a5fa;--tr-hover:rgba(255,255,255,0.03);--tr-input-bg:#0d1220;--tr-input-border:rgba(255,255,255,0.1);--tr-range-track:rgba(255,255,255,0.08);}
[data-pub-theme="light"] .tr-shell,.tr-shell{--tr-bg:#f5f7fa;--tr-card:#fff;--tr-card2:#fafbfc;--tr-border:#e4e8ef;--tr-text:#111827;--tr-sub:#6b7280;--tr-label:#4b5563;--tr-accent:#0284c7;--tr-green:#16a34a;--tr-red:#dc2626;--tr-blue:#2563eb;--tr-hover:#f8f9fb;--tr-input-bg:#fafbfc;--tr-input-border:#d1d5db;--tr-range-track:#d1d5db;}
.tr-shell{background:var(--tr-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--tr-text);font-size:14px;}
.tr-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.tr-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 65% 30%,rgba(14,165,233,0.10) 0%,transparent 55%),radial-gradient(ellipse at 10% 80%,rgba(2,132,199,0.07) 0%,transparent 50%);background-image:linear-gradient(rgba(255,255,255,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.018) 1px,transparent 1px);background-size:32px 32px;pointer-events:none;}
.tr-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#0ea5e9 0%,transparent 70%);z-index:2;}
.tr-hero>*{position:relative;z-index:1;}
.tr-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.tr-hero-eye::before{content:'';display:inline-block;width:20px;height:1.5px;background:#0ea5e9;flex-shrink:0;}
.tr-hero-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:38px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.04em;line-height:1.1;}
.tr-hero-sub{font-size:13px;color:rgba(255,255,255,0.42);margin:0 0 32px;max-width:580px;line-height:1.7;}
.tr-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.tr-hero-stat{display:flex;flex-direction:column;}
.tr-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.tr-hero-stat-val--accent{color:#7dd3fc;}
.tr-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.tr-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.tr-hero-btn{padding:10px 24px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.tr-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.tr-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.tr-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.tr-hero{padding:28px 20px 24px;}.tr-hero-title{font-size:26px;}.tr-hero-stats{gap:20px;}.tr-hero-stat-val{font-size:20px;}}
.tr-tabs{background:#000;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;padding:0 56px;position:sticky;top:0;z-index:40;overflow-x:auto;}
.tr-tab{padding:16px 20px;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.38);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;transition:all 0.15s;white-space:nowrap;font-family:inherit;}
.tr-tab:hover{color:rgba(255,255,255,0.7);}
.tr-tab.active{color:#fff;border-bottom-color:#0ea5e9;}
@media(max-width:768px){.tr-tabs{padding:0 12px;}.tr-tab{padding:14px 12px;font-size:9px;}}
.tr-section{padding:48px 56px;}
@media(max-width:768px){.tr-section{padding:28px 18px;}}
.tr-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--tr-sub);margin-bottom:8px;}
.tr-section-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--tr-text);margin:0 0 6px;letter-spacing:-0.03em;}
.tr-section-sub{font-size:13px;color:var(--tr-sub);margin:0 0 28px;line-height:1.65;}
.tr-msg{padding:12px 16px;font-size:13px;font-weight:600;border:1.5px solid;margin-bottom:20px;}
.tr-msg--ok{border-color:rgba(74,222,128,0.3);background:rgba(74,222,128,0.06);color:var(--tr-green);}
.tr-msg--err{border-color:rgba(220,38,38,0.3);background:rgba(220,38,38,0.06);color:var(--tr-red);}
.tr-summary-strip{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--tr-border);border-bottom:1px solid var(--tr-border);margin-bottom:40px;}
.tr-summary-cell{padding:22px 20px;border-right:1px solid var(--tr-border);display:flex;flex-direction:column;gap:4px;}
.tr-summary-cell:last-child{border-right:none;}
.tr-summary-cell-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--tr-sub);}
.tr-summary-cell-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--tr-text);letter-spacing:-0.02em;}
.tr-summary-cell-val--accent{color:var(--tr-accent);}
.tr-summary-cell-val--green{color:var(--tr-green);}
@media(max-width:700px){.tr-summary-strip{grid-template-columns:1fr 1fr;}.tr-summary-cell{border-bottom:1px solid var(--tr-border);}}
.tr-upcoming-grid{display:flex;flex-direction:column;gap:16px;margin-bottom:40px;}
.tr-trip-card{background:var(--tr-card);border:1.5px solid var(--tr-border);overflow:hidden;display:grid;grid-template-columns:4px 1fr;transition:border-color 0.15s;}
.tr-trip-card:hover{border-color:var(--tr-accent);}
.tr-trip-accent{background:var(--tr-accent);}
.tr-trip-body{padding:20px 22px;display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap;}
.tr-trip-icon{display:flex;align-items:center;justify-content:center;width:44px;height:44px;background:rgba(14,165,233,0.08);border:1px solid rgba(14,165,233,0.15);color:var(--tr-accent);flex-shrink:0;}
.tr-trip-info{flex:1;min-width:200px;}
.tr-trip-dest{font-family:"Plus Jakarta Sans",sans-serif;font-size:18px;font-weight:800;color:var(--tr-text);letter-spacing:-0.02em;}
.tr-trip-meta{font-size:12px;color:var(--tr-sub);margin-top:3px;}
.tr-trip-pnr{font-size:10px;font-family:monospace;color:var(--tr-label);background:var(--tr-card2);border:1px solid var(--tr-border);padding:2px 6px;display:inline-block;margin-top:6px;}
.tr-trip-right{display:flex;flex-direction:column;gap:6px;align-items:flex-end;}
.tr-trip-badge{font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:3px 10px;border-radius:99px;}
.tr-trip-countdown{font-size:11px;color:var(--tr-sub);}
.tr-trip-budget{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--tr-text);}
.tr-trip-alert{padding:10px 14px;font-size:11px;background:rgba(14,165,233,0.05);border-top:1px solid rgba(14,165,233,0.15);color:var(--tr-accent);display:flex;align-items:flex-start;gap:8px;line-height:1.5;}
.tr-trip-alert-icon{flex-shrink:0;width:16px;height:16px;margin-top:1px;}
.tr-trip-cancel-row{display:flex;align-items:center;gap:12px;padding:10px 14px;border-top:1px solid var(--tr-border);}
.tr-trip-cancel-btn{padding:7px 16px;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;border:1.5px solid rgba(248,113,113,0.3);background:transparent;color:var(--tr-red);cursor:pointer;font-family:inherit;transition:all 0.12s;}
.tr-trip-cancel-btn:hover:not(:disabled){background:var(--tr-red);color:#fff;border-color:var(--tr-red);}
.tr-trip-cancel-btn:disabled{opacity:0.4;cursor:not-allowed;}
.tr-cancel-policy{font-size:11px;color:var(--tr-sub);}
.tr-empty{text-align:center;padding:52px 24px;background:var(--tr-card);border:1.5px solid var(--tr-border);}
.tr-empty-icon{display:flex;align-items:center;justify-content:center;width:52px;height:52px;border:1.5px solid var(--tr-border);margin:0 auto 16px;color:var(--tr-sub);}
.tr-empty-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;margin-bottom:8px;color:var(--tr-text);}
.tr-empty-sub{font-size:13px;color:var(--tr-sub);margin-bottom:20px;line-height:1.6;max-width:360px;margin-left:auto;margin-right:auto;}
.tr-empty-btn{padding:12px 28px;background:var(--tr-accent);color:#fff;border:none;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;font-family:inherit;}
.tr-filter-bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:28px;}
.tr-filter-btn{padding:8px 16px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid var(--tr-input-border);background:transparent;color:var(--tr-sub);cursor:pointer;transition:all 0.12s;font-family:inherit;display:flex;align-items:center;gap:6px;}
.tr-filter-btn:hover{border-color:var(--tr-accent);color:var(--tr-accent);}
.tr-filter-btn.active{background:var(--tr-accent);border-color:var(--tr-accent);color:#fff;}
.tr-offers-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--tr-border);border-left:1px solid var(--tr-border);}
@media(max-width:900px){.tr-offers-grid{grid-template-columns:1fr 1fr;}}
@media(max-width:600px){.tr-offers-grid{grid-template-columns:1fr;}}
.tr-offer-card{padding:28px 22px;border-right:1px solid var(--tr-border);border-bottom:1px solid var(--tr-border);display:flex;flex-direction:column;gap:8px;background:var(--tr-card);transition:border-color 0.15s,background 0.15s;position:relative;overflow:hidden;}
.tr-offer-card:hover{background:var(--tr-hover);}
.tr-offer-card--featured::after{content:"FEATURED";position:absolute;top:12px;right:-16px;font-size:8px;font-weight:800;letter-spacing:0.15em;background:#0ea5e9;color:#fff;padding:3px 24px;transform:rotate(45deg);}
.tr-offer-icon{display:flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(14,165,233,0.08);border:1px solid rgba(14,165,233,0.15);color:var(--tr-accent);margin-bottom:4px;}
.tr-offer-cat{font-size:9px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:var(--tr-sub);}
.tr-offer-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;font-weight:700;color:var(--tr-text);line-height:1.3;}
.tr-offer-dest{font-size:12px;color:var(--tr-accent);font-weight:600;}
.tr-offer-desc{font-size:12px;color:var(--tr-sub);line-height:1.6;flex:1;}
.tr-offer-budget{font-family:"Plus Jakarta Sans",sans-serif;font-size:18px;font-weight:800;color:var(--tr-text);}
.tr-offer-budget-lbl{font-size:9px;color:var(--tr-sub);font-weight:600;}
.tr-offer-tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;}
.tr-offer-tag{font-size:9px;font-weight:700;padding:2px 8px;border:1px solid var(--tr-border);color:var(--tr-label);}
.tr-offer-btn{margin-top:10px;padding:9px 18px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid var(--tr-accent);background:transparent;color:var(--tr-accent);cursor:pointer;transition:all 0.12s;font-family:inherit;align-self:flex-start;}
.tr-offer-btn:hover{background:var(--tr-accent);color:#fff;}
.tr-lounge-tag{font-size:9px;font-weight:700;padding:2px 8px;background:rgba(14,165,233,0.08);border:1px solid rgba(14,165,233,0.2);color:var(--tr-accent);}
.tr-book-layout{display:grid;grid-template-columns:1fr 320px;gap:40px;align-items:start;}
@media(max-width:960px){.tr-book-layout{grid-template-columns:1fr;}}
.tr-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px;}
.tr-lbl{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--tr-label);}
.tr-required{color:var(--tr-red);}
.tr-optional{font-weight:400;text-transform:none;letter-spacing:0;color:var(--tr-sub);}
.tr-input,.tr-select,.tr-textarea{padding:12px 14px;border:1.5px solid var(--tr-input-border);background:var(--tr-input-bg);color:var(--tr-text);font-size:13px;font-family:inherit;outline:none;transition:border-color 0.15s;width:100%;box-sizing:border-box;border-radius:0;}
.tr-input:focus,.tr-select:focus,.tr-textarea:focus{border-color:var(--tr-accent);}
.tr-select option{background:var(--tr-input-bg);}
.tr-amount-wrap{display:flex;border:1.5px solid var(--tr-input-border);background:var(--tr-input-bg);transition:border-color 0.15s;}
.tr-amount-wrap:focus-within{border-color:var(--tr-accent);}
.tr-amount-prefix{padding:12px 14px;background:var(--tr-card2);border-right:1.5px solid var(--tr-input-border);font-size:10px;font-weight:800;color:var(--tr-label);display:flex;align-items:center;}
.tr-amount-wrap .tr-input{border:none;background:transparent;}
.tr-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
@media(max-width:600px){.tr-row{grid-template-columns:1fr;}}
.tr-check-row{display:flex;align-items:flex-start;gap:10px;padding:14px;border:1.5px solid var(--tr-input-border);background:var(--tr-card2);margin-bottom:16px;cursor:pointer;}
.tr-check-row input[type="checkbox"]{flex-shrink:0;width:16px;height:16px;margin-top:2px;accent-color:var(--tr-accent);}
.tr-check-label{font-size:13px;color:var(--tr-text);line-height:1.5;}
.tr-check-label strong{display:block;margin-bottom:2px;}
.tr-check-label span{font-size:12px;color:var(--tr-sub);}
.tr-submit{padding:13px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;background:var(--tr-accent);color:#fff;border:1.5px solid var(--tr-accent);cursor:pointer;transition:opacity 0.15s;font-family:inherit;width:100%;}
.tr-submit:hover:not(:disabled){opacity:0.85;}
.tr-submit:disabled{opacity:0.4;cursor:not-allowed;}
.tr-preview-panel{background:var(--tr-card);border:1.5px solid var(--tr-border);padding:24px;position:sticky;top:80px;}
.tr-preview-title{font-size:13px;font-weight:800;color:var(--tr-text);margin:0 0 14px;padding-bottom:12px;border-bottom:1px solid var(--tr-border);}
.tr-preview-offer{padding:14px;border:1.5px solid rgba(14,165,233,0.2);background:rgba(14,165,233,0.04);margin-bottom:16px;}
.tr-preview-offer-title{font-size:13px;font-weight:700;color:var(--tr-text);margin-bottom:4px;}
.tr-preview-offer-dest{font-size:11px;color:var(--tr-accent);}
.tr-preview-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--tr-border);font-size:12px;}
.tr-preview-row:last-child{border-bottom:none;}
.tr-preview-lbl{color:var(--tr-sub);}
.tr-preview-val{font-weight:700;color:var(--tr-text);}
.tr-cancel-policy-panel{background:var(--tr-card2);border:1.5px dashed var(--tr-border);padding:16px;margin-top:16px;}
.tr-cancel-policy-title{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--tr-label);margin-bottom:10px;}
.tr-cancel-policy-row{display:flex;justify-content:space-between;font-size:11px;padding:5px 0;border-bottom:1px solid var(--tr-border);}
.tr-cancel-policy-row:last-child{border-bottom:none;}
.tr-hint{font-size:11px;color:var(--tr-sub);margin-top:3px;}
.tr-trips-layout{display:flex;flex-direction:column;gap:0;}
.tr-past-card{background:var(--tr-card);border:1.5px solid var(--tr-border);border-top:none;padding:18px 22px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;opacity:0.75;}
.tr-past-card:first-child{border-top:1.5px solid var(--tr-border);}
.tr-past-icon{display:flex;align-items:center;justify-content:center;width:36px;height:36px;background:var(--tr-card2);border:1px solid var(--tr-border);color:var(--tr-sub);flex-shrink:0;}
.tr-past-dest{font-size:14px;font-weight:700;color:var(--tr-text);}
.tr-past-meta{font-size:11px;color:var(--tr-sub);}
.tr-past-right{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;gap:4px;}
.tr-section-head{display:flex;align-items:baseline;gap:12px;margin-bottom:16px;}
.tr-section-head-title{font-size:16px;font-weight:800;color:var(--tr-text);}
.tr-section-head-count{font-size:11px;color:var(--tr-sub);}
.tr-protection-box{display:flex;align-items:flex-start;gap:16px;padding:20px;border:1.5px solid rgba(14,165,233,0.2);background:rgba(14,165,233,0.04);margin-bottom:28px;}
.tr-protection-icon{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border:1.5px solid rgba(14,165,233,0.25);background:rgba(14,165,233,0.08);color:var(--tr-accent);flex-shrink:0;}
.tr-protection-title{font-size:14px;font-weight:700;color:var(--tr-text);margin-bottom:4px;}
.tr-protection-body{font-size:12px;color:var(--tr-sub);line-height:1.6;}
.tr-help-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--tr-border);}
@media(max-width:800px){.tr-help-grid{grid-template-columns:1fr;}}
.tr-help-card{padding:32px 28px;border-right:1px solid var(--tr-border);border-bottom:1px solid var(--tr-border);display:flex;flex-direction:column;gap:8px;background:var(--tr-card);}
.tr-help-card:nth-child(3n){border-right:none;}
.tr-help-tag{font-size:9px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:var(--tr-sub);}
.tr-help-title{font-size:15px;font-weight:700;color:var(--tr-text);line-height:1.35;}
.tr-help-body{font-size:12px;color:var(--tr-sub);line-height:1.6;}
.tr-upgrade-bar{background:#000;color:#fff;padding:36px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.tr-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.tr-upgrade-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:700;color:#fff;letter-spacing:-0.02em;}
.tr-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.tr-upgrade-btn{padding:11px 24px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;font-family:inherit;}
.tr-upgrade-btn:hover{background:transparent;color:#fff;}
.tr-upgrade-btn.ghost{background:transparent;color:#fff;}
.tr-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.tr-upgrade-bar{padding:28px 20px;}}
@keyframes trUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.tr-fadein{animation:trUp 0.3s ease forwards;}
`;

const EMPTY_FORM = {
  offerId: "", accountId: "", destination: "", travelDate: "", returnDate: "",
  budget: "", hotelName: "", flightNumber: "", travelProtectionOptIn: false, notes: "",
};

export default function Travel({ customerId, accounts: propAccounts = [] }) {
  const navigate = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };

  const [activeTab, setActiveTab] = useState("hub");
  const [offers, setOffers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [accounts, setAccounts] = useState(propAccounts);
  const [catFilter, setCatFilter] = useState("ALL");
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "ok" });

  const showMsg = (text, type = "ok") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "ok" }), 8000); };
  const upd = (f, v) => setForm((p) => ({ ...p, [f]: v }));

  const loadData = useCallback(async () => {
    const tasks = [request("/api/travel/offers")];
    if (customerId) tasks.push(request(`/api/travel/${customerId}`));
    if (propAccounts.length === 0 && customerId) tasks.push(request(`/api/accounts/customer/${customerId}`));
    const [ofs, bks, accs] = await Promise.all(tasks.map((p) => p.catch(() => [])));
    setOffers(Array.isArray(ofs) ? ofs : []);
    if (customerId) setBookings(Array.isArray(bks) ? bks : []);
    if (propAccounts.length === 0 && accs) setAccounts(Array.isArray(accs) ? accs : []);
  }, [customerId, propAccounts]);

  useEffect(() => { loadData().catch((e) => showMsg(e.message, "err")); }, [loadData]);

  useEffect(() => {
    if (propAccounts.length > 0) setAccounts(propAccounts);
  }, [propAccounts]);

  /* ── derived ── */
  const upcomingBookings = useMemo(() =>
    bookings.filter((b) => String(b.status || "").toUpperCase() === "CONFIRMED"), [bookings]);
  const pastBookings = useMemo(() =>
    bookings.filter((b) => ["COMPLETED", "CANCELLED"].includes(String(b.status || "").toUpperCase())), [bookings]);
  const featuredOffers = useMemo(() => offers.filter((o) => o.featured), [offers]);
  const filteredOffers = useMemo(() =>
    catFilter === "ALL" ? offers : offers.filter((o) => o.category === catFilter), [offers, catFilter]);

  const totalSpent = useMemo(() =>
    bookings.filter((b) => String(b.status) !== "CANCELLED").reduce((s, b) => s + Number(b.budget || 0), 0), [bookings]);

  const selectedOffer = useMemo(() => offers.find((o) => String(o.offerId) === String(form.offerId)), [offers, form.offerId]);
  const selectedAccount = useMemo(() => accounts.find((a) => String(a.accountId) === String(form.accountId)), [accounts, form.accountId]);

  const bookTravel = async () => {
    if (!form.offerId || !form.accountId || !form.destination || !form.travelDate || !form.budget) {
      showMsg("Please fill in all required fields.", "err"); return;
    }
    try {
      setLoading(true);
      const res = await request(`/api/travel/${customerId}`, "POST", {
        offerId: Number(form.offerId),
        accountId: Number(form.accountId),
        destination: form.destination,
        travelDate: form.travelDate,
        returnDate: form.returnDate || null,
        budget: Number(form.budget),
        hotelName: form.hotelName || null,
        flightNumber: form.flightNumber || null,
        travelProtectionOptIn: Boolean(form.travelProtectionOptIn),
        notes: form.notes || null,
      });
      showMsg(`Booking confirmed! PNR: ${res.pnr} \u00b7 Ref: ${res.bookingNumber}`, "ok");
      setForm(EMPTY_FORM);
      await loadData();
      setActiveTab("mytrips");
    } catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  const cancelBooking = async (bookingId) => {
    if (!window.confirm("Cancel this booking? Refund is subject to cancellation policy.")) return;
    try {
      setLoading(true);
      const res = await request(`/api/travel/${bookingId}/cancel?customerId=${customerId}`, "POST", {});
      showMsg(`Cancelled. Refund: ${fmtINR(res.refundAmount)} \u00b7 Fee: ${fmtINR(res.cancellationFee)}`, "ok");
      await loadData();
    } catch (e) { showMsg(e.message, "err"); } finally { setLoading(false); }
  };

  const categories = useMemo(() => ["ALL", ...Object.keys(CAT_META).filter((k) => offers.some((o) => o.category === k))], [offers]);

  const protectedCount = useMemo(() => upcomingBookings.filter((b) => b.travelProtectionOptIn).length, [upcomingBookings]);

  /* ── render helpers ── */
  const renderCancelPolicy = (travelDate) => {
    const days = daysUntil(travelDate);
    if (days === null) return null;
    const policy = days >= 30 ? "90% refund (10% fee)" : days >= 7 ? "75% refund (25% fee)" : "50% refund (50% fee)";
    return <span className="tr-cancel-policy">Cancel now: {policy} &middot; {days} days to travel</span>;
  };

  return (
    <div className="tr-shell">
      <style>{TR_CSS}</style>
      <Navbar activeTab="travel" onLogout={logout} />

      {/* ── HERO ── */}
      <section className="tr-hero">
        <p className="tr-hero-eye">Silverstone Travel Suite</p>
        <h1 className="tr-hero-title">Travel Planning Hub</h1>
        <p className="tr-hero-sub">
          Curated experiences, transparent pricing, and full trip management &mdash; from first search to safe return.
        </p>
        <div className="tr-hero-stats">
          {[
            { val: offers.length,            lbl: "Curated Offers",  cls: "" },
            { val: upcomingBookings.length,  lbl: "Upcoming Trips",  cls: "tr-hero-stat-val--accent" },
            { val: pastBookings.length,      lbl: "Past Trips",      cls: "" },
            { val: fmtINR(totalSpent),       lbl: "Total Spent",     cls: "tr-hero-stat-val--accent" },
          ].map((s) => (
            <div key={s.lbl} className="tr-hero-stat">
              <div className={`tr-hero-stat-val ${s.cls}`}>{s.val}</div>
              <div className="tr-hero-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="tr-hero-actions">
          <button className="tr-hero-btn tr-hero-btn--solid" onClick={() => setActiveTab("book")}>Book a Trip</button>
          <button className={`tr-hero-btn${activeTab === "hub"      ? " tr-hero-btn--solid" : ""}`} onClick={() => setActiveTab("hub")}>Hub</button>
          <button className={`tr-hero-btn${activeTab === "explore"  ? " tr-hero-btn--solid" : ""}`} onClick={() => setActiveTab("explore")}>Explore Offers</button>
          <button className={`tr-hero-btn${activeTab === "mytrips"  ? " tr-hero-btn--solid" : ""}`} onClick={() => setActiveTab("mytrips")}>My Trips</button>
        </div>
      </section>

      {msg.text && <div style={{ padding: "16px 56px 0" }}><div className={`tr-msg tr-msg--${msg.type} tr-fadein`}>{msg.text}</div></div>}

      <nav className="tr-tabs" role="tablist">
        {[{ id: "hub", lbl: "Travel Hub" }, { id: "explore", lbl: "Explore Offers" }, { id: "book", lbl: "Book a Trip" }, { id: "mytrips", lbl: "My Trips" }].map((t) => (
          <button key={t.id} role="tab" aria-selected={activeTab === t.id}
            className={`tr-tab${activeTab === t.id ? " active" : ""}`} onClick={() => setActiveTab(t.id)}>{t.lbl}</button>
        ))}
      </nav>

      {/* ═══════════════════ HUB ═══════════════════ */}
      {activeTab === "hub" && (
        <section className="tr-section tr-fadein">
          <p className="tr-section-eye">Dashboard</p>
          <h2 className="tr-section-title">Your Travel Hub</h2>
          <p className="tr-section-sub">Upcoming trips, booking status, and quick access to all travel tools.</p>

          <div className="tr-summary-strip">
            {[
              { lbl: "Total Bookings",   val: bookings.length },
              { lbl: "Upcoming",         val: upcomingBookings.length, cls: "tr-summary-cell-val--accent" },
              { lbl: "Protected Trips",  val: protectedCount,  cls: "tr-summary-cell-val--green" },
              { lbl: "Available Offers", val: offers.length },
            ].map((c) => (
              <div key={c.lbl} className="tr-summary-cell">
                <div className="tr-summary-cell-lbl">{c.lbl}</div>
                <div className={`tr-summary-cell-val ${c.cls || ""}`}>{c.val}</div>
              </div>
            ))}
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="tr-empty">
              <div className="tr-empty-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </div>
              <div className="tr-empty-title">No Upcoming Trips</div>
              <p className="tr-empty-sub">Explore our curated packages and book your next experience with Silverstone.</p>
              <button className="tr-empty-btn" onClick={() => setActiveTab("explore")}>Explore Offers &rarr;</button>
            </div>
          ) : (
            <>
              <div className="tr-section-head">
                <span className="tr-section-head-title">Upcoming Trips</span>
                <span className="tr-section-head-count">{upcomingBookings.length} confirmed</span>
              </div>
              <div className="tr-upcoming-grid">
                {upcomingBookings.map((b) => {
                  const sm = STATUS_META[String(b.status || "").toUpperCase()] || STATUS_META.CONFIRMED;
                  const days = daysUntil(b.travelDate);
                  const alert = DESTINATION_ALERTS[b.destination];
                  return (
                    <div key={b.bookingId} className="tr-trip-card">
                      <div className="tr-trip-accent" />
                      <div>
                        <div className="tr-trip-body">
                          <div className="tr-trip-icon">
                            <CatIcon cat={b.category} size={20} />
                          </div>
                          <div className="tr-trip-info">
                            <div className="tr-trip-dest">{b.destination}</div>
                            <div className="tr-trip-meta">
                              {fmtDate(b.travelDate)}{b.returnDate ? ` \u2013 ${fmtDate(b.returnDate)}` : ""} &middot; {b.offerTitle}
                              {b.flightNumber && <> &middot; {b.flightNumber}</>}
                              {b.hotelName && <> &middot; {b.hotelName}</>}
                            </div>
                            <div className="tr-trip-pnr">PNR: {b.pnr} &nbsp;&middot;&nbsp; {b.bookingNumber}</div>
                            {b.travelProtectionOptIn && (
                              <div style={{ marginTop: 6, fontSize: 10, color: "var(--tr-green)", fontWeight: 700 }}>
                                &#10003; Travel Protection Active &middot; Ref: {b.protectionReference}
                              </div>
                            )}
                          </div>
                          <div className="tr-trip-right">
                            <span className="tr-trip-badge" style={{ background: sm.bg, color: sm.color }}>{sm.label}</span>
                            {days !== null && (
                              <span className="tr-trip-countdown">
                                {days === 0 ? "Departing today" : days < 0 ? `${Math.abs(days)}d ago` : `${days} days away`}
                              </span>
                            )}
                            <div className="tr-trip-budget">{fmtINR(b.budget)}</div>
                          </div>
                        </div>
                        {alert && (
                          <div className="tr-trip-alert">
                            <svg className="tr-trip-alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span><strong>Destination Notice:</strong> {alert}</span>
                          </div>
                        )}
                        <div className="tr-trip-cancel-row">
                          {renderCancelPolicy(b.travelDate)}
                          <button className="tr-trip-cancel-btn" disabled={loading} onClick={() => cancelBooking(b.bookingId)}>
                            Cancel Booking
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {featuredOffers.length > 0 && (
            <>
              <h3 style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontWeight: 700, fontSize: 16, margin: "40px 0 16px", color: "var(--tr-text)" }}>Featured Offers</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 0, borderTop: "1px solid var(--tr-border)", borderLeft: "1px solid var(--tr-border)" }}>
                {featuredOffers.slice(0, 3).map((o) => (
                  <div key={o.offerId} style={{ borderRight: "1px solid var(--tr-border)", borderBottom: "1px solid var(--tr-border)", padding: "20px 22px", background: "var(--tr-card)" }}>
                    <div className="tr-offer-icon"><CatIcon cat={o.category} size={18} /></div>
                    <div className="tr-offer-cat">{CAT_META[o.category]?.label || o.category}</div>
                    <div className="tr-offer-title">{o.title}</div>
                    <div className="tr-offer-dest">{o.destination}</div>
                    <div style={{ fontSize: 13, color: "var(--tr-sub)", lineHeight: 1.5, margin: "6px 0 10px" }}>{o.benefitsSummary}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                      <div><div style={{ fontSize: 9, color: "var(--tr-sub)", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>From</div><div style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontSize: 18, fontWeight: 800 }}>{fmtINR(o.recommendedBudget)}</div></div>
                      <button className="tr-offer-btn" onClick={() => { upd("offerId", String(o.offerId)); upd("destination", o.destination); setActiveTab("book"); }}>Book &rarr;</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── WHY TRAVEL WITH SILVERSTONE – editorial image strip ── */}
          <div style={{ marginTop: 56, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 0, borderTop: "1px solid var(--tr-border)", borderLeft: "1px solid var(--tr-border)" }}>
            {[
              {
                img: "https://images.pexels.com/photos/1320684/pexels-photo-1320684.jpeg?auto=compress&w=800",
                tag: "Luxury Travel",
                title: "Five-star stays, curated prices",
                body: "Our partner hotels are vetted by Silverstone specialists for quality, safety, and value. No guesswork.",
              },
              {
                img: "https://images.pexels.com/photos/2325446/pexels-photo-2325446.jpeg?auto=compress&w=800",
                tag: "Adventure",
                title: "Find your extraordinary moment",
                body: "From Himalayan treks to tropical island escapes — we have packages built for every kind of explorer.",
              },
              {
                img: "https://images.pexels.com/photos/4825701/pexels-photo-4825701.jpeg?auto=compress&w=800",
                tag: "City Breaks",
                title: "Explore the world's great cities",
                body: "Weekend escapes with Silverstone concierge, lounge access, and full booking management.",
              },
            ].map((card, idx) => (
              <div key={card.tag} style={{ borderRight: "1px solid var(--tr-border)", borderBottom: "1px solid var(--tr-border)", display: "flex", flexDirection: "column" }}>
                <div style={{ height: 200, overflow: "hidden", background: "#000", position: "relative" }}>
                  <img src={card.img} alt={card.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: 0.82, filter: "grayscale(10%)", transition: "transform 0.5s ease" }} />
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 45%, rgba(0,0,0,0.55) 100%)" }} />
                </div>
                <div style={{ padding: "22px 22px 28px", flex: 1, background: "var(--tr-card)" }}>
                  <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--tr-sub)", marginBottom: 8 }}>{card.tag}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "var(--tr-text)", lineHeight: 1.3, marginBottom: 8 }}>{card.title}</div>
                  <p style={{ fontSize: 12, color: "var(--tr-sub)", lineHeight: 1.65, margin: 0 }}>{card.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ═══════════════════ EXPLORE ═══════════════════ */}
      {activeTab === "explore" && (
        <section className="tr-section tr-fadein">
          <p className="tr-section-eye">Offer Catalogue</p>
          <h2 className="tr-section-title">Explore Travel Offers</h2>
          <p className="tr-section-sub">
            {offers.length} curated packages across {Object.keys(CAT_META).filter((k) => offers.some((o) => o.category === k)).length} categories.
            Rates are all-inclusive reference budgets.
          </p>

          {/* ── EXPLORE HERO IMAGE ── */}
          <div style={{ position: "relative", height: 260, overflow: "hidden", marginBottom: 32, background: "#000" }}>
            <img
              src="https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg?auto=compress&w=1400"
              alt="Travel destinations"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: 0.5 }}
            />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.15) 100%)" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 48px" }}>
              <p style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.24em", textTransform: "uppercase", color: "rgba(255,255,255,0.45)", marginBottom: 10 }}>Curated Catalogue</p>
              <h3 style={{ fontSize: "clamp(20px,3vw,36px)", fontWeight: 900, color: "#fff", letterSpacing: "-0.03em", margin: "0 0 10px", lineHeight: 1.1 }}>
                Handpicked for every traveller
              </h3>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", maxWidth: 420, lineHeight: 1.65, margin: 0 }}>
                Every package is reviewed by Silverstone travel specialists for value, safety, and experience quality.
              </p>
            </div>
          </div>

          <div className="tr-filter-bar">
            {categories.map((cat) => (
              <button key={cat} className={`tr-filter-btn${catFilter === cat ? " active" : ""}`}
                onClick={() => setCatFilter(cat)}>
                {cat !== "ALL" && <CatIcon cat={cat} size={13} />}
                {cat === "ALL" ? "All Offers" : CAT_META[cat]?.label || cat}
              </button>
            ))}
          </div>

          <div className="tr-offers-grid">
            {filteredOffers.map((o) => (
              <div key={o.offerId} className={`tr-offer-card${o.featured ? " tr-offer-card--featured" : ""}`}>
                <div className="tr-offer-icon"><CatIcon cat={o.category} size={18} /></div>
                <div className="tr-offer-cat">{CAT_META[o.category]?.label || o.category}</div>
                <div className="tr-offer-title">{o.title}</div>
                <div className="tr-offer-dest">{o.destination}</div>
                <p className="tr-offer-desc">{o.description}</p>
                <p className="tr-offer-desc" style={{ borderTop: "1px solid var(--tr-border)", paddingTop: 8, fontSize: 11 }}>{o.benefitsSummary}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flex: 0 }}>
                  <div><div className="tr-offer-budget-lbl">Recommended Budget</div><div className="tr-offer-budget">{fmtINR(o.recommendedBudget)}</div></div>
                </div>
                <div className="tr-offer-tags">
                  {o.hotelIncluded   && <span className="tr-offer-tag">Hotel Incl.</span>}
                  {o.flightIncluded  && <span className="tr-offer-tag">Flight Incl.</span>}
                  {o.protectionEligible && <span className="tr-offer-tag">Protection</span>}
                  {o.loungeEligible  && <span className="tr-lounge-tag">Lounge Access</span>}
                </div>
                <button className="tr-offer-btn" onClick={() => {
                  upd("offerId", String(o.offerId)); upd("destination", o.destination);
                  setActiveTab("book");
                }}>Book This Package &rarr;</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ═══════════════════ BOOK ═══════════════════ */}
      {activeTab === "book" && (
        <section className="tr-section tr-fadein">
          <p className="tr-section-eye">Reservation</p>
          <h2 className="tr-section-title">Book a Trip</h2>
          <p className="tr-section-sub">Select an offer, enter travel details, and confirm your booking. Funds are deducted from your selected account.</p>

          <div className="tr-book-layout">
            <div>
              {/* Offer select */}
              <div className="tr-field">
                <label className="tr-lbl">Travel Package <span className="tr-required">*</span></label>
                <select className="tr-select" value={form.offerId} onChange={(e) => {
                  const o = offers.find((of) => String(of.offerId) === e.target.value);
                  upd("offerId", e.target.value);
                  if (o) upd("destination", form.destination || o.destination);
                }}>
                  <option value="">— Select a travel package —</option>
                  {offers.map((o) => (
                    <option key={o.offerId} value={o.offerId}>{o.title} \u2014 {o.destination} ({fmtINR(o.recommendedBudget)})</option>
                  ))}
                </select>
              </div>

              {/* Account */}
              <div className="tr-field">
                <label className="tr-lbl">Payment Account <span className="tr-required">*</span></label>
                <select className="tr-select" value={form.accountId} onChange={(e) => upd("accountId", e.target.value)}>
                  <option value="">— Select account —</option>
                  {accounts.map((a) => (
                    <option key={a.accountId} value={a.accountId}>
                      {a.accountType} \u00b7 {a.accountNumber} \u00b7 {fmtINR(a.balance)}
                    </option>
                  ))}
                </select>
                {selectedAccount && (
                  <div className="tr-hint">Available balance: {fmtINR(selectedAccount.balance)} &middot; {selectedAccount.accountNumber}</div>
                )}
              </div>

              {/* Destination */}
              <div className="tr-field">
                <label className="tr-lbl">Destination <span className="tr-required">*</span></label>
                <input className="tr-input" placeholder="e.g. Bali, Indonesia"
                  value={form.destination} onChange={(e) => upd("destination", e.target.value)} />
              </div>

              {/* Dates */}
              <div className="tr-row">
                <div className="tr-field">
                  <label className="tr-lbl">Travel Date <span className="tr-required">*</span></label>
                  <input className="tr-input" type="date" min={new Date().toISOString().split("T")[0]}
                    value={form.travelDate} onChange={(e) => upd("travelDate", e.target.value)} />
                </div>
                <div className="tr-field">
                  <label className="tr-lbl">Return Date <span className="tr-optional">(optional)</span></label>
                  <input className="tr-input" type="date" min={form.travelDate || new Date().toISOString().split("T")[0]}
                    value={form.returnDate} onChange={(e) => upd("returnDate", e.target.value)} />
                </div>
              </div>

              {/* Budget */}
              <div className="tr-field">
                <label className="tr-lbl">Your Budget <span className="tr-required">*</span></label>
                <div className="tr-amount-wrap">
                  <span className="tr-amount-prefix">&#8377;</span>
                  <input className="tr-input" type="number" min="1" step="1000"
                    placeholder={selectedOffer ? `Recommended: ${fmtINR(selectedOffer.recommendedBudget)}` : "Enter budget"}
                    value={form.budget} onChange={(e) => upd("budget", e.target.value)} />
                </div>
                {selectedOffer && (
                  <div className="tr-hint">Offer recommendation: {fmtINR(selectedOffer.recommendedBudget)}</div>
                )}
              </div>

              {/* Hotel & Flight */}
              <div className="tr-row">
                <div className="tr-field">
                  <label className="tr-lbl">Hotel Name <span className="tr-optional">(optional)</span></label>
                  <input className="tr-input" placeholder="e.g. Grand Hyatt Bali"
                    value={form.hotelName} onChange={(e) => upd("hotelName", e.target.value)} />
                </div>
                <div className="tr-field">
                  <label className="tr-lbl">Flight Number <span className="tr-optional">(optional)</span></label>
                  <input className="tr-input" placeholder="e.g. AI-501" style={{ fontFamily: "monospace" }}
                    value={form.flightNumber} onChange={(e) => upd("flightNumber", e.target.value)} />
                </div>
              </div>

              {/* Travel Protection */}
              {selectedOffer?.protectionEligible && (
                <label className="tr-check-row" htmlFor="tr-protection">
                  <input type="checkbox" id="tr-protection" checked={form.travelProtectionOptIn}
                    onChange={(e) => upd("travelProtectionOptIn", e.target.checked)} />
                  <span className="tr-check-label">
                    <strong>Add Travel Protection</strong>
                    <span>Covers trip cancellation, medical emergencies, delayed flights, and lost baggage. Highly recommended for international travel.</span>
                  </span>
                </label>
              )}

              {/* Notes */}
              <div className="tr-field">
                <label className="tr-lbl">Special Requirements <span className="tr-optional">(optional)</span></label>
                <textarea className="tr-input" style={{ minHeight: 60, resize: "vertical" }}
                  placeholder="Accessibility, dietary, or any other special requirements"
                  value={form.notes} onChange={(e) => upd("notes", e.target.value)} />
              </div>

              <button className="tr-submit"
                disabled={loading || !form.offerId || !form.accountId || !form.destination || !form.travelDate || !form.budget}
                onClick={bookTravel}>
                {loading ? "Processing\u2026" : "Confirm Booking \u2192"}
              </button>
            </div>

            {/* Preview Panel */}
            <div>
              <div className="tr-preview-panel">
                <div className="tr-preview-title">Booking Preview</div>
                {selectedOffer ? (
                  <div className="tr-preview-offer">
                    <div className="tr-preview-offer-title">{selectedOffer.title}</div>
                    <div className="tr-preview-offer-dest">{selectedOffer.destination} &middot; {CAT_META[selectedOffer.category]?.label}</div>
                    <div style={{ fontSize: 11, color: "var(--tr-sub)", marginTop: 6, lineHeight: 1.5 }}>{selectedOffer.benefitsSummary}</div>
                    <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {selectedOffer.hotelIncluded  && <span className="tr-offer-tag">Hotel Incl.</span>}
                      {selectedOffer.flightIncluded && <span className="tr-offer-tag">Flight Incl.</span>}
                      {selectedOffer.loungeEligible && <span className="tr-lounge-tag">Lounge</span>}
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: 12, color: "var(--tr-sub)", marginBottom: 14 }}>Select a package to view details.</p>
                )}
                {[
                  { lbl: "Destination",   val: form.destination || "\u2014" },
                  { lbl: "Travel Date",   val: form.travelDate ? fmtDate(form.travelDate) : "\u2014" },
                  { lbl: "Return Date",   val: form.returnDate  ? fmtDate(form.returnDate)  : "One-way" },
                  { lbl: "Budget",        val: form.budget ? fmtINR(form.budget) : "\u2014" },
                  { lbl: "Account",       val: selectedAccount?.accountNumber || "\u2014" },
                  { lbl: "Protection",    val: form.travelProtectionOptIn ? "Yes" : "No" },
                ].map(({ lbl, val }) => (
                  <div key={lbl} className="tr-preview-row">
                    <span className="tr-preview-lbl">{lbl}</span>
                    <span className="tr-preview-val">{val}</span>
                  </div>
                ))}
                <div className="tr-cancel-policy-panel">
                  <div className="tr-cancel-policy-title">Cancellation Policy</div>
                  {[
                    { when: "\u226530 days before",  refund: "90% refund",   fee: "10% fee", clr: "var(--tr-green)" },
                    { when: "7\u201329 days before", refund: "75% refund",   fee: "25% fee", clr: "var(--tr-accent)" },
                    { when: "<7 days before",         refund: "50% refund",   fee: "50% fee", clr: "var(--tr-red)" },
                  ].map((r) => (
                    <div key={r.when} className="tr-cancel-policy-row">
                      <span style={{ color: "var(--tr-sub)" }}>{r.when}</span>
                      <span style={{ fontWeight: 700, color: r.clr }}>{r.refund}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════ MY TRIPS ═══════════════════ */}
      {activeTab === "mytrips" && (
        <section className="tr-section tr-fadein">
          <p className="tr-section-eye">Itinerary</p>
          <h2 className="tr-section-title">My Trips</h2>
          <p className="tr-section-sub">Manage active bookings, view past trips, and access protection references.</p>

          {/* Travel Protection Notice */}
          {upcomingBookings.some((b) => !b.travelProtectionOptIn) && (
            <div className="tr-protection-box">
              <div className="tr-protection-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <div>
                <div className="tr-protection-title">Travel Protection Available</div>
                <p className="tr-protection-body">
                  Some trips do not have travel protection. Book with protection for coverage against trip cancellation, medical emergencies, delayed flights, and lost baggage. Contact support to add protection to existing bookings.
                </p>
              </div>
            </div>
          )}

          {/* Upcoming */}
          {upcomingBookings.length === 0 ? (
            <div className="tr-empty" style={{ marginBottom: 32 }}>
              <div className="tr-empty-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg></div>
              <div className="tr-empty-title">No Upcoming Trips</div>
              <p className="tr-empty-sub">Book your next adventure through our curated travel packages.</p>
              <button className="tr-empty-btn" onClick={() => setActiveTab("book")}>Book a Trip &rarr;</button>
            </div>
          ) : (
            <>
              <div className="tr-section-head">
                <span className="tr-section-head-title">Upcoming &amp; Confirmed</span>
                <span className="tr-section-head-count">{upcomingBookings.length} trip{upcomingBookings.length !== 1 ? "s" : ""}</span>
              </div>
              <div className="tr-upcoming-grid" style={{ marginBottom: 40 }}>
                {upcomingBookings.map((b) => {
                  const sm = STATUS_META[String(b.status || "").toUpperCase()] || STATUS_META.CONFIRMED;
                  const days = daysUntil(b.travelDate);
                  const alert = DESTINATION_ALERTS[b.destination];
                  return (
                    <div key={b.bookingId} className="tr-trip-card">
                      <div className="tr-trip-accent" />
                      <div>
                        <div className="tr-trip-body">
                          <div className="tr-trip-icon"><CatIcon cat={b.category} size={20} /></div>
                          <div className="tr-trip-info">
                            <div className="tr-trip-dest">{b.destination}</div>
                            <div className="tr-trip-meta">
                              {fmtDate(b.travelDate)}{b.returnDate ? ` \u2013 ${fmtDate(b.returnDate)}` : ""} &middot; {b.offerTitle}
                            </div>
                            <div className="tr-trip-pnr">PNR: {b.pnr} &nbsp;&middot;&nbsp; {b.bookingNumber}</div>
                            {b.travelProtectionOptIn
                              ? <div style={{ marginTop: 6, fontSize: 10, color: "var(--tr-green)", fontWeight: 700 }}>&#10003; Protected &middot; {b.protectionReference}</div>
                              : <div style={{ marginTop: 6, fontSize: 10, color: "var(--tr-red)", fontWeight: 700 }}>&#9888; No travel protection</div>}
                          </div>
                          <div className="tr-trip-right">
                            <span className="tr-trip-badge" style={{ background: sm.bg, color: sm.color }}>{sm.label}</span>
                            {days !== null && <span className="tr-trip-countdown">{days > 0 ? `${days} days away` : days === 0 ? "Today!" : "Past"}</span>}
                            <div className="tr-trip-budget">{fmtINR(b.budget)}</div>
                          </div>
                        </div>
                        {alert && (
                          <div className="tr-trip-alert">
                            <svg className="tr-trip-alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span><strong>Destination Notice:</strong> {alert}</span>
                          </div>
                        )}
                        <div className="tr-trip-cancel-row">
                          {renderCancelPolicy(b.travelDate)}
                          <button className="tr-trip-cancel-btn" disabled={loading} onClick={() => cancelBooking(b.bookingId)}>
                            Cancel Booking
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Past / Cancelled */}
          {pastBookings.length > 0 && (
            <>
              <div className="tr-section-head">
                <span className="tr-section-head-title">Past &amp; Cancelled Trips</span>
                <span className="tr-section-head-count">{pastBookings.length} trip{pastBookings.length !== 1 ? "s" : ""}</span>
              </div>
              <div className="tr-trips-layout">
                {pastBookings.map((b) => {
                  const sm = STATUS_META[String(b.status || "").toUpperCase()] || STATUS_META.COMPLETED;
                  return (
                    <div key={b.bookingId} className="tr-past-card">
                      <div className="tr-past-icon"><CatIcon cat={b.category} size={16} /></div>
                      <div>
                        <div className="tr-past-dest">{b.destination}</div>
                        <div className="tr-past-meta">{fmtDate(b.travelDate)}{b.returnDate ? ` \u2013 ${fmtDate(b.returnDate)}` : ""} &middot; {b.offerTitle}</div>
                        <div style={{ fontSize: 10, fontFamily: "monospace", color: "var(--tr-label)", marginTop: 3 }}>{b.pnr}</div>
                      </div>
                      <div className="tr-past-right">
                        <span className="tr-trip-badge" style={{ background: sm.bg, color: sm.color }}>{sm.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: "var(--tr-text)" }}>{fmtINR(b.budget)}</span>
                        {b.refundAmount && (
                          <span style={{ fontSize: 11, color: "var(--tr-green)" }}>Refund: {fmtINR(b.refundAmount)}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}

      {/* Help grid */}
      <div className="tr-help-grid">
        {[
          { tag: "Smart Budgeting", title: "Use the recommended budget as your anchor.", body: "Each offer carries a curated budget that covers hotel, flights, and essential experiences. Going below it risks cutting corners." },
          { tag: "Travel Protection", title: "Always opt in for international trips.", body: "Silverstone Travel Protection covers trip cancellation, medical evacuation, delayed flights, and lost luggage \u2014 at no markup." },
          { tag: "Early Booking", title: "Book 30+ days ahead for maximum flexibility.", body: "Bookings made 30+ days in advance are eligible for 90% refunds. Last-minute bookings have a 50% cancellation fee." },
        ].map((c) => (
          <div key={c.tag} className="tr-help-card">
            <div className="tr-help-tag">{c.tag}</div>
            <div className="tr-help-title">{c.title}</div>
            <p className="tr-help-body">{c.body}</p>
          </div>
        ))}
      </div>

      <div className="tr-upgrade-bar">
        <div>
          <div className="tr-upgrade-label">Silverstone Ecosystem</div>
          <div className="tr-upgrade-title">Protect your journey with travel insurance and earn on every rupee you hold.</div>
        </div>
        <div className="tr-upgrade-btns">
          <button className="tr-upgrade-btn" onClick={() => navigate("/insurance")}>Travel Insurance</button>
          <button className="tr-upgrade-btn ghost" onClick={() => navigate("/loans")}>Personal Loan</button>
          <button className="tr-upgrade-btn ghost" onClick={() => navigate("/sip")}>Invest the Savings</button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
