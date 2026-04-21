// REBUILT — Investments page · Silverstone Wealth Management Hub
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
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
  if (!response.ok) {
    throw new Error(typeof data === "string" ? data : data?.message || "Request failed");
  }
  return data;
}

/* ─────────────────────────────────────────────────
   CONSTANTS
   ───────────────────────────────────────────────── */
const TYPE_META = {
  STOCKS:         { label: "Stocks",       color: "#60a5fa", bg: "rgba(96,165,250,0.12)" },
  MUTUAL_FUNDS:   { label: "Mutual Funds", color: "#4ade80", bg: "rgba(74,222,128,0.12)" },
  BONDS:          { label: "Bonds",        color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  ETF:            { label: "ETF",          color: "#a78bfa", bg: "rgba(167,139,250,0.12)" },
  CRYPTOCURRENCY: { label: "Crypto",       color: "#f97316", bg: "rgba(249,115,22,0.12)" },
};
const ALLOC_COLORS = ["#60a5fa","#4ade80","#fbbf24","#a78bfa","#f97316","#38bdf8","#fb7185","#34d399"];

const INV_CSS = `
[data-pub-theme="dark"] .inv-shell{--inv-bg:#07090f;--inv-card:#111827;--inv-card2:#0d1220;--inv-border:rgba(255,255,255,0.07);--inv-text:#e2e8f0;--inv-sub:#64748b;--inv-label:#94a3b8;--inv-accent:#60a5fa;--inv-green:#4ade80;--inv-red:#f87171;--inv-blue:#60a5fa;--inv-amber:#fbbf24;--inv-hover:rgba(255,255,255,0.03);--inv-stripe:rgba(255,255,255,0.015);}
[data-pub-theme="light"] .inv-shell,.inv-shell{--inv-bg:#f4f6fa;--inv-card:#fff;--inv-card2:#fafbfc;--inv-border:#e4e8ef;--inv-text:#111827;--inv-sub:#6b7280;--inv-label:#4b5563;--inv-accent:#1d4ed8;--inv-green:#16a34a;--inv-red:#dc2626;--inv-blue:#2563eb;--inv-amber:#b45309;--inv-hover:#f8f9fb;--inv-stripe:#f9fafb;}
.inv-shell{background:var(--inv-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Plus Jakarta Sans","Manrope","Inter",sans-serif;color:var(--inv-text);font-size:14px;}
.inv-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.inv-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 75% 40%,rgba(99,102,241,0.12) 0%,transparent 55%),radial-gradient(ellipse at 15% 85%,rgba(139,92,246,0.07) 0%,transparent 50%);}
.inv-hero::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--page-accent,#6366f1) 0%,transparent 70%);z-index:2;}
.inv-hero>*{position:relative;z-index:1;}
.inv-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.inv-hero-eye::before{content:'';display:inline-block;width:20px;height:1.5px;background:var(--page-accent,#6366f1);flex-shrink:0;}
.inv-hero-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:38px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.04em;line-height:1.1;}
.inv-hero-sub{font-size:13px;color:rgba(255,255,255,0.4);margin:0 0 32px;max-width:560px;line-height:1.65;}
.inv-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.inv-hero-stat{display:flex;flex-direction:column;}
.inv-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.inv-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.inv-hero-stat-val--pos{color:#4ade80;}
.inv-hero-stat-val--neg{color:#f87171;}
.inv-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.inv-hero-btn{padding:10px 24px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.inv-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.inv-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.inv-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.inv-hero{padding:28px 20px 24px;}.inv-hero-title{font-size:26px;}.inv-hero-stats{gap:20px;}.inv-hero-stat-val{font-size:20px;}}
.inv-tabs{background:#000;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;padding:0 56px;position:sticky;top:0;z-index:40;overflow-x:auto;}
.inv-tab{padding:16px 22px;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.4);background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;transition:all 0.15s;white-space:nowrap;font-family:inherit;}
.inv-tab:hover{color:rgba(255,255,255,0.75);}
.inv-tab.active{color:#fff;border-bottom-color:#fff;}
@media(max-width:768px){.inv-tabs{padding:0 12px;}.inv-tab{padding:14px 12px;font-size:9px;}}
.inv-section{padding:48px 56px;}
.inv-section--alt{background:var(--inv-card2);}
.inv-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--inv-sub);margin-bottom:8px;}
.inv-section-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--inv-text);margin:0 0 6px;letter-spacing:-0.03em;}
.inv-section-sub{font-size:13px;color:var(--inv-sub);margin:0 0 28px;line-height:1.6;}
@media(max-width:768px){.inv-section,.inv-section--alt{padding:28px 18px;}}
.inv-summary-strip{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--inv-border);border-bottom:1px solid var(--inv-border);margin-bottom:40px;}
.inv-summary-cell{padding:22px 20px;border-right:1px solid var(--inv-border);display:flex;flex-direction:column;gap:4px;}
.inv-summary-cell:last-child{border-right:none;}
.inv-summary-cell-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--inv-sub);}
.inv-summary-cell-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:20px;font-weight:800;color:var(--inv-text);letter-spacing:-0.02em;}
.inv-summary-cell-val--pos{color:var(--inv-green);}
.inv-summary-cell-val--neg{color:var(--inv-red);}
@media(max-width:700px){.inv-summary-strip{grid-template-columns:1fr 1fr;}.inv-summary-cell{border-bottom:1px solid var(--inv-border);}}
.inv-holdings-grid{display:flex;flex-direction:column;gap:12px;margin-bottom:40px;}
.inv-holding-card{background:var(--inv-card);border:1.5px solid var(--inv-border);overflow:hidden;transition:border-color 0.15s;}
.inv-holding-card:hover{border-color:var(--inv-accent);}
.inv-holding-card--sold{opacity:0.65;}
.inv-holding-head{padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;flex-wrap:wrap;}
.inv-holding-left{display:flex;align-items:center;gap:14px;min-width:0;}
.inv-holding-symbol{font-family:monospace;font-size:15px;font-weight:800;letter-spacing:0.06em;color:var(--inv-text);min-width:60px;}
.inv-holding-name{font-size:13px;font-weight:600;color:var(--inv-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px;}
.inv-holding-type{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:3px 9px;border-radius:99px;}
.inv-holding-right{display:flex;align-items:center;gap:24px;flex-shrink:0;}
.inv-holding-val{text-align:right;}
.inv-holding-val-main{font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;font-weight:800;color:var(--inv-text);}
.inv-holding-val-sub{font-size:11px;color:var(--inv-sub);}
.inv-holding-pl{font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;font-weight:800;}
.inv-holding-pl--pos{color:var(--inv-green);}
.inv-holding-pl--neg{color:var(--inv-red);}
.inv-holding-expand{color:var(--inv-sub);font-size:12px;transition:transform 0.2s;flex-shrink:0;}
.inv-holding-expand--open{transform:rotate(180deg);}
.inv-holding-detail{border-top:1px solid var(--inv-border);padding:16px 20px 20px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;}
@media(max-width:700px){.inv-holding-detail{grid-template-columns:repeat(2,1fr);}}
.inv-holding-detail-cell-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--inv-label);margin-bottom:4px;}
.inv-holding-detail-cell-val{font-size:13px;font-weight:600;color:var(--inv-text);}
.inv-holding-sell-btn{padding:8px 20px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;border:1.5px solid rgba(248,113,113,0.4);color:var(--inv-red);background:transparent;cursor:pointer;transition:all 0.15s;font-family:inherit;}
.inv-holding-sell-btn:hover{background:var(--inv-red);color:#fff;border-color:var(--inv-red);}
.inv-field{display:flex;flex-direction:column;gap:6px;margin-bottom:20px;}
.inv-label{font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:var(--inv-label);}
.inv-required{color:var(--inv-red);}
.inv-optional{color:var(--inv-sub);font-weight:400;text-transform:none;letter-spacing:0;}
.inv-input,.inv-select{padding:12px 14px;border:1.5px solid var(--inv-border);border-radius:0;background:var(--inv-card);color:var(--inv-text);font-size:13px;font-family:inherit;outline:none;transition:border-color 0.15s;width:100%;box-sizing:border-box;}
.inv-input:focus,.inv-select:focus{border-color:var(--inv-accent);}
.inv-input::placeholder{color:var(--inv-sub);}
.inv-hint{font-size:11px;color:var(--inv-sub);margin-top:3px;line-height:1.5;}
.inv-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
@media(max-width:600px){.inv-row{grid-template-columns:1fr;}}
.inv-amount-wrap{display:flex;border:1.5px solid var(--inv-border);background:var(--inv-card);transition:border-color 0.15s;}
.inv-amount-wrap:focus-within{border-color:var(--inv-accent);}
.inv-amount-prefix{padding:12px 14px;background:var(--inv-card2);border-right:1.5px solid var(--inv-border);font-size:10px;font-weight:800;letter-spacing:0.08em;color:var(--inv-label);white-space:nowrap;display:flex;align-items:center;}
.inv-amount-wrap .inv-input{border:none;background:transparent;}
.inv-amount-wrap .inv-input:focus{border:none;}
.inv-submit-row{display:flex;gap:10px;align-items:center;margin-top:4px;}
.inv-submit{padding:13px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;background:var(--inv-text);color:var(--inv-bg);border:1.5px solid var(--inv-text);cursor:pointer;transition:opacity 0.15s;font-family:inherit;}
.inv-submit:hover:not(:disabled){opacity:0.8;}
.inv-submit:disabled{opacity:0.4;cursor:not-allowed;}
.inv-msg{padding:12px 16px;font-size:13px;font-weight:600;border:1.5px solid;margin-bottom:16px;}
.inv-msg--ok{border-color:rgba(22,163,74,0.3);background:rgba(22,163,74,0.06);color:var(--inv-green);}
.inv-msg--err{border-color:rgba(220,38,38,0.3);background:rgba(220,38,38,0.06);color:var(--inv-red);}
.inv-divider{border:none;border-top:1px solid var(--inv-border);margin:8px 0;}
.inv-trade-layout{display:grid;grid-template-columns:1fr 360px;gap:40px;align-items:start;}
@media(max-width:960px){.inv-trade-layout{grid-template-columns:1fr;}}
.inv-order-panel{background:var(--inv-card);border:1.5px solid var(--inv-border);padding:24px;}
.inv-order-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--inv-text);margin:0 0 18px;letter-spacing:-0.02em;}
.inv-order-row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--inv-border);font-size:13px;}
.inv-order-row:last-child{border-bottom:none;}
.inv-order-lbl{color:var(--inv-sub);}
.inv-order-val{font-weight:700;color:var(--inv-text);}
.inv-order-total{display:flex;justify-content:space-between;align-items:center;padding:14px 0 0;margin-top:4px;}
.inv-order-total-lbl{font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--inv-label);}
.inv-order-total-val{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:800;color:var(--inv-text);}
.inv-quote-box{padding:14px 16px;border:1.5px solid var(--inv-border);background:var(--inv-card2);margin-bottom:20px;}
.inv-quote-lbl{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--inv-label);margin-bottom:6px;}
.inv-quote-price{font-family:"Plus Jakarta Sans",sans-serif;font-size:24px;font-weight:800;color:var(--inv-text);}
.inv-quote-meta{font-size:11px;color:var(--inv-sub);margin-top:3px;}
.inv-type-badge{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:3px 9px;border-radius:99px;display:inline-block;}
.inv-status-active{color:var(--inv-green);background:rgba(22,163,74,0.1);}
.inv-status-sold{color:var(--inv-sub);background:rgba(107,114,128,0.1);}
.inv-alloc-layout{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start;margin-bottom:40px;}
@media(max-width:900px){.inv-alloc-layout{grid-template-columns:1fr;}}
.inv-chart-wrap{border:1.5px solid var(--inv-border);background:var(--inv-card);padding:20px;}
.inv-chart-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--inv-text);margin:0 0 4px;letter-spacing:-0.02em;}
.inv-chart-sub{font-size:12px;color:var(--inv-sub);margin:0 0 16px;}
.inv-alloc-list{margin-top:16px;}
.inv-alloc-item{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--inv-border);}
.inv-alloc-item:last-child{border-bottom:none;}
.inv-alloc-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;}
.inv-alloc-name{font-size:12px;color:var(--inv-text);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.inv-alloc-pct{font-size:12px;font-weight:700;color:var(--inv-label);}
.inv-empty{text-align:center;padding:52px 24px;background:var(--inv-card);border:1.5px solid var(--inv-border);}
.inv-empty-icon{display:flex;align-items:center;justify-content:center;width:52px;height:52px;margin:0 auto 16px;color:var(--inv-label);}
.inv-empty-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;margin-bottom:8px;color:var(--inv-text);}
.inv-empty-sub{font-size:13px;color:var(--inv-sub);margin-bottom:20px;line-height:1.6;max-width:360px;margin-left:auto;margin-right:auto;}
.inv-empty-btn{padding:12px 28px;background:var(--inv-text);color:var(--inv-bg);border:none;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;font-family:inherit;}
.inv-nudge{padding:12px 14px;background:rgba(29,78,216,0.06);border:1.5px solid rgba(29,78,216,0.15);font-size:12px;color:var(--inv-blue);line-height:1.55;margin-top:14px;}
.inv-nudge strong{font-weight:700;}
.inv-pulse-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--inv-border);border-bottom:1px solid var(--inv-border);}
.inv-pulse-card{padding:32px 28px;background:var(--inv-card);border-right:1px solid var(--inv-border);}
.inv-pulse-card:last-child{border-right:none;}
.inv-pulse-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--inv-sub);margin-bottom:8px;}
.inv-pulse-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;font-weight:700;color:var(--inv-text);margin-bottom:12px;}
.inv-pulse-body{font-size:13px;color:var(--inv-sub);line-height:1.6;}
@media(max-width:900px){.inv-pulse-grid{grid-template-columns:1fr;}.inv-pulse-card{border-right:none;border-bottom:1px solid var(--inv-border);}}
.inv-mkt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--inv-border);}
.inv-mkt-card{padding:35px 28px;background:var(--inv-card);border-right:1px solid var(--inv-border);border-bottom:1px solid var(--inv-border);display:flex;flex-direction:column;}
.inv-mkt-card:last-child{border-right:none;}
.inv-mkt-card--dark{background:#000!important;}
.inv-mkt-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--inv-sub);margin-bottom:10px;}
.inv-mkt-card--dark .inv-mkt-tag{color:rgba(255,255,255,0.35);}
.inv-mkt-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:16px;font-weight:700;color:var(--inv-text);margin-bottom:12px;line-height:1.35;}
.inv-mkt-card--dark .inv-mkt-title{color:#fff;}
.inv-mkt-body{font-size:13px;color:var(--inv-sub);line-height:1.6;flex:1;}
.inv-mkt-card--dark .inv-mkt-body{color:rgba(255,255,255,0.4);}
.inv-mkt-cta{margin-top:20px;}
.inv-mkt-btn{padding:10px 22px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:1.5px solid var(--inv-border);color:var(--inv-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.inv-mkt-card--dark .inv-mkt-btn{border-color:rgba(255,255,255,0.2);color:rgba(255,255,255,0.5);}
.inv-mkt-btn:hover{background:var(--inv-text);border-color:var(--inv-text);color:var(--inv-bg);}
.inv-mkt-card--dark .inv-mkt-btn:hover{background:#fff;border-color:#fff;color:#000;}
@media(max-width:900px){.inv-mkt-grid{grid-template-columns:1fr;}.inv-mkt-card{border-right:none;}}
.inv-upgrade{background:#000;color:#fff;padding:40px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.inv-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.inv-upgrade-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.02em;}
.inv-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.inv-upgrade-btn{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;font-family:inherit;}
.inv-upgrade-btn:hover{background:transparent;color:#fff;}
.inv-upgrade-btn.ghost{background:transparent;color:#fff;}
.inv-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.inv-upgrade{padding:28px 20px;}}
@keyframes invUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.inv-fadein{animation:invUp 0.3s ease forwards;}

/* ── WATCHLIST ── */
.inv-watchlist-grid{display:flex;flex-direction:column;gap:0;border:1.5px solid var(--inv-border);overflow:hidden;}
.inv-watchlist-row{display:grid;grid-template-columns:1fr auto auto auto auto;gap:20px;align-items:center;padding:14px 20px;border-bottom:1px solid var(--inv-border);transition:background 0.12s;}
.inv-watchlist-row:last-child{border-bottom:none;}
.inv-watchlist-row:hover{background:var(--inv-hover);}
.inv-watchlist-row--head{background:var(--inv-card2);font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--inv-label);padding:10px 20px;}
.inv-watch-sym{font-family:monospace;font-size:14px;font-weight:800;letter-spacing:0.04em;color:var(--inv-text);}
.inv-watch-name{font-size:11px;color:var(--inv-sub);margin-top:2px;}
.inv-watch-price{font-family:"Plus Jakarta Sans",sans-serif;font-size:15px;font-weight:800;color:var(--inv-text);text-align:right;}
.inv-watch-chg{font-size:12px;font-weight:700;text-align:right;min-width:60px;}
.inv-watch-chg--pos{color:var(--inv-green);}
.inv-watch-chg--neg{color:var(--inv-red);}
.inv-watch-vol{font-size:11px;color:var(--inv-sub);text-align:right;}
.inv-watch-add-row{display:flex;gap:10px;margin-bottom:20px;}
.inv-watch-input{padding:10px 14px;border:1.5px solid var(--inv-border);background:var(--inv-card);color:var(--inv-text);font-size:13px;font-family:monospace;outline:none;transition:border-color 0.15s;width:160px;}
.inv-watch-input:focus{border-color:var(--inv-accent);}
.inv-watch-btn{padding:10px 20px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:var(--inv-text);color:var(--inv-bg);border:none;cursor:pointer;font-family:inherit;}
.inv-watch-del{padding:4px 10px;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;border:1.5px solid rgba(248,113,113,0.3);color:var(--inv-red);background:transparent;cursor:pointer;transition:all 0.12s;font-family:inherit;}
.inv-watch-del:hover{background:var(--inv-red);color:#fff;}

/* ── PRICE ALERTS ── */
.inv-alert-list{display:flex;flex-direction:column;gap:0;border:1.5px solid var(--inv-border);overflow:hidden;margin-bottom:28px;}
.inv-alert-row{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid var(--inv-border);gap:16px;}
.inv-alert-row:last-child{border-bottom:none;}
.inv-alert-sym{font-family:monospace;font-size:13px;font-weight:800;color:var(--inv-text);}
.inv-alert-detail{font-size:12px;color:var(--inv-sub);flex:1;}
.inv-alert-badge{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:3px 8px;}
.inv-alert-badge--above{background:rgba(74,222,128,0.1);color:var(--inv-green);}
.inv-alert-badge--below{background:rgba(248,113,113,0.1);color:var(--inv-red);}
.inv-alert-form{display:grid;grid-template-columns:120px 1fr 120px auto;gap:10px;align-items:end;margin-bottom:20px;}
@media(max-width:700px){.inv-alert-form{grid-template-columns:1fr 1fr;}}

/* ── MARKET MOVERS ── */
.inv-movers-grid{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-bottom:40px;}
@media(max-width:800px){.inv-movers-grid{grid-template-columns:1fr;}}
.inv-mover-card{background:var(--inv-card);border:1.5px solid var(--inv-border);padding:20px;}
.inv-mover-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:13px;font-weight:800;color:var(--inv-text);margin:0 0 16px;letter-spacing:-0.01em;display:flex;align-items:center;gap:8px;}
.inv-mover-dot{width:8px;height:8px;border-radius:50%;}
.inv-mover-row{display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--inv-border);}
.inv-mover-row:last-child{border-bottom:none;}
.inv-mover-sym{font-family:monospace;font-size:13px;font-weight:700;color:var(--inv-text);}
.inv-mover-name{font-size:11px;color:var(--inv-sub);}
.inv-mover-chg{font-size:12px;font-weight:800;}
.inv-mover-chg--pos{color:var(--inv-green);}
.inv-mover-chg--neg{color:var(--inv-red);}
.inv-mover-spark{display:flex;align-items:flex-end;gap:2px;height:24px;}
.inv-mover-bar{width:4px;border-radius:2px 2px 0 0;}

/* ── SCREENER / RESEARCH ── */
.inv-screener-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border:1.5px solid var(--inv-border);overflow:hidden;margin-bottom:40px;}
@media(max-width:800px){.inv-screener-grid{grid-template-columns:1fr;}}
.inv-screener-card{padding:22px 20px;border-right:1px solid var(--inv-border);background:var(--inv-card);}
.inv-screener-card:last-child{border-right:none;}
.inv-screener-tag{font-size:9px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:var(--inv-sub);margin-bottom:8px;}
.inv-screener-title{font-family:"Plus Jakarta Sans",sans-serif;font-size:14px;font-weight:800;color:var(--inv-text);margin-bottom:8px;}
.inv-screener-body{font-size:12px;color:var(--inv-sub);line-height:1.6;}
.inv-screener-cta{margin-top:14px;}
.inv-screener-btn{padding:7px 16px;font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:1.5px solid var(--inv-border);color:var(--inv-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.inv-screener-btn:hover{background:var(--inv-accent);border-color:var(--inv-accent);color:#fff;}

/* ── PORTFOLIO SCORE ── */
.inv-score-wrap{display:grid;grid-template-columns:200px 1fr;gap:32px;align-items:center;background:var(--inv-card);border:1.5px solid var(--inv-border);padding:24px;margin-bottom:40px;}
@media(max-width:600px){.inv-score-wrap{grid-template-columns:1fr;}}
.inv-score-ring{position:relative;width:120px;height:120px;margin:0 auto;}
.inv-score-ring svg{width:120px;height:120px;transform:rotate(-90deg);}
.inv-score-num{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"Plus Jakarta Sans",sans-serif;}
.inv-score-val{font-size:28px;font-weight:800;color:var(--inv-text);}
.inv-score-lbl{font-size:9px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--inv-sub);}
.inv-score-bars{display:flex;flex-direction:column;gap:12px;}
.inv-score-bar-row{display:flex;align-items:center;gap:12px;}
.inv-score-bar-lbl{font-size:11px;color:var(--inv-label);min-width:100px;}
.inv-score-bar-track{flex:1;height:4px;background:var(--inv-border);overflow:hidden;}
.inv-score-bar-fill{height:4px;border-radius:2px;}
.inv-score-bar-val{font-size:11px;font-weight:700;color:var(--inv-text);min-width:30px;text-align:right;}

/* ── QUICK ACTIONS STRIP ── */
.inv-quick-strip{display:grid;grid-template-columns:repeat(5,1fr);border-top:1.5px solid var(--inv-border);border-bottom:1.5px solid var(--inv-border);background:var(--inv-card);margin-bottom:40px;}
@media(max-width:700px){.inv-quick-strip{grid-template-columns:repeat(2,1fr) repeat(3,1fr);}}
.inv-quick-cell{padding:18px 14px;border-right:1px solid var(--inv-border);display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;transition:background 0.12s;}
.inv-quick-cell:last-child{border-right:none;}
.inv-quick-cell:hover{background:var(--inv-hover);}
.inv-quick-icon{width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:var(--inv-card2);color:var(--inv-accent);}
.inv-quick-lbl{font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--inv-label);text-align:center;}
`;


/* ── helpers ── */
const fmtINR = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const pct = (current, invested) => {
  const c = Number(current || 0), i = Number(invested || 0);
  if (!i) return null;
  return ((c - i) / i) * 100;
};

/* ── SVG icons ── */
const ChartIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
  </svg>
);
const TrendUpIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
    <polyline points="17 6 23 6 23 12"/>
  </svg>
);

const EMPTY_BUY = { assetName: "", symbol: "", investmentType: "STOCKS", quantity: "", purchasePrice: "", notes: "" };
const EMPTY_ALERT = { symbol: "", direction: "ABOVE", targetPrice: "" };

/* ── Simulated Market Movers (static for UI; real data would come from a market data API) ── */
const MARKET_GAINERS = [
  { symbol: "RELIANCE", name: "Reliance Industries", chg: +3.42, price: 2847.5 },
  { symbol: "INFY",     name: "Infosys Ltd",          chg: +2.81, price: 1783.2 },
  { symbol: "TCS",      name: "Tata Consultancy",     chg: +2.14, price: 4112.8 },
  { symbol: "HDFCBANK", name: "HDFC Bank",             chg: +1.88, price: 1695.4 },
  { symbol: "WIPRO",    name: "Wipro Ltd",             chg: +1.55, price: 529.6 },
];
const MARKET_LOSERS = [
  { symbol: "TATASTEEL", name: "Tata Steel",          chg: -2.74, price: 142.8 },
  { symbol: "HINDALCO",  name: "Hindalco Industries", chg: -2.39, price: 607.4 },
  { symbol: "COALINDIA", name: "Coal India",           chg: -1.96, price: 469.2 },
  { symbol: "ONGC",      name: "Oil & Natural Gas",   chg: -1.67, price: 267.8 },
  { symbol: "JSWSTEEL",  name: "JSW Steel",            chg: -1.44, price: 826.3 },
];

/* Mini sparkline bars — simulated price path for visual effect */
function SparkBars({ positive }) {
  const bars = positive
    ? [35, 42, 38, 52, 47, 58, 62, 70, 65, 80]
    : [80, 72, 68, 60, 65, 52, 48, 42, 38, 30];
  const color = positive ? "#4ade80" : "#f87171";
  const max = Math.max(...bars);
  return (
    <div className="inv-mover-spark">
      {bars.map((v, i) => (
        <div key={i} className="inv-mover-bar"
          style={{ height: `${(v / max) * 100}%`, background: color, opacity: 0.7 + (i / bars.length) * 0.3 }} />
      ))}
    </div>
  );
}

/* Portfolio health score ring */
function ScoreRing({ score, color }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <svg viewBox="0 0 120 120">
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--inv-border)" strokeWidth="8" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
    </svg>
  );
}

/* Watchlist row item */
function WatchlistRow({ item, onRemove }) {
  const pos = item.chg >= 0;
  return (
    <div className="inv-watchlist-row">
      <div>
        <div className="inv-watch-sym">{item.symbol}</div>
        <div className="inv-watch-name">{item.name || "—"}</div>
      </div>
      <div className="inv-watch-price">{item.price ? `₹${Number(item.price).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}</div>
      <div className={`inv-watch-chg ${pos ? "inv-watch-chg--pos" : "inv-watch-chg--neg"}`}>
        {item.price ? `${pos ? "+" : ""}${Number(item.chg || 0).toFixed(2)}%` : "—"}
      </div>
      <SparkBars positive={pos} />
      <button className="inv-watch-del" onClick={onRemove}>×</button>
    </div>
  );
}


/* ════════════════════════════════════════════════
   HOLDING CARD (expandable, Accounts-style)
   ════════════════════════════════════════════════ */
function HoldingCard({ item, onSell, loading }) {
  const [open, setOpen] = useState(false);
  const tm = TYPE_META[item.investmentType] || { label: item.investmentType, color: "#94a3b8", bg: "rgba(148,163,184,0.12)" };
  const pl = Number(item.gainLoss || 0);
  const plPct = pct(item.currentValue, item.investedAmount);
  const isSold = String(item.status || "").toUpperCase() === "SOLD";
  return (
    <div className={`inv-holding-card${isSold ? " inv-holding-card--sold" : ""}`}>
      <div className="inv-holding-head" onClick={() => setOpen(o => !o)} role="button" tabIndex={0}
        onKeyDown={e => e.key === "Enter" && setOpen(o => !o)}>
        <div className="inv-holding-left">
          <span className="inv-holding-symbol">{item.symbol}</span>
          <div>
            <div className="inv-holding-name">{item.assetName}</div>
            <span className="inv-holding-type" style={{ background: tm.bg, color: tm.color }}>{tm.label}</span>
          </div>
        </div>
        <div className="inv-holding-right">
          <div className="inv-holding-val">
            <div className="inv-holding-val-main">{fmtINR(item.currentValue)}</div>
            <div className="inv-holding-val-sub">Invested: {fmtINR(item.investedAmount)}</div>
          </div>
          <div className={`inv-holding-pl${pl >= 0 ? " inv-holding-pl--pos" : " inv-holding-pl--neg"}`}>
            {pl >= 0 ? "+" : ""}{fmtINR(pl)}
            {plPct != null && <div style={{ fontSize: 10, opacity: 0.8 }}>{pl >= 0 ? "+" : ""}{plPct.toFixed(2)}%</div>}
          </div>
          <span className={isSold ? "inv-status-sold inv-type-badge" : "inv-status-active inv-type-badge"}>
            {isSold ? "Sold" : "Active"}
          </span>
          <svg className={`inv-holding-expand${open ? " inv-holding-expand--open" : ""}`}
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
      </div>
      {open && (
        <div className="inv-holding-detail inv-fadein">
          {[
            { lbl: "Investment ID", val: `#${item.investmentId}` },
            { lbl: "Quantity / Units", val: Number(item.quantity).toFixed(4) },
            { lbl: "Avg. Buy Price", val: fmtINR(item.purchasePrice) },
            { lbl: "Current Price", val: fmtINR(item.currentPrice) },
            { lbl: "Purchase Date", val: fmtDate(item.purchaseDate) },
            { lbl: "Sale Date", val: fmtDate(item.saleDate) },
            { lbl: "Type", val: tm.label },
            { lbl: "Notes", val: item.notes || "—" },
          ].map(({ lbl, val }) => (
            <div key={lbl}>
              <div className="inv-holding-detail-cell-lbl">{lbl}</div>
              <div className="inv-holding-detail-cell-val">{val}</div>
            </div>
          ))}
          {!isSold && (
            <div style={{ gridColumn: "1/-1", display: "flex", justifyContent: "flex-end" }}>
              <button className="inv-holding-sell-btn" onClick={() => onSell(item.investmentId)} disabled={loading}>
                {loading ? "Processing…" : "Sell Position"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════ */
export default function Investments({ customerId, onBack }) {
  const navigate = useNavigate();
  const logout = () => { clearSession(); navigate("/login"); };

  const [portfolio, setPortfolio]   = useState(null);
  const [activeTab, setActiveTab]   = useState("portfolio");
  const [quote, setQuote]           = useState(null);
  const [quoteLoading, setQL]       = useState(false);
  const [loading, setLoading]       = useState(false);
  const [msg, setMsg]               = useState({ text: "", type: "ok" });
  const [buyForm, setBuyForm]       = useState(EMPTY_BUY);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [watchlist, setWatchlist] = useState([
    { symbol: "NIFTY50", name: "Nifty 50 Index",  price: 22540.30, chg: 0.62 },
    { symbol: "SENSEX",  name: "BSE Sensex",       price: 74120.50, chg: 0.58 },
    { symbol: "AAPL",    name: "Apple Inc.",        price: 21450.80, chg: -0.34 },
    { symbol: "GOOGL",   name: "Alphabet Inc.",     price: 18920.60, chg: 1.12 },
  ]);
  const [watchInput, setWatchInput] = useState("");
  const [watchLoading, setWatchLoading] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: 1, symbol: "AAPL",   direction: "ABOVE", targetPrice: 22000, active: true },
    { id: 2, symbol: "RELIANCE", direction: "BELOW", targetPrice: 2700, active: true },
  ]);
  const [alertForm, setAlertForm] = useState(EMPTY_ALERT);
  const buyFormRef = useRef(null);

  const showMsg = (text, type = "ok") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "ok" }), 7000);
  };

  const loadPortfolio = async () => {
    if (!customerId) return;
    const data = await request(`/api/investments/${customerId}`);
    setPortfolio(data);
  };

  useEffect(() => { loadPortfolio().catch(e => showMsg(e.message, "err")); }, [customerId]);

  /* ── derived ── */
  const allHoldings   = useMemo(() => portfolio?.holdings || [], [portfolio]);
  const activeHoldings = useMemo(() => allHoldings.filter(h => String(h.status || "").toUpperCase() === "ACTIVE"), [allHoldings]);
  const soldHoldings   = useMemo(() => allHoldings.filter(h => String(h.status || "").toUpperCase() === "SOLD"), [allHoldings]);

  const visibleHoldings = useMemo(() => {
    const base = activeTab === "portfolio" ? activeHoldings
      : activeTab === "history" ? soldHoldings
      : activeHoldings;
    if (typeFilter === "ALL") return base;
    return base.filter(h => h.investmentType === typeFilter);
  }, [activeHoldings, soldHoldings, activeTab, typeFilter]);

  const totals = useMemo(() => {
    const inv = activeHoldings.reduce((s, h) => s + Number(h.investedAmount || 0), 0);
    const cur = activeHoldings.reduce((s, h) => s + Number(h.currentValue || 0), 0);
    return { invested: inv, current: cur, pnl: cur - inv };
  }, [activeHoldings]);

  const availableTypes = useMemo(() => {
    const base = activeTab === "history" ? soldHoldings : activeHoldings;
    return ["ALL", ...new Set(base.map(h => h.investmentType))];
  }, [activeHoldings, soldHoldings, activeTab]);

  const allocationData = useMemo(() => {
    const grouped = {};
    activeHoldings.forEach(h => {
      grouped[h.investmentType] = (grouped[h.investmentType] || 0) + Number(h.currentValue || 0);
    });
    return Object.entries(grouped).map(([name, value]) => ({ name: TYPE_META[name]?.label || name, value }));
  }, [activeHoldings]);

  const barChartData = useMemo(() =>
    activeHoldings.slice(0, 10).map(h => ({
      name: h.symbol,
      invested: Number(h.investedAmount || 0),
      current: Number(h.currentValue || 0),
    })), [activeHoldings]);

  /* ── handlers ── */
  const fetchQuote = async () => {
    if (!buyForm.symbol.trim()) { showMsg("Enter a ticker symbol first.", "err"); return; }
    try {
      setQL(true);
      const data = await request(`/api/investments/quote/${buyForm.symbol.trim().toUpperCase()}`);
      setQuote(data);
      setBuyForm(f => ({ ...f, purchasePrice: String(data.price) }));
      showMsg(`Live price loaded: ${data.symbol} @ ₹${Number(data.price).toLocaleString("en-IN")}`, "ok");
    } catch (e) { showMsg(e.message, "err"); }
    finally { setQL(false); }
  };

  const buyInvestment = async () => {
    if (!buyForm.assetName || !buyForm.symbol || !buyForm.quantity) {
      showMsg("Asset name, symbol, and quantity are required.", "err"); return;
    }
    try {
      setLoading(true);
      const res = await request(`/api/investments/buy/${customerId}`, "POST", {
        assetName: buyForm.assetName,
        symbol: buyForm.symbol.trim().toUpperCase(),
        investmentType: buyForm.investmentType,
        quantity: Number(buyForm.quantity),
        purchasePrice: buyForm.purchasePrice ? Number(buyForm.purchasePrice) : null,
        notes: buyForm.notes || null,
      });
      showMsg(`Bought ${res.assetName} (${res.symbol}) — ${Number(res.quantity).toFixed(4)} units @ ${fmtINR(res.purchasePrice)}`, "ok");
      setBuyForm(EMPTY_BUY);
      setQuote(null);
      await loadPortfolio();
      setActiveTab("portfolio");
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const sellInvestment = async (investmentId) => {
    try {
      setLoading(true);
      const res = await request(`/api/investments/sell/${investmentId}`, "POST");
      showMsg(`Sold ${res.assetName} (${res.symbol}) @ ${fmtINR(res.currentPrice)}. Status: SOLD`, "ok");
      await loadPortfolio();
    } catch (e) { showMsg(e.message, "err"); }
    finally { setLoading(false); }
  };

  const startBuy = () => {
    setActiveTab("trade");
    setTimeout(() => buyFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  const pnlPositive = totals.pnl >= 0;

  /* ── Watchlist handlers ── */
  const addToWatchlist = useCallback(async () => {
    const sym = watchInput.trim().toUpperCase();
    if (!sym) return;
    if (watchlist.some(w => w.symbol === sym)) { showMsg(`${sym} already in watchlist.`, "err"); return; }
    try {
      setWatchLoading(true);
      const data = await request(`/api/investments/quote/${sym}`);
      setWatchlist(w => [...w, { symbol: sym, name: sym, price: data.price, chg: 0 }]);
      setWatchInput("");
      showMsg(`${sym} added to watchlist @ ₹${Number(data.price).toLocaleString("en-IN")}`, "ok");
    } catch {
      // Add without price if quote fails
      setWatchlist(w => [...w, { symbol: sym, name: sym, price: null, chg: 0 }]);
      setWatchInput("");
      showMsg(`${sym} added to watchlist (price unavailable).`, "ok");
    } finally { setWatchLoading(false); }
  }, [watchInput, watchlist]);

  const removeFromWatchlist = useCallback((sym) => {
    setWatchlist(w => w.filter(x => x.symbol !== sym));
  }, []);

  const refreshWatchlistItem = useCallback(async (sym) => {
    try {
      const data = await request(`/api/investments/quote/${sym}`);
      setWatchlist(w => w.map(x => x.symbol === sym ? { ...x, price: data.price } : x));
    } catch { /* silently skip */ }
  }, []);

  /* ── Alert handlers ── */
  const addAlert = useCallback(() => {
    if (!alertForm.symbol || !alertForm.targetPrice) { showMsg("Symbol and target price required.", "err"); return; }
    setAlerts(a => [...a, {
      id: Date.now(),
      symbol: alertForm.symbol.toUpperCase(),
      direction: alertForm.direction,
      targetPrice: Number(alertForm.targetPrice),
      active: true,
    }]);
    setAlertForm(EMPTY_ALERT);
    showMsg("Price alert set.", "ok");
  }, [alertForm]);

  const removeAlert = useCallback((id) => {
    setAlerts(a => a.filter(x => x.id !== id));
  }, []);

  /* ── Portfolio health score (derived) ── */
  const portfolioScore = useMemo(() => {
    if (!activeHoldings.length) return { score: 0, color: "#94a3b8", label: "No data", metrics: [] };
    const types = new Set(activeHoldings.map(h => h.investmentType)).size;
    const diversification = Math.min(types / 5, 1) * 100;
    const profitablePct = activeHoldings.filter(h => Number(h.gainLoss) >= 0).length / activeHoldings.length * 100;
    const avgReturn = totals.invested ? ((totals.pnl / totals.invested) * 100) : 0;
    const returnScore = Math.min(Math.max((avgReturn + 20) / 40 * 100, 0), 100);
    const score = Math.round((diversification * 0.35) + (profitablePct * 0.45) + (returnScore * 0.20));
    const color = score >= 75 ? "#4ade80" : score >= 50 ? "#fbbf24" : "#f87171";
    const label = score >= 75 ? "Excellent" : score >= 50 ? "Good" : "Needs Attention";
    return {
      score, color, label,
      metrics: [
        { lbl: "Diversification", val: Math.round(diversification), color: "#60a5fa" },
        { lbl: "Profitable Ratio", val: Math.round(profitablePct), color: "#4ade80" },
        { lbl: "Return Score", val: Math.round(returnScore), color: "#fbbf24" },
      ],
    };
  }, [activeHoldings, totals]);


  return (
    <div className="inv-shell">
      <style>{INV_CSS}</style>
      <Navbar activeTab="investments" onLogout={logout} />

      {/* Hero */}
      <section className="inv-hero" style={{ "--page-accent": "#6366f1" }}>
        <p className="inv-hero-eye">Silverstone · Wealth Management Hub</p>
        <h1 className="inv-hero-title">Investments &amp; Portfolio</h1>
        <p className="inv-hero-sub">
          Monitor holdings, execute trades, and track performance across Stocks, ETFs, Mutual Funds, Bonds and Crypto.
        </p>
        <div className="inv-hero-stats">
          {[
            { val: fmtINR(totals.invested),  lbl: "Total Invested", cls: "" },
            { val: fmtINR(totals.current),   lbl: "Portfolio Value", cls: "" },
            {
              val: `${pnlPositive ? "+" : ""}${fmtINR(totals.pnl)}`,
              lbl: "Net P/L",
              cls: pnlPositive ? "inv-hero-stat-val--pos" : "inv-hero-stat-val--neg",
            },
            { val: activeHoldings.length, lbl: "Active Holdings", cls: "" },
          ].map(s => (
            <div key={s.lbl} className="inv-hero-stat">
              <div className={`inv-hero-stat-val ${s.cls}`}>{s.val}</div>
              <div className="inv-hero-stat-lbl">{s.lbl}</div>
            </div>
          ))}
        </div>
        <div className="inv-hero-actions">
          <button className={`inv-hero-btn${activeTab === "portfolio" ? " inv-hero-btn--solid" : ""}`} onClick={() => setActiveTab("portfolio")}>My Portfolio</button>
          <button className={`inv-hero-btn${activeTab === "trade" ? " inv-hero-btn--solid" : ""}`} onClick={() => setActiveTab("trade")}>Buy / Trade</button>
          <button className={`inv-hero-btn${activeTab === "analytics" ? " inv-hero-btn--solid" : ""}`} onClick={() => setActiveTab("analytics")}>Analytics</button>
          <button className={`inv-hero-btn${activeTab === "history" ? " inv-hero-btn--solid" : ""}`} onClick={() => setActiveTab("history")}>Trade History</button>
          <button className="inv-hero-btn" onClick={() => navigate("/sip")}>SIP Plans</button>
          <button className="inv-hero-btn" onClick={() => navigate("/dashboard")}>Dashboard</button>
        </div>
      </section>

      {/* Global message */}
      {msg.text && (
        <div style={{ padding: "16px 56px 0" }}>
          <div className={`inv-msg inv-msg--${msg.type} inv-fadein`}>{msg.text}</div>
        </div>
      )}

      {/* Sticky tabs */}
      <nav className="inv-tabs" role="tablist" aria-label="Investment sections">
        {[
          { id: "portfolio",  label: "My Portfolio" },
          { id: "trade",      label: "Buy / Trade" },
          { id: "watchlist",  label: "Watchlist" },
          { id: "analytics",  label: "Analytics" },
          { id: "history",    label: "Trade History" },
        ].map(t => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            className={`inv-tab${activeTab === t.id ? " active" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* ══ TAB: PORTFOLIO ══ */}
      {activeTab === "portfolio" && (
        <section className="inv-section inv-fadein">
          <p className="inv-section-eye">Current Holdings</p>
          <h2 className="inv-section-title">My Portfolio</h2>
          <p className="inv-section-sub">
            {activeHoldings.length > 0
              ? `${activeHoldings.length} active position${activeHoldings.length !== 1 ? "s" : ""} · Portfolio value: ${fmtINR(totals.current)}`
              : "No active holdings yet. Use the Trade tab to build your portfolio."}
          </p>

          {/* Summary strip */}
          <div className="inv-summary-strip">
            {[
              { lbl: "Total Invested",  val: fmtINR(totals.invested),  cls: "" },
              { lbl: "Portfolio Value", val: fmtINR(totals.current),   cls: "" },
              { lbl: "Net P/L",         val: `${pnlPositive ? "+" : ""}${fmtINR(totals.pnl)}`, cls: pnlPositive ? "inv-summary-cell-val--pos" : "inv-summary-cell-val--neg" },
              { lbl: "Return %",
                val: totals.invested ? `${pnlPositive ? "+" : ""}${((totals.pnl / totals.invested) * 100).toFixed(2)}%` : "—",
                cls: pnlPositive ? "inv-summary-cell-val--pos" : "inv-summary-cell-val--neg" },
            ].map(c => (
              <div key={c.lbl} className="inv-summary-cell">
                <div className="inv-summary-cell-lbl">{c.lbl}</div>
                <div className={`inv-summary-cell-val ${c.cls}`}>{c.val}</div>
              </div>
            ))}
          </div>

          {/* Portfolio Health Score */}
          {activeHoldings.length > 0 && (
            <div className="inv-score-wrap">
              <div className="inv-score-ring">
                <ScoreRing score={portfolioScore.score} color={portfolioScore.color} />
                <div className="inv-score-num">
                  <div className="inv-score-val" style={{ color: portfolioScore.color }}>{portfolioScore.score}</div>
                  <div className="inv-score-lbl">{portfolioScore.label}</div>
                </div>
              </div>
              <div className="inv-score-bars">
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--inv-text)", marginBottom: 8, fontFamily: '"Plus Jakarta Sans",sans-serif', letterSpacing: "-0.01em" }}>Portfolio Health Score</div>
                {portfolioScore.metrics.map(m => (
                  <div key={m.lbl} className="inv-score-bar-row">
                    <div className="inv-score-bar-lbl">{m.lbl}</div>
                    <div className="inv-score-bar-track">
                      <div className="inv-score-bar-fill" style={{ width: `${m.val}%`, background: m.color }} />
                    </div>
                    <div className="inv-score-bar-val">{m.val}</div>
                  </div>
                ))}
                <div style={{ fontSize: 11, color: "var(--inv-sub)", marginTop: 4, lineHeight: 1.5 }}>
                  Based on diversification across {new Set(activeHoldings.map(h => h.investmentType)).size} asset classes, {activeHoldings.filter(h => Number(h.gainLoss) >= 0).length} profitable of {activeHoldings.length} positions.
                </div>
              </div>
            </div>
          )}

          {/* Type filter pills */}
          {activeHoldings.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
              {availableTypes.map(t => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  style={{
                    padding: "6px 14px", fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase",
                    border: "1.5px solid", fontFamily: "inherit", cursor: "pointer", transition: "all 0.15s",
                    background: typeFilter === t ? "var(--inv-text)" : "transparent",
                    color: typeFilter === t ? "var(--inv-bg)" : "var(--inv-sub)",
                    borderColor: typeFilter === t ? "var(--inv-text)" : "var(--inv-border)",
                  }}
                >
                  {t === "ALL" ? "All Types" : (TYPE_META[t]?.label || t)}
                </button>
              ))}
            </div>
          )}

          {visibleHoldings.length === 0 ? (
            <div className="inv-empty">
              <div className="inv-empty-icon"><ChartIcon /></div>
              <div className="inv-empty-title">No holdings yet</div>
              <p className="inv-empty-sub">Start building your portfolio. Buy Stocks, ETFs, Mutual Funds, Bonds or Crypto through the Trade tab.</p>
              <button className="inv-empty-btn" onClick={startBuy}>Start Trading</button>
            </div>
          ) : (
            <div className="inv-holdings-grid">
              {visibleHoldings.map(h => (
                <HoldingCard key={h.investmentId} item={h} onSell={sellInvestment} loading={loading} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ══ TAB: TRADE ══ */}
      {activeTab === "trade" && (
        <>
          {/* Live Quote */}
          <section className="inv-section inv-fadein">
            <p className="inv-section-eye">Market Data</p>
            <h2 className="inv-section-title">Live Quote Lookup</h2>
            <p className="inv-section-sub">
              Fetch a real-time price from Alpha Vantage for any listed symbol. The price auto-fills into the buy form.
            </p>
            <div style={{ maxWidth: 560 }}>
              <div className="inv-field">
                <label className="inv-label">Ticker Symbol</label>
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    className="inv-input"
                    style={{ fontFamily: "monospace", flex: 1 }}
                    value={buyForm.symbol}
                    onChange={e => setBuyForm(f => ({ ...f, symbol: e.target.value.toUpperCase() }))}
                    placeholder="e.g. AAPL, IBM, MSFT"
                  />
                  <button className="inv-submit" style={{ flexShrink: 0 }} onClick={fetchQuote} disabled={quoteLoading}>
                    {quoteLoading ? "Fetching…" : "Get Quote"}
                  </button>
                </div>
                <div className="inv-hint">Stocks and ETF prices are fetched live. Other types use the price you enter.</div>
              </div>
              {quote && (
                <div className="inv-quote-box inv-fadein">
                  <div className="inv-quote-lbl">Live Price — {quote.symbol}</div>
                  <div className="inv-quote-price">{fmtINR(quote.price)}</div>
                  <div className="inv-quote-meta">Source: {quote.source} · {new Date(quote.timestamp).toLocaleTimeString("en-IN")}</div>
                </div>
              )}
            </div>
          </section>

          {/* Buy form */}
          <section className="inv-section inv-section--alt inv-fadein" ref={buyFormRef}>
            <p className="inv-section-eye">Trade Execution</p>
            <h2 className="inv-section-title">Buy Investment</h2>
            <p className="inv-section-sub">
              Place a buy order. Stocks and ETFs use live market prices; Mutual Funds, Bonds and Crypto require a manual price.
            </p>

            <div className="inv-trade-layout">
              <div>
                <div className="inv-row">
                  <div className="inv-field" style={{ margin: 0 }}>
                    <label className="inv-label">Asset Name <span className="inv-required">*</span></label>
                    <input className="inv-input" placeholder="e.g. Apple Inc., Bitcoin"
                      value={buyForm.assetName} onChange={e => setBuyForm(f => ({ ...f, assetName: e.target.value }))} />
                  </div>
                  <div className="inv-field" style={{ margin: 0 }}>
                    <label className="inv-label">Ticker Symbol <span className="inv-required">*</span></label>
                    <input className="inv-input" style={{ fontFamily: "monospace" }} placeholder="e.g. AAPL, BTC"
                      value={buyForm.symbol} onChange={e => setBuyForm(f => ({ ...f, symbol: e.target.value.toUpperCase() }))} />
                  </div>
                </div>

                <div className="inv-field">
                  <label className="inv-label">Investment Type <span className="inv-required">*</span></label>
                  <select className="inv-select" value={buyForm.investmentType}
                    onChange={e => setBuyForm(f => ({ ...f, investmentType: e.target.value }))}>
                    <option value="STOCKS">Stocks — Equity in publicly listed companies</option>
                    <option value="MUTUAL_FUNDS">Mutual Funds — Pooled professionally managed funds</option>
                    <option value="BONDS">Bonds — Fixed income debt instruments</option>
                    <option value="ETF">ETF — Exchange-Traded Fund (index or sector)</option>
                    <option value="CRYPTOCURRENCY">Cryptocurrency — Digital assets and tokens</option>
                  </select>
                </div>

                <div className="inv-row">
                  <div className="inv-field" style={{ margin: 0 }}>
                    <label className="inv-label">Quantity / Units <span className="inv-required">*</span></label>
                    <input className="inv-input" type="number" min="0.0001" step="0.01" placeholder="e.g. 10"
                      value={buyForm.quantity} onChange={e => setBuyForm(f => ({ ...f, quantity: e.target.value }))} />
                  </div>
                  <div className="inv-field" style={{ margin: 0 }}>
                    <label className="inv-label">Purchase Price per Unit <span className="inv-optional">(auto for STOCKS/ETF)</span></label>
                    <div className="inv-amount-wrap">
                      <span className="inv-amount-prefix">₹</span>
                      <input className="inv-input" type="number" min="0" step="0.01" placeholder="Auto-fills from quote"
                        value={buyForm.purchasePrice} onChange={e => setBuyForm(f => ({ ...f, purchasePrice: e.target.value }))} />
                    </div>
                    <div className="inv-hint">Leave blank for Stocks/ETF — live price will be used.</div>
                  </div>
                </div>

                <div className="inv-field">
                  <label className="inv-label">Notes <span className="inv-optional">(optional)</span></label>
                  <input className="inv-input" placeholder="e.g. Long-term hold, Q4 entry"
                    value={buyForm.notes} onChange={e => setBuyForm(f => ({ ...f, notes: e.target.value }))} />
                </div>

                <div className="inv-submit-row">
                  <button className="inv-submit"
                    disabled={loading || !buyForm.assetName || !buyForm.symbol || !buyForm.quantity}
                    onClick={buyInvestment}>
                    {loading ? "Executing…" : "Buy Investment"}
                  </button>
                </div>
              </div>

              {/* Order preview panel */}
              <div>
                <div className="inv-order-panel">
                  <div className="inv-order-title">Order Preview</div>
                  <div className="inv-order-row">
                    <span className="inv-order-lbl">Asset</span>
                    <span className="inv-order-val">{buyForm.assetName || "—"}</span>
                  </div>
                  <div className="inv-order-row">
                    <span className="inv-order-lbl">Symbol</span>
                    <span className="inv-order-val" style={{ fontFamily: "monospace" }}>{buyForm.symbol || "—"}</span>
                  </div>
                  <div className="inv-order-row">
                    <span className="inv-order-lbl">Type</span>
                    <span className="inv-order-val">{TYPE_META[buyForm.investmentType]?.label || buyForm.investmentType}</span>
                  </div>
                  <div className="inv-order-row">
                    <span className="inv-order-lbl">Quantity</span>
                    <span className="inv-order-val">{buyForm.quantity || "—"}</span>
                  </div>
                  <div className="inv-order-row">
                    <span className="inv-order-lbl">Price / Unit</span>
                    <span className="inv-order-val">{buyForm.purchasePrice ? fmtINR(buyForm.purchasePrice) : "Live market"}</span>
                  </div>
                  <hr className="inv-divider" />
                  <div className="inv-order-total">
                    <span className="inv-order-total-lbl">Est. Total</span>
                    <span className="inv-order-total-val">
                      {buyForm.quantity && buyForm.purchasePrice
                        ? fmtINR(Number(buyForm.quantity) * Number(buyForm.purchasePrice))
                        : "—"}
                    </span>
                  </div>
                  {(buyForm.investmentType === "STOCKS" || buyForm.investmentType === "ETF") && (
                    <div className="inv-nudge">
                      <strong>Live pricing.</strong> For {buyForm.investmentType === "ETF" ? "ETFs" : "Stocks"}, the actual purchase price will be fetched live at the moment of execution.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      )

      {/* ══ TAB: WATCHLIST ══ */}
      {activeTab === "watchlist" && (
        <section className="inv-section inv-fadein">
          <p className="inv-section-eye">Market Watch</p>
          <h2 className="inv-section-title">Watchlist &amp; Alerts</h2>
          <p className="inv-section-sub">
            Track symbols in real time and set price alerts for your key positions.
          </p>

          {/* Quick actions strip */}
          <div className="inv-quick-strip">
            {[
              { icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                ), lbl: "Lookup Quote", fn: () => setActiveTab("trade") },
              { icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                ), lbl: "Buy Position", fn: () => setActiveTab("trade") },
              { icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                ), lbl: "Market Data", fn: () => {} },
              { icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                ), lbl: "Set Alert", fn: () => {} },
              { icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                ), lbl: "Analytics", fn: () => setActiveTab("analytics") },
            ].map((a, i) => (
              <div key={i} className="inv-quick-cell" onClick={a.fn} role="button" tabIndex={0} onKeyDown={e => e.key === "Enter" && a.fn()}>
                <div className="inv-quick-icon">{a.icon}</div>
                <div className="inv-quick-lbl">{a.lbl}</div>
              </div>
            ))}
          </div>

          {/* Market Movers */}
          <p className="inv-section-eye" style={{ marginBottom: 12 }}>Live Market</p>
          <div className="inv-movers-grid">
            <div className="inv-mover-card">
              <div className="inv-mover-title">
                <div className="inv-mover-dot" style={{ background: "#4ade80" }} />
                Top Gainers · Today
              </div>
              {MARKET_GAINERS.map(m => (
                <div key={m.symbol} className="inv-mover-row">
                  <div>
                    <div className="inv-mover-sym">{m.symbol}</div>
                    <div className="inv-mover-name">{m.name}</div>
                  </div>
                  <SparkBars positive />
                  <div>
                    <div className="inv-mover-chg inv-mover-chg--pos">+{m.chg.toFixed(2)}%</div>
                    <div style={{ fontSize: 11, color: "var(--inv-sub)", textAlign: "right" }}>₹{m.price.toLocaleString("en-IN")}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="inv-mover-card">
              <div className="inv-mover-title">
                <div className="inv-mover-dot" style={{ background: "#f87171" }} />
                Top Losers · Today
              </div>
              {MARKET_LOSERS.map(m => (
                <div key={m.symbol} className="inv-mover-row">
                  <div>
                    <div className="inv-mover-sym">{m.symbol}</div>
                    <div className="inv-mover-name">{m.name}</div>
                  </div>
                  <SparkBars positive={false} />
                  <div>
                    <div className="inv-mover-chg inv-mover-chg--neg">{m.chg.toFixed(2)}%</div>
                    <div style={{ fontSize: 11, color: "var(--inv-sub)", textAlign: "right" }}>₹{m.price.toLocaleString("en-IN")}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Watchlist */}
          <p className="inv-section-eye" style={{ marginBottom: 12 }}>My Watchlist</p>
          <div className="inv-watch-add-row">
            <input
              className="inv-watch-input"
              placeholder="e.g. AAPL, RELIANCE"
              value={watchInput}
              onChange={e => setWatchInput(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === "Enter" && addToWatchlist()}
            />
            <button className="inv-watch-btn" onClick={addToWatchlist} disabled={watchLoading}>
              {watchLoading ? "Fetching…" : "Add Symbol"}
            </button>
            <button className="inv-watch-btn" style={{ background: "transparent", color: "var(--inv-sub)", border: "1.5px solid var(--inv-border)" }}
              onClick={() => {
                const symbols = watchlist.map(w => w.symbol);
                symbols.forEach(s => refreshWatchlistItem(s));
                showMsg("Refreshing watchlist prices…", "ok");
              }}>
              Refresh All
            </button>
          </div>

          {watchlist.length === 0 ? (
            <div className="inv-empty">
              <div className="inv-empty-title">Your watchlist is empty</div>
              <p className="inv-empty-sub">Add symbols above to track prices and set alerts.</p>
            </div>
          ) : (
            <div className="inv-watchlist-grid" style={{ marginBottom: 40 }}>
              <div className="inv-watchlist-row inv-watchlist-row--head">
                <div>Symbol</div><div style={{ textAlign: "right" }}>Price</div><div style={{ textAlign: "right" }}>Change</div><div>Trend</div><div />
              </div>
              {watchlist.map(item => (
                <WatchlistRow key={item.symbol} item={item} onRemove={() => removeFromWatchlist(item.symbol)} />
              ))}
            </div>
          )}

          {/* Price Alerts */}
          <p className="inv-section-eye" style={{ marginBottom: 12 }}>Price Alerts</p>
          <div className="inv-alert-form">
            <div className="inv-field" style={{ margin: 0 }}>
              <label className="inv-label">Symbol</label>
              <input className="inv-input" placeholder="e.g. AAPL" style={{ fontFamily: "monospace" }}
                value={alertForm.symbol} onChange={e => setAlertForm(f => ({ ...f, symbol: e.target.value.toUpperCase() }))} />
            </div>
            <div className="inv-field" style={{ margin: 0 }}>
              <label className="inv-label">Condition</label>
              <select className="inv-select" value={alertForm.direction}
                onChange={e => setAlertForm(f => ({ ...f, direction: e.target.value }))}>
                <option value="ABOVE">Price Goes Above</option>
                <option value="BELOW">Price Goes Below</option>
              </select>
            </div>
            <div className="inv-field" style={{ margin: 0 }}>
              <label className="inv-label">Target Price (₹)</label>
              <input className="inv-input" type="number" placeholder="e.g. 2500"
                value={alertForm.targetPrice} onChange={e => setAlertForm(f => ({ ...f, targetPrice: e.target.value }))} />
            </div>
            <button className="inv-submit" onClick={addAlert} style={{ marginTop: 22 }}>Set Alert</button>
          </div>

          {alerts.length > 0 && (
            <div className="inv-alert-list">
              {alerts.map(a => (
                <div key={a.id} className="inv-alert-row">
                  <span className="inv-alert-sym">{a.symbol}</span>
                  <span className="inv-alert-detail">
                    Alert when price {a.direction.toLowerCase()} ₹{Number(a.targetPrice).toLocaleString("en-IN")}
                  </span>
                  <span className={`inv-alert-badge inv-alert-badge--${a.direction.toLowerCase()}`}>{a.direction}</span>
                  <button className="inv-watch-del" onClick={() => removeAlert(a.id)}>×</button>
                </div>
              ))}
            </div>
          )}

          {/* Research & Screener */}
          <p className="inv-section-eye" style={{ marginBottom: 12 }}>Research Tools</p>
          <div className="inv-screener-grid">
            {[
              { tag: "Stock Screener", title: "Filter by Fundamentals", body: "Screen stocks by P/E, market cap, dividend yield, revenue growth and sector to shortlist quality picks." },
              { tag: "Mutual Fund Finder", title: "Compare Fund Performance", body: "Browse 500+ direct mutual funds ranked by 1Y, 3Y, 5Y CAGR with expense ratio comparison." },
              { tag: "Sector Analysis", title: "Identify Trending Sectors", body: "Track sector-level inflows, FII vs DII activity, and relative strength vs Nifty 50." },
            ].map(c => (
              <div key={c.tag} className="inv-screener-card">
                <div className="inv-screener-tag">{c.tag}</div>
                <div className="inv-screener-title">{c.title}</div>
                <p className="inv-screener-body">{c.body}</p>
                <div className="inv-screener-cta">
                  <button className="inv-screener-btn">Coming Soon</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ══ TAB: ANALYTICS ══ */}
      {activeTab === "analytics" && (
        <section className="inv-section inv-fadein">
          <p className="inv-section-eye">Performance Analytics</p>
          <h2 className="inv-section-title">Portfolio Analytics</h2>
          <p className="inv-section-sub">
            {activeHoldings.length > 0
              ? `Visualising ${activeHoldings.length} active holding${activeHoldings.length !== 1 ? "s" : ""} across ${allocationData.length} asset class${allocationData.length !== 1 ? "es" : ""}.`
              : "Buy at least one holding to unlock portfolio analytics."}
          </p>

          {activeHoldings.length === 0 ? (
            <div className="inv-empty">
              <div className="inv-empty-icon"><TrendUpIcon /></div>
              <div className="inv-empty-title">No data to visualise</div>
              <p className="inv-empty-sub">Purchase holdings via the Trade tab to unlock charts and allocation breakdowns.</p>
              <button className="inv-empty-btn" onClick={startBuy}>Start Trading</button>
            </div>
          ) : (
            <div className="inv-alloc-layout">
              {/* Bar chart */}
              <div className="inv-chart-wrap">
                <div className="inv-chart-title">Invested vs Current Value</div>
                <p className="inv-chart-sub">Top 10 active holdings by invested amount</p>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={barChartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--inv-border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--inv-sub)" }} />
                    <YAxis tick={{ fontSize: 10, fill: "var(--inv-sub)" }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                    <Tooltip formatter={(v) => fmtINR(v)} contentStyle={{ background: "var(--inv-card)", border: "1px solid var(--inv-border)", borderRadius: 0, fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="invested" name="Invested" fill="#475569" radius={[2,2,0,0]} />
                    <Bar dataKey="current" name="Current" fill="#60a5fa" radius={[2,2,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Donut + allocation list */}
              <div className="inv-chart-wrap">
                <div className="inv-chart-title">Asset Allocation</div>
                <p className="inv-chart-sub">Current portfolio by asset class</p>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={allocationData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                      {allocationData.map((_, i) => (
                        <Cell key={i} fill={ALLOC_COLORS[i % ALLOC_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => fmtINR(v)} contentStyle={{ background: "var(--inv-card)", border: "1px solid var(--inv-border)", borderRadius: 0, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="inv-alloc-list">
                  {allocationData.map((item, i) => {
                    const total = allocationData.reduce((s, d) => s + d.value, 0);
                    return (
                      <div key={item.name} className="inv-alloc-item">
                        <div className="inv-alloc-dot" style={{ background: ALLOC_COLORS[i % ALLOC_COLORS.length] }} />
                        <span className="inv-alloc-name">{item.name}</span>
                        <span className="inv-alloc-pct">{total ? ((item.value / total) * 100).toFixed(1) : 0}%</span>
                        <span style={{ fontSize: 12, color: "var(--inv-sub)", marginLeft: 8 }}>{fmtINR(item.value)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Summary strip */}
          {activeHoldings.length > 0 && (
            <div className="inv-summary-strip" style={{ marginBottom: 0 }}>
              {[
                { lbl: "Active Holdings",    val: activeHoldings.length },
                { lbl: "Total Invested",     val: fmtINR(totals.invested) },
                { lbl: "Portfolio Value",    val: fmtINR(totals.current) },
                { lbl: "Net P/L",            val: `${pnlPositive ? "+" : ""}${fmtINR(totals.pnl)}`,
                  cls: pnlPositive ? "inv-summary-cell-val--pos" : "inv-summary-cell-val--neg" },
              ].map(c => (
                <div key={c.lbl} className="inv-summary-cell">
                  <div className="inv-summary-cell-lbl">{c.lbl}</div>
                  <div className={`inv-summary-cell-val ${c.cls || ""}`}>{c.val}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ══ TAB: TRADE HISTORY ══ */}
      {activeTab === "history" && (
        <section className="inv-section inv-fadein">
          <p className="inv-section-eye">Exited Positions</p>
          <h2 className="inv-section-title">Trade History</h2>
          <p className="inv-section-sub">
            {soldHoldings.length > 0
              ? `${soldHoldings.length} closed position${soldHoldings.length !== 1 ? "s" : ""} in your trade history.`
              : "No trades have been exited yet."}
          </p>

          {soldHoldings.length === 0 ? (
            <div className="inv-empty">
              <div className="inv-empty-icon"><ChartIcon /></div>
              <div className="inv-empty-title">No trade history</div>
              <p className="inv-empty-sub">Sell an active holding to see your trade history here.</p>
              <button className="inv-empty-btn" onClick={() => setActiveTab("portfolio")}>View Portfolio</button>
            </div>
          ) : (
            <>
              {availableTypes.length > 1 && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                  {availableTypes.map(t => (
                    <button key={t} onClick={() => setTypeFilter(t)} style={{
                      padding: "6px 14px", fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase",
                      border: "1.5px solid", fontFamily: "inherit", cursor: "pointer", transition: "all 0.15s",
                      background: typeFilter === t ? "var(--inv-text)" : "transparent",
                      color: typeFilter === t ? "var(--inv-bg)" : "var(--inv-sub)",
                      borderColor: typeFilter === t ? "var(--inv-text)" : "var(--inv-border)",
                    }}>
                      {t === "ALL" ? "All Types" : (TYPE_META[t]?.label || t)}
                    </button>
                  ))}
                </div>
              )}
              <div className="inv-holdings-grid">
                {visibleHoldings.map(h => (
                  <HoldingCard key={h.investmentId} item={h} onSell={sellInvestment} loading={loading} />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* Editorial tips */}
      <div className="inv-pulse-grid">
        {[
          { tag: "Diversification", title: "Balance your allocation", body: "Spread across Stocks, Bonds, ETFs and Mutual Funds to manage risk and smooth out volatility. Use the Analytics tab to visualise your current mix." },
          { tag: "Market Timing", title: "Use live quote refresh", body: "For Stocks and ETFs, prices are fetched live at execution. Use the quote lookup to check the market before placing a buy order." },
          { tag: "Long-Term Growth", title: "Pair with SIP", body: "Systematic Investment Plans automate monthly purchases, reducing the impact of timing. Navigate to the SIP hub to set one up." },
        ].map(c => (
          <div key={c.tag} className="inv-pulse-card">
            <div className="inv-pulse-tag">{c.tag}</div>
            <div className="inv-pulse-title">{c.title}</div>
            <p className="inv-pulse-body">{c.body}</p>
          </div>
        ))}
      </div>

      {/* Opportunities */}
      <div className="inv-mkt-grid">
        {[
          { tag: "Robo-Advisory", title: "Automated portfolio management", body: "Let our algorithms rebalance your holdings daily for optimal risk-adjusted returns based on your goals." },
          { tag: "IPO Access", title: "Invest in tomorrow's leaders early", body: "Get priority access to upcoming IPOs with your Premier account tier. No minimum holding required.", dark: true },
          { tag: "Tax Harvesting", title: "Maximise after-tax returns", body: "Strategically offset capital gains with loss harvesting across your portfolio. Available with Premier." },
        ].map(card => (
          <div key={card.tag} className={`inv-mkt-card${card.dark ? " inv-mkt-card--dark" : ""}`}>
            <div className="inv-mkt-tag">{card.tag}</div>
            <div className="inv-mkt-title">{card.title}</div>
            <p className="inv-mkt-body">{card.body}</p>
            <div className="inv-mkt-cta">
              <button className="inv-mkt-btn">Learn More →</button>
            </div>
          </div>
        ))}
      </div>

      {/* Upgrade banner */}
      <div className="inv-upgrade">
        <div>
          <div className="inv-upgrade-label">Wealth Management</div>
          <div className="inv-upgrade-title">Unlock dedicated advisory with Rs.25L+ assets under management</div>
        </div>
        <div className="inv-upgrade-btns">
          <button className="inv-upgrade-btn" onClick={() => navigate("/premier")}>Explore Premier</button>
          <button className="inv-upgrade-btn ghost" onClick={() => navigate("/sip")}>SIP Plans</button>
          <button className="inv-upgrade-btn ghost" onClick={() => navigate("/insurance")}>Insurance</button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
