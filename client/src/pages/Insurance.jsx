// REBUILT — Insurance page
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

const TYPE_VISUALS = {
  LIFE: {
    bg: "linear-gradient(135deg,#1e3a5f,#0d2244)",
    color: "#60a5fa",
    label: "Life",
  },
  HEALTH: {
    bg: "linear-gradient(135deg,#14532d,#052e16)",
    color: "#4ade80",
    label: "Health",
  },
  AUTO: {
    bg: "linear-gradient(135deg,#3b1f07,#78350f)",
    color: "#fbbf24",
    label: "Auto",
  },
  PROPERTY: {
    bg: "linear-gradient(135deg,#312e81,#1e1b4b)",
    color: "#a78bfa",
    label: "Property",
  },
  TRAVEL: {
    bg: "linear-gradient(135deg,#0c4a6e,#075985)",
    color: "#38bdf8",
    label: "Travel",
  },
  PURCHASE_PROTECTION: {
    bg: "linear-gradient(135deg,#1c1917,#292524)",
    color: "#d6d3d1",
    label: "Purchase",
  },
  MORTGAGE_PROTECTION: {
    bg: "linear-gradient(135deg,#3f0764,#1a0030)",
    color: "#e879f9",
    label: "Mortgage",
  },
};

function getTypeVisual(type) {
  return TYPE_VISUALS[type] || TYPE_VISUALS.LIFE;
}

const INS_CSS = `
[data-pub-theme="dark"] .ins-shell{--ins-bg:#07090f;--ins-card:#111827;--ins-card2:#0d1220;--ins-border:rgba(255,255,255,0.07);--ins-text:#e2e8f0;--ins-sub:#64748b;--ins-label:#94a3b8;--ins-accent:#60a5fa;--ins-green:#4ade80;--ins-red:#f87171;--ins-blue:#60a5fa;--ins-amber:#fbbf24;--ins-hover:rgba(255,255,255,0.03);--ins-stripe:rgba(255,255,255,0.015);}
[data-pub-theme="light"] .ins-shell,.ins-shell{--ins-bg:#f4f6fa;--ins-card:#fff;--ins-card2:#fafbfc;--ins-border:#e4e8ef;--ins-text:#111827;--ins-sub:#6b7280;--ins-label:#4b5563;--ins-accent:#1d4ed8;--ins-green:#16a34a;--ins-red:#dc2626;--ins-blue:#2563eb;--ins-amber:#b45309;--ins-hover:#f8f9fb;--ins-stripe:#f9fafb;}
.ins-shell{background:var(--ins-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--ins-text);font-size:14px;}
.ins-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.ins-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 70% 50%,rgba(16,185,129,0.10) 0%,transparent 60%),radial-gradient(ellipse at 20% 80%,rgba(52,211,153,0.06) 0%,transparent 55%);}
.ins-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--page-accent,#10b981) 0%,transparent 70%);z-index:2;}
.ins-hero>*{position:relative;z-index:1;}
.ins-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.ins-hero-eye::before{content:'';display:inline-block;width:20px;height:1.5px;background:var(--page-accent,#10b981);flex-shrink:0;}
.ins-hero-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:36px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.04em;}
.ins-hero-sub{font-size:13px;color:rgba(255,255,255,0.4);margin:0 0 32px;max-width:520px;line-height:1.65;}
.ins-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.ins-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.ins-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.ins-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.ins-hero-btn{padding:10px 24px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.ins-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.ins-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.ins-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.ins-hero{padding:28px 20px 24px;}.ins-hero-title{font-size:26px;}.ins-hero-stats{gap:22px;}.ins-hero-stat-val{font-size:20px;}}
.ins-tabs{background:#000;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;padding:0 56px;position:sticky;top:0;z-index:40;overflow-x:auto;}
.ins-tab{padding:16px 22px;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.4);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;transition:all 0.15s;white-space:nowrap;font-family:inherit;}
.ins-tab:hover{color:rgba(255,255,255,0.75);}
.ins-tab.active{color:#fff;border-bottom-color:#fff;}
@media(max-width:768px){.ins-tabs{padding:0 12px;}.ins-tab{padding:14px 14px;font-size:9px;}}
.ins-section{padding:48px 56px;}
.ins-section--alt{background:var(--ins-card2);}
.ins-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--ins-sub);margin-bottom:8px;}
.ins-section-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--ins-text);margin:0 0 6px;letter-spacing:-0.03em;}
.ins-section-sub{font-size:13px;color:var(--ins-sub);margin:0 0 28px;line-height:1.6;}
@media(max-width:768px){.ins-section{padding:28px 18px;}.ins-section--alt{padding:28px 18px;}}
.ins-field{display:flex;flex-direction:column;gap:6px;margin-bottom:20px;}
.ins-label{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--ins-label);}
.ins-required{color:var(--ins-red);}
.ins-optional{color:var(--ins-sub);font-weight:400;text-transform:none;letter-spacing:0;}
.ins-input,.ins-select,.ins-textarea{padding:12px 14px;border:1.5px solid var(--ins-border);border-radius:0;background:var(--ins-card);color:var(--ins-text);font-size:13px;font-family:inherit;outline:none;transition:border-color 0.15s;width:100%;box-sizing:border-box;}
.ins-input:focus,.ins-select:focus,.ins-textarea:focus{border-color:var(--ins-accent);}
.ins-input::placeholder,.ins-textarea::placeholder{color:var(--ins-sub);}
.ins-textarea{resize:vertical;min-height:80px;line-height:1.5;}
.ins-hint{font-size:11px;color:var(--ins-sub);margin-top:3px;line-height:1.5;}
.ins-amount-wrap{display:flex;border:1.5px solid var(--ins-border);background:var(--ins-card);transition:border-color 0.15s;}
.ins-amount-wrap:focus-within{border-color:var(--ins-accent);}
.ins-amount-prefix{padding:12px 14px;background:var(--ins-card2);border-right:1.5px solid var(--ins-border);font-size:10px;font-weight:800;letter-spacing:0.08em;color:var(--ins-label);white-space:nowrap;display:flex;align-items:center;}
.ins-amount-wrap .ins-input{border:none;background:transparent;}
.ins-amount-wrap .ins-input:focus{border:none;}
.ins-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
@media(max-width:700px){.ins-row{grid-template-columns:1fr;}}
.ins-check-wrap{display:flex;gap:10px;align-items:flex-start;padding:14px 16px;border:1.5px solid var(--ins-border);background:var(--ins-card2);}
.ins-check-lbl{font-size:13px;color:var(--ins-sub);line-height:1.5;cursor:pointer;}
.ins-submit-row{display:flex;gap:10px;align-items:center;margin-top:4px;}
.ins-submit{padding:13px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;background:var(--ins-text);color:var(--ins-bg);border:1.5px solid var(--ins-text);cursor:pointer;transition:opacity 0.15s;font-family:inherit;}
.ins-submit:hover:not(:disabled){opacity:0.8;}
.ins-submit:disabled{opacity:0.45;cursor:not-allowed;}
.ins-msg{padding:12px 16px;font-size:13px;font-weight:600;border:1.5px solid;margin-bottom:16px;}
.ins-msg--ok{border-color:rgba(22,163,74,0.3);background:rgba(22,163,74,0.06);color:var(--ins-green);}
.ins-msg--err{border-color:rgba(220,38,38,0.3);background:rgba(220,38,38,0.06);color:var(--ins-red);}
.ins-divider{border:none;border-top:1px solid var(--ins-border);margin:8px 0;}
.ins-acc-preview{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border:1.5px solid var(--ins-border);background:var(--ins-card2);}
.ins-acc-type{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--ins-label);}
.ins-acc-num{font-size:11px;color:var(--ins-sub);font-family:monospace;margin-top:2px;}
.ins-acc-bal{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:800;color:var(--ins-text);}
.ins-badge{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:4px 10px;display:inline-flex;align-items:center;gap:5px;}
.ins-badge::before{content:'';width:5px;height:5px;border-radius:50%;background:currentColor;flex-shrink:0;}
.ins-badge--active{background:rgba(22,163,74,0.1);color:var(--ins-green);}
.ins-badge--pending{background:rgba(245,158,11,0.1);color:var(--ins-amber);}
.ins-badge--rejected{background:rgba(220,38,38,0.1);color:var(--ins-red);}
.ins-badge--expired{background:rgba(107,114,128,0.1);color:var(--ins-sub);}
.ins-badge--closed{background:rgba(107,114,128,0.1);color:var(--ins-sub);}
.ins-badge--submitted{background:rgba(59,130,246,0.1);color:var(--ins-blue);}
.ins-badge--under_review{background:rgba(245,158,11,0.1);color:var(--ins-amber);}
.ins-badge--approved{background:rgba(22,163,74,0.1);color:var(--ins-green);}
.ins-badge--paid{background:rgba(16,185,129,0.1);color:var(--ins-green);}
.ins-badge--low{background:rgba(22,163,74,0.1);color:var(--ins-green);}
.ins-badge--moderate{background:rgba(59,130,246,0.1);color:var(--ins-blue);}
.ins-badge--elevated{background:rgba(245,158,11,0.1);color:var(--ins-amber);}
.ins-badge--high{background:rgba(220,38,38,0.1);color:var(--ins-red);}
.ins-badge--very_high{background:rgba(153,27,27,0.1);color:#dc2626;}
.ins-type-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid var(--ins-border);color:var(--ins-label);}
.ins-product-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-bottom:36px;}
.ins-product-card{background:var(--ins-card);border:1.5px solid var(--ins-border);overflow:hidden;cursor:pointer;transition:all 0.15s;}
.ins-product-card:hover{border-color:var(--ins-accent);transform:translateY(-2px);box-shadow:0 6px 24px rgba(0,0,0,0.1);}
.ins-product-card.selected{border-color:var(--ins-accent);box-shadow:0 0 0 3px rgba(29,78,216,0.12);}
.ins-product-top{padding:24px 20px 16px;display:flex;align-items:flex-start;justify-content:space-between;}
.ins-product-icon-wrap{width:54px;height:54px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.ins-product-check{width:22px;height:22px;background:var(--ins-accent);display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:800;flex-shrink:0;border-radius:50%;}
.ins-product-body{padding:0 20px 20px;}
.ins-product-name{font-family:"Plus Jakarta Sans",sans-serif;font-weight:700;font-size:15px;color:var(--ins-text);margin:0 0 6px;line-height:1.3;}
.ins-product-desc{font-size:12px;color:var(--ins-sub);line-height:1.5;margin-bottom:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
.ins-product-stats{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--ins-border);}
.ins-product-stat{padding:10px 14px;border-right:1px solid var(--ins-border);}
.ins-product-stat:last-child{border-right:none;}
.ins-product-stat-lbl{font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--ins-label);margin-bottom:3px;}
.ins-product-stat-val{font-size:12px;font-weight:700;color:var(--ins-text);}
.ins-filter-pills{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:24px;}
.ins-filter-pill{padding:6px 14px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid var(--ins-border);background:transparent;color:var(--ins-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.ins-filter-pill:hover{border-color:var(--ins-text);color:var(--ins-text);}
.ins-filter-pill.active{background:var(--ins-text);color:var(--ins-bg);border-color:var(--ins-text);}
.ins-search-bar{width:100%;padding:14px 16px;font-size:13px;border:1.5px solid var(--ins-border);border-radius:0;background:var(--ins-card);color:var(--ins-text);font-family:inherit;margin-bottom:16px;outline:none;transition:border-color 0.15s;box-sizing:border-box;}
.ins-search-bar:focus{border-color:var(--ins-accent);}
.ins-search-bar::placeholder{color:var(--ins-sub);}
.ins-apply-layout{display:grid;grid-template-columns:1fr 380px;gap:40px;align-items:start;}
@media(max-width:960px){.ins-apply-layout{grid-template-columns:1fr;}}
.ins-summary-panel{background:var(--ins-card);border:1.5px solid var(--ins-border);padding:24px;}
.ins-summary-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--ins-text);margin:0 0 18px;letter-spacing:-0.02em;}
.ins-summary-row{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--ins-border);font-size:13px;}
.ins-summary-row:last-child{border-bottom:none;}
.ins-summary-lbl{color:var(--ins-sub);}
.ins-summary-val{font-weight:700;color:var(--ins-text);}
.ins-summary-total{display:flex;justify-content:space-between;align-items:center;padding:14px 0 0;margin-top:4px;}
.ins-summary-total-lbl{font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--ins-label);}
.ins-summary-total-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--ins-text);}
.ins-nudge{padding:12px 14px;background:rgba(29,78,216,0.06);border:1.5px solid rgba(29,78,216,0.15);font-size:12px;color:var(--ins-blue);line-height:1.55;}
.ins-nudge strong{font-weight:700;}
.ins-policy-grid{display:flex;flex-direction:column;gap:16px;margin-bottom:36px;}
.ins-policy-card{background:var(--ins-card);border:1.5px solid var(--ins-border);overflow:hidden;}
.ins-policy-card--active{border-left:3px solid var(--ins-green);}
.ins-policy-card--pending{border-left:3px solid var(--ins-amber);}
.ins-policy-card--rejected{border-left:3px solid var(--ins-red);}
.ins-policy-card--expired,.ins-policy-card--closed{border-left:3px solid var(--ins-sub);}
.ins-policy-head{padding:18px 22px;border-bottom:1px solid var(--ins-border);display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;}
.ins-policy-pnum{font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ins-sub);font-family:monospace;margin-bottom:4px;}
.ins-policy-pname{font-family:"Plus Jakarta Sans",sans-serif;font-weight:700;font-size:16px;color:var(--ins-text);margin:0;}
.ins-policy-meta{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1px solid var(--ins-border);}
@media(max-width:700px){.ins-policy-meta{grid-template-columns:repeat(2,1fr);}}
.ins-policy-meta-cell{padding:14px 18px;border-right:1px solid var(--ins-border);}
.ins-policy-meta-cell:last-child{border-right:none;}
.ins-policy-meta-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--ins-label);margin-bottom:4px;}
.ins-policy-meta-val{font-size:13px;font-weight:700;color:var(--ins-text);}
.ins-policy-footer{padding:14px 22px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;}
.ins-policy-btn{padding:8px 16px;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;border:1.5px solid;background:transparent;transition:all 0.15s;font-family:inherit;}
.ins-policy-btn--claim{border-color:rgba(96,165,250,0.4);color:var(--ins-blue);}
.ins-policy-btn--claim:hover{background:var(--ins-blue);color:#fff;border-color:var(--ins-blue);}
.ins-policy-btn--detail{border-color:var(--ins-border);color:var(--ins-sub);}
.ins-policy-btn--detail:hover{border-color:var(--ins-text);color:var(--ins-text);}
.ins-coverage-bar-wrap{margin-top:8px;}
.ins-coverage-bar-bg{height:6px;background:var(--ins-border);overflow:hidden;}
.ins-coverage-bar-fill{height:100%;background:linear-gradient(90deg,var(--ins-green),var(--ins-accent));transition:width 0.4s ease;}
.ins-coverage-bar-labels{display:flex;justify-content:space-between;font-size:10px;color:var(--ins-sub);margin-top:4px;}
.ins-claim-grid{display:flex;flex-direction:column;gap:14px;margin-bottom:36px;}
.ins-claim-card{background:var(--ins-card);border:1.5px solid var(--ins-border);overflow:hidden;}
.ins-claim-head{padding:16px 20px;border-bottom:1px solid var(--ins-border);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;}
.ins-claim-num{font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--ins-sub);font-family:monospace;}
.ins-claim-body{padding:16px 20px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
@media(max-width:700px){.ins-claim-body{grid-template-columns:1fr;}}
.ins-claim-info-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--ins-label);margin-bottom:4px;}
.ins-claim-info-val{font-size:13px;font-weight:600;color:var(--ins-text);line-height:1.5;}
.ins-claim-reason{font-size:12px;color:var(--ins-sub);margin-top:6px;font-style:italic;}
.ins-claim-form-wrap{background:var(--ins-card);border:1.5px solid var(--ins-border);padding:28px;}
.ins-claim-form-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:800;color:var(--ins-text);margin:0 0 20px;letter-spacing:-0.02em;}
.ins-empty{text-align:center;padding:52px 24px;background:var(--ins-card);border:1.5px solid var(--ins-border);}
.ins-empty-icon{width:52px;height:52px;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;color:var(--ins-label);}
.ins-empty-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;margin-bottom:8px;color:var(--ins-text);}
.ins-empty-sub{font-size:13px;color:var(--ins-sub);margin-bottom:20px;line-height:1.6;max-width:360px;margin-left:auto;margin-right:auto;}
.ins-empty-btn{padding:12px 28px;background:var(--ins-text);color:var(--ins-bg);border:none;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;font-family:inherit;}
.ins-pulse-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--ins-border);border-bottom:1px solid var(--ins-border);}
.ins-pulse-card{padding:32px 28px;background:var(--ins-card);border-right:1px solid var(--ins-border);}
.ins-pulse-card:last-child{border-right:none;}
.ins-pulse-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--ins-sub);margin-bottom:8px;}
.ins-pulse-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;font-weight:700;color:var(--ins-text);margin-bottom:12px;}
.ins-pulse-body{font-size:13px;color:var(--ins-sub);line-height:1.6;}
@media(max-width:900px){.ins-pulse-grid{grid-template-columns:1fr;}.ins-pulse-card{border-right:none;border-bottom:1px solid var(--ins-border);}}
.ins-mkt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--ins-border);}
.ins-mkt-card{padding:35px 28px;background:var(--ins-card);border-right:1px solid var(--ins-border);border-bottom:1px solid var(--ins-border);display:flex;flex-direction:column;}
.ins-mkt-card:last-child{border-right:none;}
.ins-mkt-card--dark{background:#000!important;}
.ins-mkt-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--ins-sub);margin-bottom:10px;}
.ins-mkt-card--dark .ins-mkt-tag{color:rgba(255,255,255,0.35);}
.ins-mkt-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--ins-text);margin-bottom:12px;line-height:1.35;}
.ins-mkt-card--dark .ins-mkt-title{color:#fff;}
.ins-mkt-body{font-size:13px;color:var(--ins-sub);line-height:1.6;flex:1;}
.ins-mkt-card--dark .ins-mkt-body{color:rgba(255,255,255,0.4);}
.ins-mkt-cta{margin-top:20px;}
.ins-mkt-btn{padding:10px 22px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:1.5px solid var(--ins-border);color:var(--ins-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.ins-mkt-card--dark .ins-mkt-btn{border-color:rgba(255,255,255,0.2);color:rgba(255,255,255,0.5);}
.ins-mkt-btn:hover{background:var(--ins-text);border-color:var(--ins-text);color:var(--ins-bg);}
.ins-mkt-card--dark .ins-mkt-btn:hover{background:#fff;border-color:#fff;color:#000;}
@media(max-width:900px){.ins-mkt-grid{grid-template-columns:1fr;}.ins-mkt-card{border-right:none;}}
.ins-upgrade{background:#000;color:#fff;padding:40px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.ins-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.ins-upgrade-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.02em;}
.ins-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.ins-upgrade-btn{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;font-family:inherit;}
.ins-upgrade-btn:hover{background:transparent;color:#fff;}
.ins-upgrade-btn.ghost{background:transparent;color:#fff;}
.ins-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.ins-upgrade{padding:28px 20px;}}
@keyframes insUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.ins-fadein{animation:insUp 0.3s ease forwards;}
`;

function PolicyStatusBadge({ status }) {
  const map = {
    ACTIVE:         { cls: "ins-badge--active",   label: "Active" },
    PENDING_REVIEW: { cls: "ins-badge--pending",   label: "Pending Review" },
    REJECTED:       { cls: "ins-badge--rejected",  label: "Rejected" },
    EXPIRED:        { cls: "ins-badge--expired",   label: "Expired" },
    CLOSED:         { cls: "ins-badge--closed",    label: "Closed" },
  };
  const v = map[status] || { cls: "ins-badge--expired", label: status };
  return <span className={`ins-badge ${v.cls}`}>{v.label}</span>;
}

function ClaimStatusBadge({ status }) {
  const map = {
    SUBMITTED:    "ins-badge--submitted",
    UNDER_REVIEW: "ins-badge--under_review",
    APPROVED:     "ins-badge--approved",
    REJECTED:     "ins-badge--rejected",
    PAID:         "ins-badge--paid",
  };
  return (
    <span className={`ins-badge ${map[status] || "ins-badge--submitted"}`}>
      {(status || "").replace("_", " ")}
    </span>
  );
}

function RiskBadge({ band }) {
  const map = {
    LOW:       "ins-badge--low",
    MODERATE:  "ins-badge--moderate",
    ELEVATED:  "ins-badge--elevated",
    HIGH:      "ins-badge--high",
    VERY_HIGH: "ins-badge--very_high",
  };
  return <span className={`ins-badge ${map[band] || "ins-badge--moderate"}`}>{band}</span>;
}

/* ── SVG icon helpers ── */
function TypeIcon({ type, color = "#fff", size = 28 }) {
  const s = { width: size, height: size, flexShrink: 0 };
  switch (type) {
    case "LIFE":
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
          <polyline points="9 12 11 14 15 10" stroke={color} strokeWidth="1.8"/>
        </svg>
      );
    case "HEALTH":
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round">
          <rect x="3" y="3" width="18" height="18" rx="3"/>
          <line x1="12" y1="8" x2="12" y2="16"/>
          <line x1="8" y1="12" x2="16" y2="12"/>
        </svg>
      );
    case "AUTO":
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 17H3v-5l2.46-6.16A2 2 0 017.32 4h9.36a2 2 0 011.86 1.84L21 12v5h-2"/>
          <circle cx="7.5" cy="17.5" r="2.5"/>
          <circle cx="16.5" cy="17.5" r="2.5"/>
          <line x1="10" y1="17.5" x2="14" y2="17.5"/>
          <path d="M5 12h14"/>
        </svg>
      );
    case "PROPERTY":
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12l9-9 9 9"/>
          <path d="M5 10v9a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1v-9"/>
        </svg>
      );
    case "TRAVEL":
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
          <line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
      );
    case "MORTGAGE_PROTECTION":
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2"/>
          <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>
          <line x1="6" y1="12" x2="6" y2="12.5"/>
          <line x1="18" y1="12" x2="18" y2="12.5"/>
        </svg>
      );
    case "PURCHASE_PROTECTION":
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
      );
    default:
      return (
        <svg style={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      );
  }
}

function SearchIcon({ color = "currentColor", size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  );
}

function ClipboardIcon({ color = "currentColor", size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/>
      <rect x="8" y="2" width="8" height="4" rx="1"/>
      <line x1="9" y1="12" x2="15" y2="12"/>
      <line x1="9" y1="16" x2="13" y2="16"/>
    </svg>
  );
}

function LockIcon({ color = "currentColor", size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2"/>
      <path d="M7 11V7a5 5 0 0110 0v4"/>
    </svg>
  );
}

function ProductCard({ product, selected, onSelect }) {
  const vis = getTypeVisual(product.insuranceType);
  const fmtL = (n) => {
    const v = Number(n || 0);
    if (v >= 10000000) return `Rs.${(v / 10000000).toFixed(1)}Cr`;
    if (v >= 100000)   return `Rs.${(v / 100000).toFixed(1)}L`;
    if (v >= 1000)     return `Rs.${(v / 1000).toFixed(0)}K`;
    return `Rs.${v.toFixed(0)}`;
  };
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(product)}
      onKeyDown={(e) => e.key === "Enter" && onSelect(product)}
      className={`ins-product-card${selected ? " selected" : ""}`}
      aria-pressed={selected}
    >
      <div className="ins-product-top">
        <div className="ins-product-icon-wrap" style={{ background: vis.bg }}>
          <TypeIcon type={product.insuranceType} color="rgba(255,255,255,0.9)" size={28} />
        </div>
        {selected && <div className="ins-product-check">✓</div>}
      </div>
      <div className="ins-product-body">
        <div className="ins-type-pill" style={{ marginBottom: 10, color: vis.color, borderColor: "var(--ins-border)" }}>
          ● {vis.label}
        </div>
        <h3 className="ins-product-name">{product.productName}</h3>
        <p className="ins-product-desc">{product.shortDescription}</p>
      </div>
      <div className="ins-product-stats">
        <div className="ins-product-stat">
          <div className="ins-product-stat-lbl">Coverage</div>
          <div className="ins-product-stat-val">{fmtL(product.minCoverageAmount)} – {fmtL(product.maxCoverageAmount)}</div>
        </div>
        <div className="ins-product-stat">
          <div className="ins-product-stat-lbl">Rate/yr</div>
          <div className="ins-product-stat-val">{product.basePremiumRate}%</div>
        </div>
      </div>
    </div>
  );
}

const EMPTY_APPLY = {
  productId: "",
  linkedAccountId: "",
  coverageAmount: "",
  termMonths: 12,
  smoker: false,
  notes: "",
  startDate: "",
};

const EMPTY_CLAIM = {
  claimAmount: "",
  claimReason: "",
  evidenceReference: "",
};

export default function Insurance({ customerId, onBack }) {
  const navigate = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };

  const [products, setProducts]               = useState([]);
  const [policies, setPolicies]               = useState([]);
  const [accounts, setAccounts]               = useState([]);
  const [activeTab, setActiveTab]             = useState("policies");
  const [typeFilter, setTypeFilter]           = useState("ALL");
  const [productSearch, setProductSearch]     = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [claimPolicy, setClaimPolicy]         = useState(null);
  const [applyForm, setApplyForm]             = useState(EMPTY_APPLY);
  const [claimForm, setClaimForm]             = useState(EMPTY_CLAIM);
  const [loading, setLoading]                 = useState(false);
  const [msg, setMsg]                         = useState({ text: "", type: "ok" });
  const claimFormRef = useRef(null);

  const showMsg = (text, type = "ok") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "ok" }), 7000);
  };

  const selectedApplyAccount = accounts.find(
    (a) => String(a.accountId) === String(applyForm.linkedAccountId)
  );

  const activePolicies  = useMemo(() => policies.filter(p => p.status === "ACTIVE"), [policies]);
  const pendingPolicies = useMemo(() => policies.filter(p => p.status === "PENDING_REVIEW"), [policies]);

  const visibleProducts = useMemo(() => {
    let list = products;
    if (typeFilter !== "ALL") list = list.filter(p => p.insuranceType === typeFilter);
    if (productSearch.trim()) {
      const q = productSearch.toLowerCase();
      list = list.filter(p =>
        p.productName.toLowerCase().includes(q) ||
        (p.shortDescription || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, typeFilter, productSearch]);

  const availableTypes = useMemo(() => {
    const types = [...new Set(products.map(p => p.insuranceType))];
    return ["ALL", ...types];
  }, [products]);

  const allClaims = useMemo(() =>
    policies.flatMap(p =>
      (p.claims || []).map(c => ({ ...c, policyNumber: p.policyNumber, productName: p.productName }))
    ), [policies]);

  const premiumEst = useMemo(() => {
    if (!selectedProduct || !applyForm.coverageAmount || !applyForm.termMonths) return null;
    const cov = Number(applyForm.coverageAmount);
    const term = Number(applyForm.termMonths);
    const rate = Number(selectedProduct.basePremiumRate);
    if (!cov || !term || !rate) return null;
    return (cov * rate / 100) * term / 12;
  }, [selectedProduct, applyForm.coverageAmount, applyForm.termMonths]);

  const loadProducts = async () => {
    const data = await request("/api/insurance/products");
    setProducts(Array.isArray(data) ? data : []);
  };

  const loadPolicies = async () => {
    if (!customerId) return;
    const data = await request(`/api/insurance/${customerId}`);
    setPolicies(Array.isArray(data) ? data : []);
  };

  const loadAccounts = async () => {
    if (!customerId) return;
    const data = await request(`/api/accounts/customer/${customerId}`);
    const list = Array.isArray(data) ? data : [];
    setAccounts(list);
    if (list.length > 0) {
      setApplyForm(f => ({ ...f, linkedAccountId: f.linkedAccountId || String(list[0].accountId) }));
    }
  };

  useEffect(() => { loadProducts().catch(e => showMsg(e.message, "err")); }, []);
  useEffect(() => {
    if (customerId) {
      loadPolicies().catch(e => showMsg(e.message, "err"));
      loadAccounts().catch(e => showMsg(e.message, "err"));
    }
  }, [customerId]);

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setApplyForm(f => ({ ...f, productId: String(product.productId) }));
  };

  const applyForPolicy = async () => {
    if (!applyForm.productId || !applyForm.linkedAccountId || !applyForm.coverageAmount || !applyForm.startDate) {
      showMsg("Please fill in all required fields.", "err");
      return;
    }
    const product = products.find(p => String(p.productId) === String(applyForm.productId));
    if (!product) { showMsg("Select a product first.", "err"); return; }
    const coverage = Number(applyForm.coverageAmount);
    if (coverage < Number(product.minCoverageAmount) || coverage > Number(product.maxCoverageAmount)) {
      showMsg(`Coverage must be between Rs.${Number(product.minCoverageAmount).toLocaleString("en-IN")} and Rs.${Number(product.maxCoverageAmount).toLocaleString("en-IN")}.`, "err");
      return;
    }
    try {
      setLoading(true);
      const res = await request(`/api/insurance/${customerId}`, "POST", {
        productId: Number(applyForm.productId),
        linkedAccountId: Number(applyForm.linkedAccountId),
        coverageAmount: Number(applyForm.coverageAmount),
        termMonths: Number(applyForm.termMonths),
        smoker: Boolean(applyForm.smoker),
        notes: applyForm.notes,
        startDate: applyForm.startDate,
      });
      const statusMsg = res.status === "ACTIVE"
        ? `Policy issued! ${res.policyNumber} — Status: Active`
        : res.status === "PENDING_REVIEW"
        ? `Application submitted — ${res.policyNumber} — Pending review`
        : `Application processed — ${res.policyNumber} — Status: ${res.status}`;
      showMsg(statusMsg, "ok");
      setApplyForm(EMPTY_APPLY);
      setSelectedProduct(null);
      await Promise.all([loadPolicies(), loadAccounts()]);
      setActiveTab("policies");
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const submitClaim = async () => {
    if (!claimPolicy) { showMsg("Select an active policy to file a claim.", "err"); return; }
    if (!claimForm.claimAmount || !claimForm.claimReason) {
      showMsg("Claim amount and reason are required.", "err");
      return;
    }
    try {
      setLoading(true);
      const res = await request(`/api/insurance/${claimPolicy.policyId}/claim`, "POST", {
        claimAmount: Number(claimForm.claimAmount),
        claimReason: claimForm.claimReason,
        evidenceReference: claimForm.evidenceReference || null,
      });
      const claimStatusMsg = res.status === "PAID"
        ? `Claim approved & paid! ${res.claimNumber} — Payout: Rs.${Number(res.payoutAmount).toLocaleString("en-IN")}`
        : `Claim submitted — ${res.claimNumber} — Status: ${(res.status || "").replace("_", " ")}`;
      showMsg(claimStatusMsg, "ok");
      setClaimForm(EMPTY_CLAIM);
      setClaimPolicy(null);
      await loadPolicies();
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const startClaim = (policy) => {
    setClaimPolicy(policy);
    setClaimForm(EMPTY_CLAIM);
    setActiveTab("claims");
    setTimeout(() => claimFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
  };

  const fmtAmt  = (n) => `Rs.${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
  const fmtL    = (n) => {
    const v = Number(n || 0);
    if (v >= 10000000) return `Rs.${(v / 10000000).toFixed(1)}Cr`;
    if (v >= 100000)   return `Rs.${(v / 100000).toFixed(1)}L`;
    if (v >= 1000)     return `Rs.${(v / 1000).toFixed(0)}K`;
    return `Rs.${v.toFixed(0)}`;
  };

  return (
    <div className="ins-shell">
      <style>{INS_CSS}</style>
      <Navbar activeTab="insurance" onLogout={logout} />

      {/* Hero */}
      <section className="ins-hero" style={{ "--page-accent": "#10b981" }}>
        <p className="ins-hero-eye" style={{ "--page-accent": "#10b981" }}>Silverstone · Insurance Suite</p>
        <h1 className="ins-hero-title">Insurance &amp; Protection</h1>
        <p className="ins-hero-sub">
          Comprehensive bancassurance — Life, Health, Auto, Property, and Travel coverage backed by Silverstone.
        </p>
        <div className="ins-hero-stats">
          {[
            { val: products.length,        lbl: "Products Available" },
            { val: activePolicies.length,  lbl: "Active Policies" },
            { val: pendingPolicies.length, lbl: "Pending Review" },
            { val: allClaims.length,       lbl: "Total Claims" },
          ].map(s => (
            <div key={s.lbl}>
              <div className="ins-hero-stat-val">{s.val}</div>
              <div className="ins-hero-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="ins-hero-actions">
          <button className={`ins-hero-btn${activeTab === "policies" ? " ins-hero-btn--solid" : ""}`} onClick={() => setActiveTab("policies")}>My Policies</button>
          <button className={`ins-hero-btn${activeTab === "marketplace" ? " ins-hero-btn--solid" : ""}`} onClick={() => setActiveTab("marketplace")}>Explore Products</button>
          <button className={`ins-hero-btn${activeTab === "claims" ? " ins-hero-btn--solid" : ""}`} onClick={() => setActiveTab("claims")}>File a Claim</button>
          <button className="ins-hero-btn" onClick={() => navigate("/dashboard")}>Dashboard</button>
        </div>
      </section>

      {/* Global message */}
      {msg.text && (
        <div style={{ padding: "16px 56px 0" }}>
          <div className={`ins-msg ins-msg--${msg.type} ins-fadein`}>{msg.text}</div>
        </div>
      )}

      {/* Sticky tabs */}
      <nav className="ins-tabs" role="tablist" aria-label="Insurance sections">
        {[
          { id: "policies",    label: "My Policies" },
          { id: "marketplace", label: "Marketplace" },
          { id: "claims",      label: "Claims Center" },
        ].map(t => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            className={`ins-tab${activeTab === t.id ? " active" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* ══ TAB: MY POLICIES ══ */}
      {activeTab === "policies" && (
        <>
          <section className="ins-section ins-fadein">
            <p className="ins-section-eye">Your Coverage</p>
            <h2 className="ins-section-title">My Policies</h2>
            <p className="ins-section-sub">
              {policies.length > 0
                ? `${policies.length} polic${policies.length === 1 ? "y" : "ies"} on file — ${activePolicies.length} active.`
                : "No policies yet. Explore the marketplace to get covered today."}
            </p>

            {policies.length === 0 ? (
              <div className="ins-empty">
                <div className="ins-empty-icon"><TypeIcon type="LIFE" color="var(--ins-label)" size={36} /></div>
                <div className="ins-empty-title">No policies found</div>
                <p className="ins-empty-sub">
                  You have no insurance policies with Silverstone yet. Browse our marketplace to find the right coverage for you.
                </p>
                <button className="ins-empty-btn" onClick={() => setActiveTab("marketplace")}>Explore Marketplace</button>
              </div>
            ) : (
              <div className="ins-policy-grid">
                {policies.map(policy => {
                  const vis = getTypeVisual(policy.insuranceType);
                  const statusKey = (policy.status || "").toLowerCase().replace("_review", "").replace("pending", "pending");
                  const coveredPct = policy.totalClaimed && policy.coverageAmount
                    ? Math.min(100, (Number(policy.totalClaimed) / Number(policy.coverageAmount)) * 100)
                    : 0;
                  return (
                    <div key={policy.policyId} className={`ins-policy-card ins-policy-card--${statusKey}`}>
                      <div className="ins-policy-head">
                        <div>
                          <div className="ins-policy-pnum">{policy.policyNumber}</div>
                          <h3 className="ins-policy-pname">{policy.productName}</h3>
                          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
                            <span className="ins-type-pill" style={{ color: vis.color }}>● {vis.label}</span>
                            <PolicyStatusBadge status={policy.status} />
                            {policy.riskBand && <RiskBadge band={policy.riskBand} />}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontSize: 22, fontWeight: 800, color: "var(--ins-text)" }}>
                            {fmtL(policy.coverageAmount)}
                          </div>
                          <div style={{ fontSize: 10, color: "var(--ins-sub)", marginTop: 2 }}>Total Coverage</div>
                        </div>
                      </div>
                      <div className="ins-policy-meta">
                        <div className="ins-policy-meta-cell">
                          <div className="ins-policy-meta-lbl">Premium</div>
                          <div className="ins-policy-meta-val">{fmtAmt(policy.premiumAmount)}</div>
                        </div>
                        <div className="ins-policy-meta-cell">
                          <div className="ins-policy-meta-lbl">Term</div>
                          <div className="ins-policy-meta-val">{policy.termMonths} months</div>
                        </div>
                        <div className="ins-policy-meta-cell">
                          <div className="ins-policy-meta-lbl">Start Date</div>
                          <div className="ins-policy-meta-val">{fmtDate(policy.startDate)}</div>
                        </div>
                        <div className="ins-policy-meta-cell">
                          <div className="ins-policy-meta-lbl">End Date</div>
                          <div className="ins-policy-meta-val">{fmtDate(policy.endDate)}</div>
                        </div>
                      </div>
                      {policy.status === "ACTIVE" && (
                        <div style={{ padding: "12px 22px 4px" }}>
                          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--ins-label)", marginBottom: 6 }}>
                            Coverage Used — {fmtL(policy.totalClaimed)} of {fmtL(policy.coverageAmount)}
                          </div>
                          <div className="ins-coverage-bar-wrap">
                            <div className="ins-coverage-bar-bg">
                              <div className="ins-coverage-bar-fill" style={{ width: `${coveredPct}%` }} />
                            </div>
                            <div className="ins-coverage-bar-labels">
                              <span>Rs.0</span>
                              <span>Remaining: {fmtL(policy.remainingCoverage)}</span>
                            </div>
                          </div>
                        </div>
                      )}
                      {policy.claims && policy.claims.length > 0 && (
                        <div style={{ padding: "10px 22px", borderTop: "1px solid var(--ins-border)" }}>
                          <div style={{ fontSize: 10, color: "var(--ins-sub)", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
                            Claims ({policy.claims.length})
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            {policy.claims.slice(0, 3).map(claim => (
                              <div key={claim.claimId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "var(--ins-card2)", border: "1px solid var(--ins-border)" }}>
                                <div>
                                  <span style={{ fontFamily: "monospace", fontSize: 10, color: "var(--ins-sub)" }}>{claim.claimNumber}</span>
                                  {claim.claimReason && (
                                    <span style={{ fontSize: 11, color: "var(--ins-sub)", marginLeft: 10 }}>
                                      {claim.claimReason.slice(0, 50)}{claim.claimReason.length > 50 ? "…" : ""}
                                    </span>
                                  )}
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                  <span style={{ fontWeight: 700, fontSize: 13 }}>{fmtAmt(claim.claimAmount)}</span>
                                  <ClaimStatusBadge status={claim.status} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="ins-policy-footer">
                        {policy.status === "ACTIVE" && (
                          <button className="ins-policy-btn ins-policy-btn--claim" onClick={() => startClaim(policy)}>
                            File a Claim
                          </button>
                        )}
                        <button className="ins-policy-btn ins-policy-btn--detail" onClick={() => setActiveTab("marketplace")}>
                          View Products
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          <div className="ins-pulse-grid">
            {[
              { tag: "Coverage Tip", title: "How much cover do you need?", body: "A common rule: Life coverage of 10–15× your annual income. Explore our marketplace for flexible coverage options tailored to your life stage." },
              { tag: "Claims Guide", title: "Fast-track your claim", body: "Claims ≤ 25% of total coverage AND a risk score ≤ 55 qualify for instant auto-approval with immediate payout to your linked account." },
              { tag: "Policy Review", title: "Review annually", body: "Life events — marriage, home purchase, new dependents — change your insurance needs. Review your coverage each year to close any gaps." },
            ].map(c => (
              <div key={c.tag} className="ins-pulse-card">
                <div className="ins-pulse-tag">{c.tag}</div>
                <div className="ins-pulse-title">{c.title}</div>
                <p className="ins-pulse-body">{c.body}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ══ TAB: MARKETPLACE ══ */}
      {activeTab === "marketplace" && (
        <>
          <section className="ins-section ins-fadein">
            <p className="ins-section-eye">Product Catalogue</p>
            <h2 className="ins-section-title">Insurance Marketplace</h2>
            <p className="ins-section-sub">
              {products.length} products across Life, Health, Auto, Property, Travel and more. Select a product to apply.
            </p>
            <input
              className="ins-search-bar"
              placeholder="Search products — Life, Health, Auto, Travel…"
              value={productSearch}
              onChange={e => setProductSearch(e.target.value)}
              aria-label="Search insurance products"
            />
            <div className="ins-filter-pills" role="group" aria-label="Filter by insurance type">
              {availableTypes.map(t => (
                <button
                  key={t}
                  className={`ins-filter-pill${typeFilter === t ? " active" : ""}`}
                  onClick={() => setTypeFilter(t)}
                >
                  {t === "ALL" ? "All Types" : (TYPE_VISUALS[t]?.label || t)}
                </button>
              ))}
            </div>
            {visibleProducts.length === 0 ? (
              <div className="ins-empty">
                <div className="ins-empty-icon"><SearchIcon color="var(--ins-label)" /></div>
                <div className="ins-empty-title">No products match</div>
                <p className="ins-empty-sub">Try clearing the search or changing the type filter.</p>
                <button className="ins-empty-btn" onClick={() => { setProductSearch(""); setTypeFilter("ALL"); }}>Clear Filters</button>
              </div>
            ) : (
              <div className="ins-product-grid">
                {visibleProducts.map(p => (
                  <ProductCard
                    key={p.productId}
                    product={p}
                    selected={selectedProduct?.productId === p.productId}
                    onSelect={handleSelectProduct}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="ins-section ins-section--alt ins-fadein">
            <p className="ins-section-eye">Apply Now</p>
            <h2 className="ins-section-title">Purchase a Policy</h2>
            <p className="ins-section-sub">
              {selectedProduct
                ? `Applying for: ${selectedProduct.productName} — fill the details below.`
                : "Select a product above, then complete the form."}
            </p>

            <div className="ins-apply-layout">
              <div>
                <div className="ins-field">
                  <label className="ins-label">Product <span className="ins-required">*</span></label>
                  <select
                    className="ins-select"
                    value={applyForm.productId}
                    onChange={e => {
                      const prod = products.find(p => String(p.productId) === e.target.value);
                      if (prod) handleSelectProduct(prod);
                      else setApplyForm(f => ({ ...f, productId: e.target.value }));
                    }}
                  >
                    <option value="">— Select a product —</option>
                    {products.map(p => (
                      <option key={p.productId} value={String(p.productId)}>
                        {p.productName} ({TYPE_VISUALS[p.insuranceType]?.label || p.insuranceType})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedProduct && (
                  <div style={{ padding: "14px 16px", border: "1.5px solid var(--ins-border)", background: "var(--ins-card2)", marginBottom: 20 }}>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--ins-label)", marginBottom: 6 }}>Product Details</div>
                    <div style={{ fontSize: 13, color: "var(--ins-sub)", lineHeight: 1.6, marginBottom: 8 }}>{selectedProduct.shortDescription}</div>
                    <div style={{ fontSize: 12, color: "var(--ins-sub)" }}>
                      Coverage: {fmtL(selectedProduct.minCoverageAmount)} – {fmtL(selectedProduct.maxCoverageAmount)} · Age: {selectedProduct.minAge}–{selectedProduct.maxAge} yrs · Rate: {selectedProduct.basePremiumRate}% /yr
                    </div>
                    {selectedProduct.benefitsSummary && (
                      <div style={{ fontSize: 12, color: "var(--ins-sub)", marginTop: 6, lineHeight: 1.5 }}>
                        <strong style={{ color: "var(--ins-label)" }}>Benefits: </strong>{selectedProduct.benefitsSummary}
                      </div>
                    )}
                  </div>
                )}

                <div className="ins-field">
                  <label className="ins-label">Linked Account <span className="ins-required">*</span></label>
                  <select
                    className="ins-select"
                    value={applyForm.linkedAccountId}
                    onChange={e => setApplyForm(f => ({ ...f, linkedAccountId: e.target.value }))}
                  >
                    <option value="">— Select account —</option>
                    {accounts.map(a => (
                      <option key={a.accountId} value={String(a.accountId)}>
                        {a.accountType} ···{String(a.accountNumber || "").slice(-4)} — Rs.{Number(a.balance || 0).toLocaleString("en-IN")}
                      </option>
                    ))}
                  </select>
                  {selectedApplyAccount && (
                    <div className="ins-acc-preview" style={{ marginTop: 8 }}>
                      <div>
                        <div className="ins-acc-type">{selectedApplyAccount.accountType}</div>
                        <div className="ins-acc-num">···{String(selectedApplyAccount.accountNumber || "").slice(-4)}</div>
                      </div>
                      <div className="ins-acc-bal">
                        Rs.{Number(selectedApplyAccount.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="ins-row">
                  <div className="ins-field" style={{ margin: 0 }}>
                    <label className="ins-label">Coverage Amount <span className="ins-required">*</span></label>
                    <div className="ins-amount-wrap">
                      <span className="ins-amount-prefix">Rs.</span>
                      <input
                        type="number"
                        className="ins-input"
                        placeholder={selectedProduct ? `${selectedProduct.minCoverageAmount}–${selectedProduct.maxCoverageAmount}` : "e.g. 500000"}
                        min={selectedProduct?.minCoverageAmount || 0}
                        max={selectedProduct?.maxCoverageAmount || undefined}
                        value={applyForm.coverageAmount}
                        onChange={e => setApplyForm(f => ({ ...f, coverageAmount: e.target.value }))}
                      />
                    </div>
                    {selectedProduct && (
                      <div className="ins-hint">Min: {fmtL(selectedProduct.minCoverageAmount)} · Max: {fmtL(selectedProduct.maxCoverageAmount)}</div>
                    )}
                  </div>
                  <div className="ins-field" style={{ margin: 0 }}>
                    <label className="ins-label">Term (Months) <span className="ins-required">*</span></label>
                    <select
                      className="ins-select"
                      value={applyForm.termMonths}
                      onChange={e => setApplyForm(f => ({ ...f, termMonths: Number(e.target.value) }))}
                    >
                      {[6, 12, 24, 36, 60, 120].map(m => (
                        <option key={m} value={m}>{m} months ({(m / 12).toFixed(m < 12 ? 1 : 0)} yr{m >= 24 ? "s" : ""})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ins-row" style={{ marginTop: 16 }}>
                  <div className="ins-field" style={{ margin: 0 }}>
                    <label className="ins-label">Start Date <span className="ins-required">*</span></label>
                    <input
                      type="date"
                      className="ins-input"
                      min={new Date().toISOString().split("T")[0]}
                      value={applyForm.startDate}
                      onChange={e => setApplyForm(f => ({ ...f, startDate: e.target.value }))}
                    />
                  </div>
                  <div className="ins-field" style={{ margin: 0, justifyContent: "flex-end" }}>
                    <label className="ins-label">Health Declaration</label>
                    <div className="ins-check-wrap">
                      <input
                        type="checkbox"
                        id="smokerCheck"
                        checked={applyForm.smoker}
                        onChange={e => setApplyForm(f => ({ ...f, smoker: e.target.checked }))}
                      />
                      <label className="ins-check-lbl" htmlFor="smokerCheck">
                        I am a smoker / tobacco user (affects premium on Life &amp; Health products)
                      </label>
                    </div>
                  </div>
                </div>

                <div className="ins-field" style={{ marginTop: 16 }}>
                  <label className="ins-label">Notes <span className="ins-optional">(optional)</span></label>
                  <textarea
                    className="ins-textarea"
                    placeholder="Any additional information…"
                    value={applyForm.notes}
                    onChange={e => setApplyForm(f => ({ ...f, notes: e.target.value }))}
                    rows={3}
                  />
                </div>

                <div className="ins-submit-row">
                  <button
                    className="ins-submit"
                    disabled={loading || !applyForm.productId || !applyForm.linkedAccountId || !applyForm.coverageAmount || !applyForm.startDate}
                    onClick={applyForPolicy}
                  >
                    {loading ? "Submitting…" : "Apply for Policy"}
                  </button>
                </div>
              </div>

              <div>
                <div className="ins-summary-panel">
                  <div className="ins-summary-title">Application Summary</div>
                  <div className="ins-summary-row">
                    <span className="ins-summary-lbl">Product</span>
                    <span className="ins-summary-val">{selectedProduct?.productName || "—"}</span>
                  </div>
                  <div className="ins-summary-row">
                    <span className="ins-summary-lbl">Type</span>
                    <span className="ins-summary-val">{selectedProduct ? (TYPE_VISUALS[selectedProduct.insuranceType]?.label || selectedProduct.insuranceType) : "—"}</span>
                  </div>
                  <div className="ins-summary-row">
                    <span className="ins-summary-lbl">Coverage</span>
                    <span className="ins-summary-val">{applyForm.coverageAmount ? fmtL(applyForm.coverageAmount) : "—"}</span>
                  </div>
                  <div className="ins-summary-row">
                    <span className="ins-summary-lbl">Term</span>
                    <span className="ins-summary-val">{applyForm.termMonths} months</span>
                  </div>
                  <div className="ins-summary-row">
                    <span className="ins-summary-lbl">Linked Account</span>
                    <span className="ins-summary-val">{selectedApplyAccount ? `···${String(selectedApplyAccount.accountNumber || "").slice(-4)}` : "—"}</span>
                  </div>
                  <div className="ins-summary-row">
                    <span className="ins-summary-lbl">Smoker</span>
                    <span className="ins-summary-val">{applyForm.smoker ? "Yes" : "No"}</span>
                  </div>
                  <hr className="ins-divider" />
                  <div className="ins-summary-total">
                    <span className="ins-summary-total-lbl">Est. Premium</span>
                    <span className="ins-summary-total-val">{premiumEst != null ? fmtAmt(premiumEst) : "—"}</span>
                  </div>
                  {premiumEst != null && (
                    <div style={{ fontSize: 10, color: "var(--ins-sub)", marginTop: 4 }}>
                      Estimated total for {applyForm.termMonths} months. Actual premium calculated at issuance.
                    </div>
                  )}
                  {selectedProduct?.requiresRiskReview && (
                    <div className="ins-nudge" style={{ marginTop: 14 }}>
                      <strong>Risk Review Required.</strong> This product requires manual underwriting. Your application will be reviewed before activation.
                    </div>
                  )}
                  {selectedApplyAccount && premiumEst != null && Number(selectedApplyAccount.balance) >= premiumEst && (
                    <div className="ins-nudge" style={{ marginTop: 10, background: "rgba(22,163,74,0.06)", borderColor: "rgba(22,163,74,0.2)", color: "var(--ins-green)" }}>
                      <strong>Sufficient balance.</strong> Your account covers the estimated premium.
                    </div>
                  )}
                  {selectedApplyAccount && premiumEst != null && Number(selectedApplyAccount.balance) < premiumEst && (
                    <div className="ins-nudge" style={{ marginTop: 10, background: "rgba(220,38,38,0.06)", borderColor: "rgba(220,38,38,0.2)", color: "var(--ins-red)" }}>
                      <strong>Insufficient balance.</strong> Please top up your account before applying.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          <div className="ins-mkt-grid">
            {[
              { tag: "Life Insurance", title: "Your family's financial security", body: "Term Life and Whole Life policies with coverage up to Rs.30L. Lock in your rate today and give your family peace of mind." },
              { tag: "Health Shield", title: "Cashless hospitalisation cover", body: "Health Shield and Critical Illness Care — up to Rs.15L coverage with straightforward claims processing at network hospitals.", dark: true },
              { tag: "Auto & Property", title: "Protect what you own", body: "Comprehensive Auto Protect and Property Shield policies. Minimal rate, maximum peace of mind for your vehicle and home." },
            ].map(card => (
              <div key={card.tag} className={`ins-mkt-card${card.dark ? " ins-mkt-card--dark" : ""}`}>
                <div className="ins-mkt-tag">{card.tag}</div>
                <div className="ins-mkt-title">{card.title}</div>
                <p className="ins-mkt-body">{card.body}</p>
                <div className="ins-mkt-cta">
                  <button className="ins-mkt-btn" onClick={() => setActiveTab("marketplace")}>Explore →</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ══ TAB: CLAIMS CENTER ══ */}
      {activeTab === "claims" && (
        <>
          <section className="ins-section ins-fadein">
            <p className="ins-section-eye">Claims History</p>
            <h2 className="ins-section-title">All Claims</h2>
            <p className="ins-section-sub">
              {allClaims.length > 0
                ? `${allClaims.length} claim${allClaims.length === 1 ? "" : "s"} filed across your policies.`
                : "No claims filed yet."}
            </p>
            {allClaims.length === 0 ? (
              <div className="ins-empty">
                <div className="ins-empty-icon"><ClipboardIcon color="var(--ins-label)" /></div>
                <div className="ins-empty-title">No claims filed</div>
                <p className="ins-empty-sub">You have not filed any claims. Use the form below if you have an active policy and an eligible event.</p>
              </div>
            ) : (
              <div className="ins-claim-grid">
                {allClaims.map(claim => (
                  <div key={claim.claimId} className="ins-claim-card">
                    <div className="ins-claim-head">
                      <div>
                        <div className="ins-claim-num">{claim.claimNumber}</div>
                        <div style={{ fontSize: 12, color: "var(--ins-sub)", marginTop: 2 }}>
                          Policy: {claim.policyNumber} · {claim.productName}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
                        <span style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontSize: 18, fontWeight: 800, color: "var(--ins-text)" }}>
                          {fmtAmt(claim.claimAmount)}
                        </span>
                        <ClaimStatusBadge status={claim.status} />
                      </div>
                    </div>
                    <div className="ins-claim-body">
                      <div>
                        <div className="ins-claim-info-lbl">Payout</div>
                        <div className="ins-claim-info-val">{fmtAmt(claim.payoutAmount)}</div>
                      </div>
                      <div>
                        <div className="ins-claim-info-lbl">Submitted</div>
                        <div className="ins-claim-info-val">{fmtDate(claim.submittedAt)}</div>
                      </div>
                      <div>
                        <div className="ins-claim-info-lbl">Reviewed</div>
                        <div className="ins-claim-info-val">{claim.reviewedAt ? fmtDate(claim.reviewedAt) : "Pending"}</div>
                      </div>
                    </div>
                    {claim.claimReason && (
                      <div style={{ padding: "0 20px 14px" }}>
                        <div className="ins-claim-info-lbl">Reason</div>
                        <div className="ins-claim-reason">{claim.claimReason}</div>
                      </div>
                    )}
                    {claim.remarks && (
                      <div style={{ padding: "0 20px 14px" }}>
                        <div className="ins-claim-info-lbl">Remarks</div>
                        <div style={{ fontSize: 12, color: "var(--ins-sub)" }}>{claim.remarks}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="ins-section ins-section--alt ins-fadein" ref={claimFormRef}>
            <p className="ins-section-eye">Submit a Claim</p>
            <h2 className="ins-section-title">File a New Claim</h2>
            <p className="ins-section-sub">
              Select an active policy, provide the claim details and submit. Small claims may be auto-approved instantly.
            </p>

            {activePolicies.length === 0 ? (
              <div className="ins-empty">
                <div className="ins-empty-icon"><LockIcon color="var(--ins-label)" /></div>
                <div className="ins-empty-title">No active policies</div>
                <p className="ins-empty-sub">You need an active policy to file a claim. Visit the Marketplace to get covered.</p>
                <button className="ins-empty-btn" onClick={() => setActiveTab("marketplace")}>Go to Marketplace</button>
              </div>
            ) : (
              <div className="ins-claim-form-wrap">
                <div className="ins-claim-form-title">
                  {claimPolicy ? `Filing claim for: ${claimPolicy.policyNumber}` : "New Claim"}
                </div>

                <div className="ins-field">
                  <label className="ins-label">Policy <span className="ins-required">*</span></label>
                  <select
                    className="ins-select"
                    value={claimPolicy?.policyId || ""}
                    onChange={e => {
                      const pol = activePolicies.find(p => String(p.policyId) === e.target.value);
                      setClaimPolicy(pol || null);
                    }}
                  >
                    <option value="">— Select active policy —</option>
                    {activePolicies.map(p => (
                      <option key={p.policyId} value={String(p.policyId)}>
                        {p.policyNumber} · {p.productName} · Remaining: {fmtL(p.remainingCoverage)}
                      </option>
                    ))}
                  </select>
                </div>

                {claimPolicy && (
                  <div style={{ padding: "12px 16px", background: "var(--ins-card)", border: "1.5px solid var(--ins-border)", marginBottom: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--ins-label)", marginBottom: 4 }}>Coverage Remaining</div>
                        <div style={{ fontFamily: '"Plus Jakarta Sans",sans-serif', fontSize: 22, fontWeight: 800, color: "var(--ins-text)" }}>
                          {fmtL(claimPolicy.remainingCoverage)}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--ins-sub)", marginTop: 2 }}>
                          Total: {fmtL(claimPolicy.coverageAmount)} · Claimed: {fmtL(claimPolicy.totalClaimed)}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <PolicyStatusBadge status={claimPolicy.status} />
                        {claimPolicy.riskBand && <RiskBadge band={claimPolicy.riskBand} />}
                      </div>
                    </div>
                    <div className="ins-nudge" style={{ marginTop: 12 }}>
                      <strong>Auto-approval:</strong> Claims ≤ 25% of total coverage AND risk score ≤ 55 get instant payout. Higher claims go to manual review.
                    </div>
                  </div>
                )}

                <div className="ins-field">
                  <label className="ins-label">Claim Amount <span className="ins-required">*</span></label>
                  <div className="ins-amount-wrap">
                    <span className="ins-amount-prefix">Rs.</span>
                    <input
                      type="number"
                      className="ins-input"
                      placeholder="e.g. 50000"
                      min={1}
                      max={claimPolicy ? Number(claimPolicy.remainingCoverage) : undefined}
                      value={claimForm.claimAmount}
                      onChange={e => setClaimForm(f => ({ ...f, claimAmount: e.target.value }))}
                    />
                  </div>
                  {claimPolicy && (
                    <div className="ins-hint">Maximum claimable: {fmtL(claimPolicy.remainingCoverage)}</div>
                  )}
                </div>

                <div className="ins-field">
                  <label className="ins-label">Claim Reason <span className="ins-required">*</span></label>
                  <textarea
                    className="ins-textarea"
                    placeholder="Describe the incident or reason for the claim…"
                    rows={4}
                    value={claimForm.claimReason}
                    onChange={e => setClaimForm(f => ({ ...f, claimReason: e.target.value }))}
                  />
                </div>

                <div className="ins-field">
                  <label className="ins-label">Evidence Reference <span className="ins-optional">(optional)</span></label>
                  <input
                    type="text"
                    className="ins-input"
                    placeholder="Hospital ref, police report No., invoice ID…"
                    value={claimForm.evidenceReference}
                    onChange={e => setClaimForm(f => ({ ...f, evidenceReference: e.target.value }))}
                  />
                  <div className="ins-hint">A valid evidence reference speeds up claim assessment.</div>
                </div>

                <div className="ins-submit-row">
                  <button
                    className="ins-submit"
                    disabled={loading || !claimPolicy || !claimForm.claimAmount || !claimForm.claimReason}
                    onClick={submitClaim}
                  >
                    {loading ? "Submitting…" : "Submit Claim"}
                  </button>
                  {claimPolicy && (
                    <button
                      style={{ padding: "13px 20px", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", background: "transparent", border: "1.5px solid var(--ins-border)", color: "var(--ins-sub)", cursor: "pointer", fontFamily: "inherit" }}
                      onClick={() => { setClaimPolicy(null); setClaimForm(EMPTY_CLAIM); }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          <div className="ins-pulse-grid">
            {[
              { tag: "Auto-Approval", title: "How instant claims work", body: "Claims ≤ 25% of coverage AND risk score ≤ 55 qualify for instant auto-approval. The payout credits your linked account immediately." },
              { tag: "Documentation", title: "Evidence speeds review", body: "Include hospital admission numbers, police report IDs, or invoice references. Clear documentation reduces review time from days to hours." },
              { tag: "Claim Limits", title: "Remaining coverage matters", body: "Each approved claim reduces remaining coverage. If coverage hits zero, the policy closes automatically. Plan ahead and renew early." },
            ].map(c => (
              <div key={c.tag} className="ins-pulse-card">
                <div className="ins-pulse-tag">{c.tag}</div>
                <div className="ins-pulse-title">{c.title}</div>
                <p className="ins-pulse-body">{c.body}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Bundle upgrade banner */}
      <div className="ins-upgrade">
        <div>
          <div className="ins-upgrade-label">Exclusive Offer</div>
          <div className="ins-upgrade-title">Bundle &amp; Save — Combine Life + Health for 15% off</div>
        </div>
        <div className="ins-upgrade-btns">
          <button className="ins-upgrade-btn" onClick={() => { setActiveTab("marketplace"); setTypeFilter("ALL"); }}>
            View Bundle
          </button>
          <button className="ins-upgrade-btn ghost" onClick={() => navigate("/dashboard")}>
            Dashboard
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
