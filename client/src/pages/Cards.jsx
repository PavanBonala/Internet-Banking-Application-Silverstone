import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BrandedCard from "../components/BrandedCard";
import { clearSession, getSession } from "../utils/auth";
import { normalizeNetworkBrand, sortCardsByNetworkPriority } from "../services/cardVisuals";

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

const CATEGORIES = [
  "ALL","LIFESTYLE","FUEL","SHOPPING","REWARDS","ONLINE",
  "TRAVEL","PREMIUM","STUDENT","BUSINESS","CASHBACK","SECURED","FAMILY",
];

const AMEX_SLOT_CONFIG = [
  {
    slotKey: "platinum", slotLabel: "Platinum", title: "Silverstone Amex Platinum",
    category: "TRAVEL", annualFee: 4500,
    shortDescription: "Brushed silver-titanium prestige. Elite travel privileges, exclusive lounge access, and premium concierge services worldwide.",
    tagline: "Best for Travelers",
  },
  {
    slotKey: "gold", slotLabel: "Gold", title: "Silverstone Amex Gold",
    category: "REWARDS", annualFee: 2800,
    shortDescription: "Warm 24-karat gold. Enhanced rewards on dining and travel, with integrated benefits and merchant partnerships.",
    tagline: "Best for Rewards",
  },
  {
    slotKey: "centurion", slotLabel: "Centurion", title: "Silverstone Amex Centurion",
    category: "PREMIUM", annualFee: 8500,
    shortDescription: "Matte obsidian black. The invitation-only card: unlimited premium services, personal concierge, and signature lifestyle benefits.",
    tagline: "Most Exclusive",
  },
];

function buildAmexTrio(products = []) {
  const amexCards = sortCardsByNetworkPriority(
    products.filter((p) => normalizeNetworkBrand(p.networkBrand) === "AMEX")
  );
  const fallbackBase = amexCards[0] || {
    productId: "amex-base", slug: "silverstone-amex",
    productName: "Silverstone American Express",
    shortDescription: "Signature service, secure spend controls, and premium support.",
    cardFamily: "CREDIT", networkBrand: "AMEX", category: "PREMIUM", annualFee: 2500,
  };
  return AMEX_SLOT_CONFIG.map((slot, index) => {
    const source = amexCards[index] || amexCards[0] || fallbackBase;
    return {
      ...fallbackBase, ...source,
      productId: source.productId ?? `amex-slot-${slot.slotKey}`,
      slug: source.slug || `silverstone-amex-${slot.slotKey}`,
      // Always use slot-specific name/description so resolveAmexMetal returns correct metal
      productName: slot.title,
      shortDescription: slot.shortDescription,
      category: slot.category,
      annualFee: Number(slot.annualFee),
      networkBrand: "AMEX",
      amexSlotLabel: slot.slotLabel,
      amexSlotKey: slot.slotKey,
      amexTagline: slot.tagline,
    };
  });
}

const CSS = `
[data-pub-theme="dark"] .cc-shell{--cc-bg:#07090f;--cc-card:#111827;--cc-card2:#0d1220;--cc-border:rgba(255,255,255,0.07);--cc-text:#e2e8f0;--cc-sub:#64748b;--cc-label:#94a3b8;--cc-accent:#60a5fa;--cc-green:#4ade80;--cc-red:#f87171;--cc-blue:#60a5fa;--cc-hover:rgba(255,255,255,0.03);--cc-stripe:rgba(255,255,255,0.015);}
[data-pub-theme="light"] .cc-shell,.cc-shell{--cc-bg:#f4f6fa;--cc-card:#fff;--cc-card2:#fafbfc;--cc-border:#e4e8ef;--cc-text:#111827;--cc-sub:#6b7280;--cc-label:#4b5563;--cc-accent:#1d4ed8;--cc-green:#16a34a;--cc-red:#dc2626;--cc-blue:#2563eb;--cc-hover:#f8f9fb;--cc-stripe:#f9fafb;}
.cc-shell{background:var(--cc-bg);min-height:100vh;display:flex;flex-direction:column;font-family:"Inter","Helvetica Neue",Arial,sans-serif;color:var(--cc-text);font-size:14px;}
.cc-hero{background:#000;padding:44px 56px 40px;position:relative;overflow:hidden;}
.cc-hero::before{content:'';position:absolute;inset:0;background:url('https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=50') center/cover;opacity:0.06;}
.cc-hero>*{position:relative;z-index:1;}
.cc-hero-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:10px;}
.cc-hero-title{font-size:36px;font-weight:900;color:#fff;margin:0 0 6px;letter-spacing:-0.02em;}
.cc-hero-sub{font-size:13px;color:rgba(255,255,255,0.4);margin:0 0 32px;max-width:480px;line-height:1.65;}
.cc-hero-stats{display:flex;gap:40px;flex-wrap:wrap;margin-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:28px;}
.cc-hero-stat-val{font-size:28px;font-weight:300;color:#fff;margin-bottom:2px;letter-spacing:-0.01em;}
.cc-hero-stat-lbl{font-size:11px;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.1em;}
.cc-hero-actions{display:flex;gap:12px;flex-wrap:wrap;}
.cc-hero-btn{padding:10px 24px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;border:1.5px solid rgba(255,255,255,0.2);background:transparent;color:#fff;font-family:inherit;}
.cc-hero-btn:hover{background:#fff;color:#000;border-color:#fff;}
.cc-hero-btn--solid{background:#fff;color:#000;border-color:#fff;}
.cc-hero-btn--solid:hover{background:rgba(255,255,255,0.88);}
@media(max-width:768px){.cc-hero{padding:28px 20px 24px;}.cc-hero-title{font-size:26px;}.cc-hero-stats{gap:22px;}.cc-hero-stat-val{font-size:20px;}}
.cc-section{padding:48px 56px;}
.cc-section--alt{background:var(--cc-card2);}
.cc-section-eye{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--cc-sub);margin-bottom:8px;}
.cc-section-title{font-size:22px;font-weight:800;color:var(--cc-text);margin:0 0 6px;}
.cc-section-sub{font-size:13px;color:var(--cc-sub);margin:0 0 28px;line-height:1.6;}
@media(max-width:768px){.cc-section{padding:28px 18px;}}
.cc-featured{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center;}
.cc-featured-kicker{font-size:9px;font-weight:800;letter-spacing:0.24em;text-transform:uppercase;color:var(--cc-sub);margin-bottom:8px;}
.cc-featured-title{font-size:26px;font-weight:800;color:var(--cc-text);margin:0 0 10px;line-height:1.2;}
.cc-featured-desc{font-size:13px;color:var(--cc-sub);line-height:1.65;margin-bottom:20px;}
.cc-featured-meta{display:flex;gap:20px;flex-wrap:wrap;margin-bottom:24px;}
.cc-featured-meta-item{display:flex;flex-direction:column;gap:3px;}
.cc-featured-meta-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--cc-label);}
.cc-featured-meta-val{font-size:14px;font-weight:700;color:var(--cc-text);}
.cc-featured-actions{display:flex;gap:10px;flex-wrap:wrap;}
.cc-featured-btn{padding:11px 24px;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer;transition:all 0.15s;font-family:inherit;}
.cc-featured-btn--solid{background:var(--cc-text);color:var(--cc-bg);border:1.5px solid var(--cc-text);}
.cc-featured-btn--solid:hover{opacity:0.8;}
.cc-featured-btn--ghost{background:transparent;border:1.5px solid var(--cc-border);color:var(--cc-sub);}
.cc-featured-btn--ghost:hover{border-color:var(--cc-text);color:var(--cc-text);}
.cc-featured-visual{display:flex;align-items:center;justify-content:center;}
@media(max-width:900px){.cc-featured{grid-template-columns:1fr;gap:24px;}}
.cc-compare-toggle{display:block;width:100%;padding:9px 8px;font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;background:transparent;border:none;border-top:1px solid var(--cc-border);color:var(--cc-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.cc-compare-toggle:hover:not(:disabled){background:rgba(96,165,250,0.08);color:var(--cc-accent);}
.cc-compare-toggle.active{background:rgba(96,165,250,0.12);color:var(--cc-accent);border-top-color:rgba(96,165,250,0.25);}
.cc-compare-toggle:disabled{opacity:0.35;cursor:not-allowed;}
.cc-compare-bar{position:sticky;bottom:0;z-index:50;background:#111;border-top:2px solid rgba(255,255,255,0.12);padding:14px 56px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;}
.cc-compare-bar-label{font-size:10px;font-weight:700;color:rgba(255,255,255,0.4);letter-spacing:0.1em;text-transform:uppercase;white-space:nowrap;flex-shrink:0;}
.cc-compare-bar-chips{display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:1;}
.cc-compare-chip{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);padding:5px 10px;font-size:11px;font-weight:600;color:#e2e8f0;white-space:nowrap;}
.cc-compare-chip-x{background:none;border:none;cursor:pointer;color:rgba(255,255,255,0.4);font-size:14px;padding:0;line-height:1;}
.cc-compare-chip-x:hover{color:#fff;}
.cc-compare-btn{padding:10px 24px;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:#fff;color:#000;border:none;cursor:pointer;transition:opacity 0.15s;white-space:nowrap;font-family:inherit;flex-shrink:0;}
.cc-compare-btn:hover{opacity:0.85;}
.cc-compare-hint{font-size:11px;color:rgba(255,255,255,0.3);white-space:nowrap;}
@media(max-width:768px){.cc-compare-bar{padding:14px 18px;}}
.cc-compare-overlay{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,0.75);display:flex;align-items:flex-start;justify-content:center;padding:60px 16px 30px;overflow-y:auto;}
.cc-compare-modal{background:var(--cc-card);max-width:960px;width:100%;box-shadow:0 24px 80px rgba(0,0,0,0.5);}
.cc-compare-modal-head{display:flex;align-items:center;justify-content:space-between;padding:20px 28px;border-bottom:1px solid var(--cc-border);background:var(--cc-card2);}
.cc-compare-modal-eye{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--cc-sub);margin-bottom:4px;}
.cc-compare-modal-title{font-size:18px;font-weight:800;color:var(--cc-text);}
.cc-compare-close{background:none;border:none;cursor:pointer;color:var(--cc-sub);font-size:22px;line-height:1;padding:0;transition:color 0.15s;}
.cc-compare-close:hover{color:var(--cc-text);}
.cc-compare-body{overflow-x:auto;}
.cc-compare-table{width:100%;border-collapse:collapse;min-width:520px;}
.cc-compare-table th{padding:14px 18px;text-align:left;font-size:11px;font-weight:800;color:var(--cc-text);border-bottom:1.5px solid var(--cc-border);background:var(--cc-card);}
.cc-compare-table th:first-child{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--cc-sub);width:140px;}
.cc-compare-table td{padding:13px 18px;font-size:13px;color:var(--cc-text);border-bottom:1px solid var(--cc-border);vertical-align:top;}
.cc-compare-table tr:last-child td{border-bottom:none;}
.cc-compare-table tr:nth-child(even) td{background:var(--cc-stripe);}
.cc-compare-table td:first-child{font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--cc-label);}
.cc-compare-actions{display:flex;gap:10px;padding:20px 28px;border-top:1px solid var(--cc-border);background:var(--cc-card2);flex-wrap:wrap;align-items:center;justify-content:space-between;}
.cc-compare-apply-btn{padding:11px 22px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:var(--cc-text);color:var(--cc-bg);border:none;cursor:pointer;transition:opacity 0.15s;font-family:inherit;}
.cc-compare-apply-btn:hover{opacity:0.8;}
.cc-compare-clear{background:none;border:none;cursor:pointer;color:var(--cc-sub);font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:0;font-family:inherit;}
.cc-compare-clear:hover{color:var(--cc-red);}
.cc-issued-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:24px;margin-bottom:40px;}
.cc-issued-card{background:var(--cc-card);border:1.5px solid var(--cc-border);overflow:hidden;}
.cc-issued-card--active{border-color:rgba(22,163,74,0.25);}
.cc-issued-card--blocked{border-color:rgba(220,38,38,0.3);}
.cc-issued-visual{padding:22px 22px 0;display:flex;justify-content:center;}
.cc-issued-statusbar{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;border-bottom:1px solid var(--cc-border);margin-top:12px;flex-wrap:wrap;gap:8px;}
.cc-issued-name{font-size:13px;font-weight:700;color:var(--cc-text);}
.cc-issued-num{font-size:11px;color:var(--cc-sub);font-family:monospace;margin-top:2px;}
.cc-issued-status{font-size:9px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;padding:5px 12px;}
.cc-issued-status--active{background:rgba(22,163,74,0.1);color:var(--cc-green);border:1px solid rgba(22,163,74,0.3);}
.cc-issued-status--blocked{background:rgba(220,38,38,0.1);color:var(--cc-red);border:1px solid rgba(220,38,38,0.3);}
.cc-issued-status--inactive{background:rgba(100,116,139,0.1);color:var(--cc-sub);border:1px solid rgba(100,116,139,0.2);}
.cc-issued-limits{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid var(--cc-border);}
.cc-issued-limit{padding:12px 14px;border-right:1px solid var(--cc-border);}
.cc-issued-limit:last-child{border-right:none;}
.cc-issued-limit-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--cc-label);margin-bottom:4px;}
.cc-issued-limit-val{font-size:13px;font-weight:700;color:var(--cc-text);}
.cc-issued-msg{padding:10px 22px;font-size:12px;border-bottom:1px solid var(--cc-border);}
.cc-issued-msg--ok{background:rgba(22,163,74,0.07);color:var(--cc-green);}
.cc-issued-msg--err{background:rgba(220,38,38,0.06);color:var(--cc-red);}
.cc-block-confirm{display:flex;align-items:center;gap:10px;padding:12px 22px;background:rgba(220,38,38,0.05);border-bottom:1px solid rgba(220,38,38,0.15);flex-wrap:wrap;}
.cc-block-confirm-text{font-size:12px;color:var(--cc-red);flex:1;min-width:180px;line-height:1.4;}
.cc-block-confirm-yes{padding:7px 14px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;background:var(--cc-red);color:#fff;border:none;cursor:pointer;font-family:inherit;}
.cc-block-confirm-no{padding:7px 14px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;background:transparent;border:1.5px solid var(--cc-border);color:var(--cc-sub);cursor:pointer;font-family:inherit;}
.cc-issued-actions{padding:14px 22px;display:flex;gap:8px;flex-wrap:wrap;}
.cc-issued-btn{padding:11px 16px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;cursor:pointer;border:1.5px solid;background:transparent;transition:all 0.15s;font-family:inherit;}
.cc-issued-btn--activate{border-color:rgba(22,163,74,0.4);color:var(--cc-green);}
.cc-issued-btn--activate:hover{background:var(--cc-green);color:#fff;border-color:var(--cc-green);}
.cc-issued-btn--block{border-color:rgba(220,38,38,0.4);color:var(--cc-red);}
.cc-issued-btn--block:hover{background:var(--cc-red);color:#fff;border-color:var(--cc-red);}
.cc-issued-btn--ghost{border-color:var(--cc-border);color:var(--cc-sub);}
.cc-issued-btn--ghost:hover{border-color:var(--cc-text);color:var(--cc-text);}
.cc-issued-expand{padding:20px 22px;background:var(--cc-card2);border-top:1px solid var(--cc-border);display:flex;flex-direction:column;gap:14px;}
.cc-issued-expand-title{font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:var(--cc-label);}
.cc-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.cc-detail-cell{background:var(--cc-card);border:1px solid var(--cc-border);padding:10px 14px;}
.cc-detail-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--cc-label);margin-bottom:3px;}
.cc-detail-val{font-size:13px;font-weight:600;color:var(--cc-text);}
.cc-history-wrap{border:1.5px solid var(--cc-border);overflow:hidden;overflow-x:auto;margin-bottom:40px;}
.cc-history-head{display:grid;grid-template-columns:1fr 100px 100px 1fr 110px;padding:10px 16px;border-bottom:1.5px solid var(--cc-border);background:var(--cc-card2);min-width:560px;}
.cc-history-head-cell{font-size:9px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--cc-sub);}
.cc-history-row{display:grid;grid-template-columns:1fr 100px 100px 1fr 110px;padding:14px 16px;border-bottom:1px solid var(--cc-border);align-items:center;min-width:560px;}
.cc-history-row:last-child{border-bottom:none;}
.cc-history-row:nth-child(even){background:var(--cc-stripe);}
.cc-history-cell{font-size:13px;color:var(--cc-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.cc-history-cell--sub{font-size:11px;color:var(--cc-sub);}
.cc-app-status{font-size:9px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;padding:3px 8px;display:inline-block;}
.cc-app-status--issued{background:rgba(22,163,74,0.1);color:var(--cc-green);}
.cc-app-status--rejected{background:rgba(220,38,38,0.1);color:var(--cc-red);}
.cc-app-status--pending,.cc-app-status--pending_review,.cc-app-status--approved{background:rgba(37,99,235,0.08);color:var(--cc-blue);}
.cc-apply-result{padding:22px 26px;border:1.5px solid;margin-bottom:28px;}
.cc-apply-result--issued{border-color:rgba(22,163,74,0.3);background:rgba(22,163,74,0.03);}
.cc-apply-result--rejected{border-color:rgba(220,38,38,0.25);background:rgba(220,38,38,0.03);}
.cc-apply-result--pending{border-color:var(--cc-border);background:var(--cc-card);}
.cc-result-head{display:flex;align-items:center;gap:14px;margin-bottom:14px;}
.cc-result-icon{font-size:28px;}
.cc-result-label{font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:var(--cc-label);margin-bottom:4px;}
.cc-result-status{font-size:18px;font-weight:700;}
.cc-result-status--issued{color:var(--cc-green);}
.cc-result-status--rejected{color:var(--cc-red);}
.cc-result-status--pending{color:var(--cc-blue);}
.cc-result-details{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;}
.cc-result-cell{background:var(--cc-card2);border:1px solid var(--cc-border);padding:10px 14px;}
.cc-result-cell-lbl{font-size:9px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--cc-label);margin-bottom:3px;}
.cc-result-cell-val{font-size:12px;font-weight:600;color:var(--cc-text);}
.cc-result-tip{margin-top:14px;padding:10px 14px;background:rgba(220,38,38,0.06);border:1px solid rgba(220,38,38,0.15);color:var(--cc-red);font-size:12px;line-height:1.6;}
.cc-apply-msg{padding:14px 18px;font-size:13px;font-weight:600;margin-bottom:20px;}
.cc-apply-msg--ok{background:rgba(22,163,74,0.08);border:1px solid rgba(22,163,74,0.3);color:var(--cc-green);}
.cc-apply-msg--err{background:rgba(220,38,38,0.07);border:1px solid rgba(220,38,38,0.3);color:var(--cc-red);}
.cc-apply-msg--info{background:rgba(37,99,235,0.07);border:1px solid rgba(37,99,235,0.3);color:var(--cc-blue);}
.cc-empty{text-align:center;padding:48px 24px;background:var(--cc-card);border:1.5px solid var(--cc-border);margin-bottom:40px;}
.cc-empty-icon{font-size:40px;margin-bottom:12px;}
.cc-empty-title{font-size:16px;font-weight:700;margin-bottom:8px;color:var(--cc-text);}
.cc-empty-sub{font-size:13px;color:var(--cc-sub);margin-bottom:16px;line-height:1.6;}
.cc-empty-btn{padding:12px 28px;background:var(--cc-text);color:var(--cc-bg);border:none;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;font-family:inherit;}
.cc-pulse-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--cc-border);border-bottom:1px solid var(--cc-border);}
.cc-pulse-card{padding:32px 28px;background:var(--cc-card);border-right:1px solid var(--cc-border);}
.cc-pulse-card:last-child{border-right:none;}
.cc-pulse-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--cc-sub);margin-bottom:8px;}
.cc-pulse-title{font-size:15px;font-weight:700;color:var(--cc-text);margin-bottom:12px;}
.cc-pulse-body{font-size:13px;color:var(--cc-sub);line-height:1.6;}
@media(max-width:900px){.cc-pulse-grid{grid-template-columns:1fr;}.cc-pulse-card{border-right:none;border-bottom:1px solid var(--cc-border);}}
.cc-mkt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid var(--cc-border);}
.cc-mkt-card{padding:35px 28px;background:var(--cc-card);border-right:1px solid var(--cc-border);border-bottom:1px solid var(--cc-border);display:flex;flex-direction:column;}
.cc-mkt-card:last-child{border-right:none;}
.cc-mkt-card--dark{background:#000 !important;}
.cc-mkt-tag{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:var(--cc-sub);margin-bottom:10px;}
.cc-mkt-card--dark .cc-mkt-tag{color:rgba(255,255,255,0.35);}
.cc-mkt-title{font-size:16px;font-weight:700;color:var(--cc-text);margin-bottom:12px;line-height:1.35;}
.cc-mkt-card--dark .cc-mkt-title{color:#fff;}
.cc-mkt-body{font-size:13px;color:var(--cc-sub);line-height:1.6;flex:1;}
.cc-mkt-card--dark .cc-mkt-body{color:rgba(255,255,255,0.4);}
.cc-mkt-cta{margin-top:20px;}
.cc-mkt-cta button{padding:10px 22px;font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;background:transparent;border:1.5px solid var(--cc-border);color:var(--cc-sub);cursor:pointer;transition:all 0.15s;font-family:inherit;}
.cc-mkt-card--dark .cc-mkt-cta button{border-color:rgba(255,255,255,0.2);color:rgba(255,255,255,0.5);}
.cc-mkt-cta button:hover{background:var(--cc-text);border-color:var(--cc-text);color:var(--cc-bg);}
.cc-mkt-card--dark .cc-mkt-cta button:hover{background:#fff;border-color:#fff;color:#000;}
@media(max-width:900px){.cc-mkt-grid{grid-template-columns:1fr;}.cc-mkt-card{border-right:none;}}
.cc-upgrade{background:#000;color:#fff;padding:40px 56px;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;}
.cc-upgrade-label{font-size:9px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:6px;}
.cc-upgrade-title{font-size:22px;font-weight:700;color:#fff;}
.cc-upgrade-btns{display:flex;gap:12px;flex-wrap:wrap;}
.cc-upgrade-btn{padding:12px 28px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;cursor:pointer;border:1.5px solid #fff;background:#fff;color:#000;transition:all 0.15s;font-family:inherit;}
.cc-upgrade-btn:hover{background:transparent;color:#fff;}
.cc-upgrade-btn.ghost{background:transparent;color:#fff;}
.cc-upgrade-btn.ghost:hover{background:#fff;color:#000;}
@media(max-width:768px){.cc-upgrade{padding:28px 20px;}}
`;

export default function Cards({ customerId, onBack }) {
  const session = getSession();
  const navigate = useNavigate();

  const [products, setProducts]             = useState([]);
  const [issuedCards, setIssuedCards]       = useState([]);
  const [applications, setApplications]     = useState([]);
  const [accounts, setAccounts]             = useState([]);
  const [featured, setFeatured]             = useState(null);
  const [search, setSearch]                 = useState("");
  const [category, setCategory]             = useState("ALL");
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [blockConfirmId, setBlockConfirmId] = useState(null);
  const [cardActionMsg, setCardActionMsg]   = useState({});
  const [compareList, setCompareList]       = useState([]);
  const [showCompare, setShowCompare]       = useState(false);
  const [applyMsg, setApplyMsg]             = useState("");
  const [applyResult, setApplyResult]       = useState(null);
  const [applyForm, setApplyForm]           = useState({
    productId: "", linkedAccountId: "", requestedLimit: "",
    embossName: "", virtualCard: false,
  });

  const logout = () => { clearSession(); navigate("/login"); };
  const fmt = (n) => n ? `₹${Number(n).toLocaleString("en-IN")}` : "—";

  const loadIssuedCards = async () => {
    if (!customerId) return;
    try { const d = await request(`/api/cards/${customerId}`); setIssuedCards(Array.isArray(d) ? d : []); }
    catch { setIssuedCards([]); }
  };

  const loadApplications = async () => {
    if (!customerId) return;
    try { const d = await request(`/api/cards/applications/${customerId}`); setApplications(Array.isArray(d) ? d : []); }
    catch { setApplications([]); }
  };

  const loadAccounts = async () => {
    if (!customerId) return;
    try { const d = await request(`/api/accounts/customer/${customerId}`); setAccounts(Array.isArray(d) ? d : []); }
    catch { setAccounts([]); }
  };

  useEffect(() => {
    if (session?.userId) {
      request(`/api/customers/by-user/${session.userId}`)
        .then(profile => {
          if (profile?.customerName) {
            setApplyForm(f => ({ ...f, embossName: f.embossName || profile.customerName.toUpperCase() }));
          }
        })
        .catch(() => {});
    }
    request("/api/cards/products")
      .then(data => {
        const sorted = sortCardsByNetworkPriority(Array.isArray(data) ? data : []);
        setProducts(sorted);
        if (sorted.length > 0) setFeatured((f) => f || sorted[0]);
      })
      .catch(() => {});
    loadIssuedCards();
    loadApplications();
    loadAccounts();
  }, [customerId]); // eslint-disable-line react-hooks/exhaustive-deps

  const applyForCard = async () => {
    if (!customerId) { setApplyMsg("err:Not authenticated."); return; }
    if (!applyForm.productId) { setApplyMsg("err:Please select a card product."); return; }
    if (!applyForm.embossName.trim()) { setApplyMsg("err:Please enter the name to emboss on the card."); return; }
    setApplyMsg("info:Submitting application...");
    setApplyResult(null);
    try {
      const payload = {
        productId: Number(applyForm.productId),
        linkedAccountId: applyForm.linkedAccountId ? Number(applyForm.linkedAccountId) : null,
        requestedLimit: applyForm.requestedLimit ? Number(applyForm.requestedLimit) : null,
        embossName: applyForm.embossName.trim().toUpperCase(),
        virtualCard: Boolean(applyForm.virtualCard),
      };
      const result = await request(`/api/cards/apply/${customerId}`, "POST", payload);
      setApplyResult(result);
      if (result.status === "ISSUED") setApplyMsg("ok:Application approved! Your card has been issued.");
      else if (result.status === "REJECTED") setApplyMsg("err:Application was not approved. See decision details below.");
      else setApplyMsg("ok:Application submitted for review.");
      setApplyForm(f => ({ ...f, productId: "", linkedAccountId: "", requestedLimit: "", virtualCard: false }));
      await loadIssuedCards();
      await loadApplications();
    } catch (err) {
      setApplyMsg(`err:${err.message}`);
    }
  };

  const activateCard = async (cardId) => {
    try {
      await request(`/api/cards/${cardId}/activate`, "POST");
      setCardActionMsg(prev => ({ ...prev, [cardId]: { type: "ok", text: "Card activated successfully." } }));
      await loadIssuedCards();
    } catch (err) {
      setCardActionMsg(prev => ({ ...prev, [cardId]: { type: "err", text: err.message } }));
    }
  };

  const blockCardConfirmed = async (cardId) => {
    setBlockConfirmId(null);
    try {
      await request(`/api/cards/${cardId}/block`, "POST");
      setCardActionMsg(prev => ({ ...prev, [cardId]: { type: "ok", text: "Card blocked. Contact support to unblock." } }));
      await loadIssuedCards();
    } catch (err) {
      setCardActionMsg(prev => ({ ...prev, [cardId]: { type: "err", text: err.message } }));
    }
  };

  const toggleCompare = (product) => {
    setCompareList(prev => {
      const exists = prev.some(p => p.productId === product.productId);
      if (exists) return prev.filter(p => p.productId !== product.productId);
      if (prev.length >= 3) return prev;
      return [...prev, product];
    });
  };

  const amexTrio = useMemo(() => buildAmexTrio(products), [products]);

  const filtered = useMemo(() => {
    const f = products.filter(p => {
      const matchCat = category === "ALL" || p.category === category;
      const hay = `${p.productName} ${p.shortDescription} ${p.slug} ${p.networkBrand} ${p.cardFamily}`.toLowerCase();
      return matchCat && hay.includes(search.toLowerCase());
    });
    return sortCardsByNetworkPriority(f);
  }, [products, search, category]);

  const catalogProducts = useMemo(
    () => filtered.filter(p => normalizeNetworkBrand(p.networkBrand) !== "AMEX"),
    [filtered]
  );
  const creditCards = useMemo(
    () => catalogProducts.filter(p => ["CREDIT","EMI"].includes((p.cardFamily || "").toUpperCase())),
    [catalogProducts]
  );
  const debitCards = useMemo(
    () => catalogProducts.filter(p => ["DEBIT","PREPAID","FOREX"].includes((p.cardFamily || "").toUpperCase())),
    [catalogProducts]
  );
  const otherCards = useMemo(
    () => catalogProducts.filter(p => !["CREDIT","EMI","DEBIT","PREPAID","FOREX"].includes((p.cardFamily || "").toUpperCase())),
    [catalogProducts]
  );

  const applyMsgOut = (() => {
    if (!applyMsg) return null;
    const sep = applyMsg.indexOf(":");
    if (sep === -1) return { cls: "cc-apply-msg--info", text: applyMsg };
    const type = applyMsg.substring(0, sep);
    const text = applyMsg.substring(sep + 1);
    return { cls: type === "ok" ? "cc-apply-msg--ok" : type === "err" ? "cc-apply-msg--err" : "cc-apply-msg--info", text };
  })();

  const renderCatalogItem = (product) => {
    const isComparing = compareList.some(p => p.productId === product.productId);
    const atMax = compareList.length >= 3 && !isComparing;
    return (
      <article key={product.productId} className="cards-catalog-item" onClick={() => setFeatured(product)}>
        <BrandedCard product={product} sizeClass="silverstone-card-compact" holderName="SILVERSTONE USER" maskedNumber=".... .... .... 8842" expiry="10/28" />
        <div className="catalog-item-header">
          <h3>{product.productName}</h3>
          <span className="cards-category-badge">{product.category}</span>
        </div>
        <p className="catalog-item-description">{product.shortDescription}</p>
        <div className="catalog-item-meta">
          <span className="meta-badge">{product.cardFamily}</span>
          <span className="meta-badge">{product.networkBrand}</span>
          {product.annualFee > 0 && <span className="meta-badge">₹{Number(product.annualFee).toLocaleString("en-IN")}/yr</span>}
        </div>
        <button className="catalog-item-action" onClick={e => { e.stopPropagation(); navigate(`/cards/${product.slug}`); }}>
          Apply Now
        </button>
        <button
          className={`cc-compare-toggle${isComparing ? " active" : ""}`}
          disabled={atMax}
          onClick={e => { e.stopPropagation(); toggleCompare(product); }}
        >
          {isComparing ? "In Comparison" : atMax ? "Max 3 selected" : "+ Compare"}
        </button>
      </article>
    );
  };

  return (
    <div className="cc-shell">
      <style>{CSS}</style>

      {showCompare && (() => {
        /* ── Recommendation logic ── */
        const fees = compareList.map(p => Number(p.annualFee || 0));
        const minFee = Math.min(...fees);
        const maxFee = Math.max(...fees);
        const rec = {
          bestValue:   compareList.find(p => Number(p.annualFee||0) === minFee),
          mostPremium: compareList.find(p => Number(p.annualFee||0) === maxFee),
          bestTravel:  compareList.find(p => (p.category||"").toUpperCase() === "TRAVEL") || null,
          bestRewards: compareList.find(p => (p.category||"").toUpperCase() === "REWARDS") || null,
          noCredit:    compareList.find(p => !p.creditCheckRequired) || null,
        };
        return (
        <div className="cc-compare-overlay" onClick={() => setShowCompare(false)}>
          <div className="cc-compare-modal" onClick={e => e.stopPropagation()}>
            <div className="cc-compare-modal-head">
              <div>
                <div className="cc-compare-modal-eye">Comparison Engine</div>
                <div className="cc-compare-modal-title">Card Side-by-Side</div>
              </div>
              <button className="cc-compare-close" onClick={() => setShowCompare(false)}>✕</button>
            </div>
            <div className="cc-compare-body">
              <table className="cc-compare-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    {compareList.map(p => <th key={p.productId}>{p.productName}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Network",          p => p.networkBrand],
                    ["Card Family",      p => p.cardFamily],
                    ["Category",         p => p.category],
                    ["Annual Fee",       p => `₹${Number(p.annualFee||0).toLocaleString("en-IN")}`],
                    ["Joining Fee",      p => `₹${Number(p.joiningFee||0).toLocaleString("en-IN")}`],
                    ["Default Limit",    p => p.defaultCreditLimit ? `₹${Number(p.defaultCreditLimit).toLocaleString("en-IN")}` : "N/A"],
                    ["Max Limit",        p => p.maxCreditLimit ? `₹${Number(p.maxCreditLimit).toLocaleString("en-IN")}` : "N/A"],
                    ["Min Credit Score", p => p.minCreditScore > 0 ? String(p.minCreditScore) : "Not Required"],
                    ["Credit Check",     p => p.creditCheckRequired ? "Required" : "Not Required"],
                    ["Virtual Card",     p => p.virtualCardEnabled ? "✓ Available" : "—"],
                    ["EMI",              p => p.emiEnabled ? "✓ Available" : "—"],
                    ["Forex",            p => p.forexEnabled ? "✓ Available" : "—"],
                    ["Benefits",         p => p.benefitsSummary || "N/A"],
                  ].map(([label, fn]) => (
                    <tr key={label}>
                      <td>{label}</td>
                      {compareList.map(p => <td key={p.productId}>{fn(p)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── Our Recommendations ── */}
            <div style={{ padding: "20px 28px", borderTop: "1px solid var(--cc-border)", background: "var(--cc-card2)" }}>
              <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--cc-sub)", marginBottom: 12 }}>Our Recommendation</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {rec.bestValue && (
                  <div style={{ flex: "1 1 180px", padding: "12px 16px", borderRadius: 10, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#10b981", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>💰 Best Value</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "var(--cc-text)", marginBottom: 2 }}>{rec.bestValue.productName}</div>
                    <div style={{ fontSize: 11, color: "var(--cc-sub)" }}>Lowest annual fee — ₹{Number(rec.bestValue.annualFee||0).toLocaleString("en-IN")}/yr</div>
                  </div>
                )}
                {rec.mostPremium && rec.mostPremium.productId !== rec.bestValue?.productId && (
                  <div style={{ flex: "1 1 180px", padding: "12px 16px", borderRadius: 10, background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#818cf8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>⭐ Most Premium</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "var(--cc-text)", marginBottom: 2 }}>{rec.mostPremium.productName}</div>
                    <div style={{ fontSize: 11, color: "var(--cc-sub)" }}>Highest tier — ₹{Number(rec.mostPremium.annualFee||0).toLocaleString("en-IN")}/yr</div>
                  </div>
                )}
                {rec.bestTravel && (
                  <div style={{ flex: "1 1 180px", padding: "12px 16px", borderRadius: 10, background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#60a5fa", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>✈️ Best for Travel</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "var(--cc-text)", marginBottom: 2 }}>{rec.bestTravel.productName}</div>
                    <div style={{ fontSize: 11, color: "var(--cc-sub)" }}>Lounge access, travel insurance</div>
                  </div>
                )}
                {rec.bestRewards && (
                  <div style={{ flex: "1 1 180px", padding: "12px 16px", borderRadius: 10, background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#f59e0b", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>🎁 Best for Rewards</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "var(--cc-text)", marginBottom: 2 }}>{rec.bestRewards.productName}</div>
                    <div style={{ fontSize: 11, color: "var(--cc-sub)" }}>Points on dining, shopping & more</div>
                  </div>
                )}
                {rec.noCredit && (
                  <div style={{ flex: "1 1 180px", padding: "12px 16px", borderRadius: 10, background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)" }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: "#34d399", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>✅ No Credit Check</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "var(--cc-text)", marginBottom: 2 }}>{rec.noCredit.productName}</div>
                    <div style={{ fontSize: 11, color: "var(--cc-sub)" }}>Apply without credit history</div>
                  </div>
                )}
              </div>
            </div>

            <div className="cc-compare-actions">
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {compareList.map(p => (
                  <button key={p.productId} className="cc-compare-apply-btn" onClick={() => { navigate(`/cards/${p.slug}`); setShowCompare(false); }}>
                    Apply: {p.productName.length > 22 ? p.productName.substring(0, 22) + "..." : p.productName}
                  </button>
                ))}
              </div>
              <button className="cc-compare-clear" onClick={() => { setCompareList([]); setShowCompare(false); }}>Clear All</button>
            </div>
          </div>
        </div>
        );
      })()}

      <Navbar activeTab="cards" onLogout={logout} />

      <div className="cc-hero">
        <div className="cc-hero-eye">Card Workspace</div>
        <h1 className="cc-hero-title">Cards, Rewards and Credit</h1>
        <p className="cc-hero-sub">Browse premium card tiers, compare products side-by-side, apply with pre-filled details, and manage every card from one workspace.</p>
        <div className="cc-hero-stats">
          <div><div className="cc-hero-stat-val">{products.length}</div><div className="cc-hero-stat-lbl">Card Products</div></div>
          <div><div className="cc-hero-stat-val">{issuedCards.length}</div><div className="cc-hero-stat-lbl">Issued Cards</div></div>
          <div><div className="cc-hero-stat-val">{amexTrio.length}</div><div className="cc-hero-stat-lbl">Amex Tiers</div></div>
          <div><div className="cc-hero-stat-val">{applications.length}</div><div className="cc-hero-stat-lbl">Applications</div></div>
        </div>
        <div className="cc-hero-actions">
          <button className="cc-hero-btn cc-hero-btn--solid" onClick={() => document.getElementById("cc-catalog")?.scrollIntoView({ behavior: "smooth" })}>Browse Cards</button>
          <button className="cc-hero-btn" onClick={() => document.getElementById("cc-apply")?.scrollIntoView({ behavior: "smooth" })}>Apply for Card</button>
          {onBack && <button className="cc-hero-btn" onClick={onBack}>Back to Dashboard</button>}
        </div>
      </div>

      {featured && (
        <div className="cc-section">
          <div className="cc-featured">
            <div>
              <div className="cc-featured-kicker">Featured Card</div>
              <h2 className="cc-featured-title">{featured.productName}</h2>
              <p className="cc-featured-desc">{featured.shortDescription}</p>
              <div className="cc-featured-meta">
                <div className="cc-featured-meta-item">
                  <span className="cc-featured-meta-lbl">Family</span>
                  <span className="cc-featured-meta-val">{featured.cardFamily}</span>
                </div>
                <div className="cc-featured-meta-item">
                  <span className="cc-featured-meta-lbl">Network</span>
                  <span className="cc-featured-meta-val">{featured.networkBrand}</span>
                </div>
                <div className="cc-featured-meta-item">
                  <span className="cc-featured-meta-lbl">Annual Fee</span>
                  <span className="cc-featured-meta-val">₹{Number(featured.annualFee || 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="cc-featured-meta-item">
                  <span className="cc-featured-meta-lbl">Category</span>
                  <span className="cc-featured-meta-val">{featured.category}</span>
                </div>
              </div>
              <div className="cc-featured-actions">
                <button className="cc-featured-btn cc-featured-btn--solid" onClick={() => navigate(`/cards/${featured.slug}`)}>View Full Details</button>
                <button className="cc-featured-btn cc-featured-btn--ghost" onClick={() => toggleCompare(featured)}>
                  {compareList.some(p => p.productId === featured.productId) ? "In Comparison" : "+ Compare Card"}
                </button>
              </div>
            </div>
            <div className="cc-featured-visual">
              <BrandedCard product={featured} holderName="CARDHOLDER NAME" maskedNumber="•••• •••• •••• 4532" expiry="12/27" />
            </div>
          </div>
        </div>
      )}

      <div className="cc-pulse-grid">
        <div className="cc-pulse-card">
          <div className="cc-pulse-tag">Security</div>
          <div className="cc-pulse-title">World-class fraud protection</div>
          <div className="cc-pulse-body">Advanced fraud protection and real-time monitoring on every transaction across all card types.</div>
        </div>
        <div className="cc-pulse-card">
          <div className="cc-pulse-tag">Global</div>
          <div className="cc-pulse-title">Accepted in 150+ countries</div>
          <div className="cc-pulse-body">Use your Silverstone card at millions of merchants worldwide with zero foreign exchange markup.</div>
        </div>
        <div className="cc-pulse-card">
          <div className="cc-pulse-tag">Digital</div>
          <div className="cc-pulse-title">Complete mobile control</div>
          <div className="cc-pulse-body">Real-time notifications, instant card management, and virtual card issuance from any device.</div>
        </div>
      </div>

      <div id="cc-catalog" className="cc-section cc-section--alt">
        <div className="cc-section-eye">Discovery</div>
        <h2 className="cc-section-title">Card Catalog</h2>
        <p className="cc-section-sub">Filter by category or search to find your ideal card. Click any card to set it as featured. Select up to 3 cards and compare them side-by-side.</p>

        <div className="cards-category-pills">
          {CATEGORIES.map(item => (
            <button key={item} className={`category-pill${category === item ? " is-active" : ""}`} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
        <input type="search" className="cards-search" placeholder="Search cards by name, network, or category..." value={search} onChange={e => setSearch(e.target.value)} />

        <div className="cards-amex-trio">
          <div className="cards-amex-trio-head">
            <div>
              <div className="cc-section-eye">American Express Trio</div>
              <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 800, color: "var(--cc-text)" }}>Platinum · Gold · Centurion</h3>
            </div>
          </div>
          <div className="cards-amex-trio-grid">
            {amexTrio.map(product => {
              const isComparing = compareList.some(p => p.productId === product.productId);
              const atMax = compareList.length >= 3 && !isComparing;
              return (
                <article key={`amex-${product.amexSlotKey}`} className={`cards-catalog-item cards-catalog-item-amex cards-catalog-item-${product.amexSlotKey}`} onClick={() => setFeatured(product)}>
                  <div className="cards-slot-badge">{product.amexSlotLabel}</div>
                  <BrandedCard product={product} sizeClass="silverstone-card-compact" holderName="SILVERSTONE USER" maskedNumber="•••• •••• •••• 8842" expiry="10/28" />
                  <div className="catalog-item-header">
                    <h3>{product.productName}</h3>
                    <span className="cards-category-badge">{product.category}</span>
                  </div>
                  <p className="catalog-item-description">{product.shortDescription}</p>
                  <div className="catalog-item-meta">
                    <span className="meta-badge">AMEX</span>
                    <span className="meta-badge">{product.cardFamily}</span>
                  </div>
                  <button className="catalog-item-action" onClick={e => { e.stopPropagation(); navigate(`/cards/${product.slug}`); }}>View {product.amexSlotLabel}</button>
                  <button className={`cc-compare-toggle${isComparing ? " active" : ""}`} disabled={atMax} onClick={e => { e.stopPropagation(); toggleCompare(product); }}>
                    {isComparing ? "In Comparison" : atMax ? "Max 3 selected" : "+ Compare"}
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        <div className="cards-catalog-grid">
          {creditCards.length > 0 && (
            <>
              <div style={{ gridColumn: "1/-1", padding: "20px 0 6px" }}>
                <div className="cc-section-eye">Credit Products</div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "var(--cc-text)" }}>Rewarding every spend</h3>
              </div>
              {creditCards.map(renderCatalogItem)}
            </>
          )}
          {debitCards.length > 0 && (
            <>
              <div style={{ gridColumn: "1/-1", padding: "20px 0 6px" }}>
                <div className="cc-section-eye">Debit and Prepaid</div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "var(--cc-text)" }}>Spend directly from your account</h3>
              </div>
              {debitCards.map(renderCatalogItem)}
            </>
          )}
          {otherCards.map(renderCatalogItem)}
          {catalogProducts.length === 0 && (
            <div className="cards-empty-state" style={{ gridColumn: "1/-1" }}>
              <p>No cards match your search. Try a different filter.</p>
            </div>
          )}
        </div>
      </div>

      {compareList.length >= 1 && (
        <div className="cc-compare-bar">
          <span className="cc-compare-bar-label">Compare ({compareList.length}/3)</span>
          <div className="cc-compare-bar-chips">
            {compareList.map(p => (
              <div key={p.productId} className="cc-compare-chip">
                {p.productName.length > 22 ? p.productName.substring(0, 22) + "..." : p.productName}
                <button className="cc-compare-chip-x" onClick={() => toggleCompare(p)}>X</button>
              </div>
            ))}
          </div>
          {compareList.length >= 2
            ? <button className="cc-compare-btn" onClick={() => setShowCompare(true)}>Compare {compareList.length} Cards</button>
            : <span className="cc-compare-hint">Select {2 - compareList.length} more to compare</span>
          }
        </div>
      )}

      <div className="cc-section">
        <div className="cc-section-eye">Lifecycle Management</div>
        <h2 className="cc-section-title">My Cards</h2>
        <p className="cc-section-sub">Activate, block, and manage all your Silverstone cards. Expand any card for full details and spending controls.</p>

        {applyMsgOut && <div className={`cc-apply-msg ${applyMsgOut.cls}`}>{applyMsgOut.text}</div>}

        {applyResult && (() => {
          const resultCls = applyResult.status === "ISSUED" ? "cc-apply-result--issued" : applyResult.status === "REJECTED" ? "cc-apply-result--rejected" : "cc-apply-result--pending";
          const icon = applyResult.status === "ISSUED" ? "✅" : applyResult.status === "REJECTED" ? "❌" : "⏳";
          const statusLbl = applyResult.status === "ISSUED" ? "Approved & Card Issued" : applyResult.status === "REJECTED" ? "Application Rejected" : "Under Review";
          const statusCls = applyResult.status === "ISSUED" ? "cc-result-status--issued" : applyResult.status === "REJECTED" ? "cc-result-status--rejected" : "cc-result-status--pending";
          return (
            <div className={`cc-apply-result ${resultCls}`}>
              <div className="cc-result-head">
                <div className="cc-result-icon">{icon}</div>
                <div>
                  <div className="cc-result-label">Application Decision</div>
                  <div className={`cc-result-status ${statusCls}`}>{statusLbl}</div>
                </div>
              </div>
              <div className="cc-result-details">
                {[
                  ["Product",        applyResult.productName],
                  ["Card Type",      `${applyResult.cardFamily || ""} - ${applyResult.networkBrand || ""}`],
                  ["Decision",       applyResult.decisionReason],
                  applyResult.approvedLimit > 0 && ["Approved Limit", fmt(applyResult.approvedLimit)],
                  applyResult.appliedAt && ["Applied At", new Date(applyResult.appliedAt).toLocaleString("en-IN")],
                ].filter(Boolean).map(([lbl, val]) => (
                  <div key={lbl} className="cc-result-cell">
                    <div className="cc-result-cell-lbl">{lbl}</div>
                    <div className="cc-result-cell-val">{val}</div>
                  </div>
                ))}
              </div>
              {applyResult.status === "REJECTED" && (
                <div className="cc-result-tip">
                  Tip: Your application was rejected due to eligibility criteria. Consider a Debit or Prepaid card which requires no credit check, or improve your credit profile and reapply.
                </div>
              )}
            </div>
          );
        })()}

        {issuedCards.length > 0 ? (
          <div className="cc-issued-grid">
            {issuedCards.map(card => {
              const isExpanded = expandedCardId === card.cardId;
              const isBlockCfm = blockConfirmId === card.cardId;
              const msg = cardActionMsg[card.cardId];
              const statusCls = card.status === "ACTIVE" ? "cc-issued-status--active" : card.status === "BLOCKED" ? "cc-issued-status--blocked" : "cc-issued-status--inactive";
              const cardCls = card.status === "ACTIVE" ? "cc-issued-card--active" : card.status === "BLOCKED" ? "cc-issued-card--blocked" : "";
              const expiryStr = card.expiryMonth && card.expiryYear ? `${String(card.expiryMonth).padStart(2, "0")}/${String(card.expiryYear).slice(-2)}` : "--/--";
              return (
                <div key={card.cardId} className={`cc-issued-card ${cardCls}`}>
                  <div className="cc-issued-visual">
                    <BrandedCard
                      product={{ networkBrand: card.networkBrand, cardFamily: card.cardFamily, category: card.category, productName: card.productName }}
                      holderName={card.embossName || "CARDHOLDER"}
                      maskedNumber={card.cardNumberMasked || `•••• •••• •••• ${card.last4Digits || "----"}`}
                      expiry={expiryStr}
                    />
                  </div>
                  <div className="cc-issued-statusbar">
                    <div>
                      <div className="cc-issued-name">{card.productName || `${card.cardFamily} Card`}</div>
                      <div className="cc-issued-num">{card.last4Digits ? `•••• •••• •••• ${card.last4Digits}` : card.cardNumberMasked}</div>
                    </div>
                    <span className={`cc-issued-status ${statusCls}`}>
                      {card.status === "ACTIVE" ? "Active" : card.status === "BLOCKED" ? "Blocked" : "Inactive"}
                    </span>
                  </div>
                  {(card.creditLimit > 0 || card.availableLimit > 0) && (
                    <div className="cc-issued-limits">
                      <div className="cc-issued-limit"><div className="cc-issued-limit-lbl">Limit</div><div className="cc-issued-limit-val">{fmt(card.creditLimit)}</div></div>
                      <div className="cc-issued-limit"><div className="cc-issued-limit-lbl">Available</div><div className="cc-issued-limit-val">{fmt(card.availableLimit)}</div></div>
                      <div className="cc-issued-limit"><div className="cc-issued-limit-lbl">Used</div><div className="cc-issued-limit-val">{fmt(card.outstandingBalance)}</div></div>
                    </div>
                  )}
                  {msg && <div className={`cc-issued-msg cc-issued-msg--${msg.type}`}>{msg.text}</div>}
                  {isBlockCfm && (
                    <div className="cc-block-confirm">
                      <div className="cc-block-confirm-text">Block this card immediately? It will be disabled for all transactions.</div>
                      <button className="cc-block-confirm-yes" onClick={() => blockCardConfirmed(card.cardId)}>Confirm Block</button>
                      <button className="cc-block-confirm-no" onClick={() => setBlockConfirmId(null)}>Cancel</button>
                    </div>
                  )}
                  {card.status === "BLOCKED" && !isBlockCfm && (
                    <div style={{ padding: "10px 22px", background: "rgba(220,38,38,0.05)", borderBottom: "1px solid rgba(220,38,38,0.12)", fontSize: 12, color: "var(--cc-red)" }}>
                      Card blocked - contact support to restore access.
                    </div>
                  )}
                  <div className="cc-issued-actions">
                    {card.status === "INACTIVE" && (
                      <button className="cc-issued-btn cc-issued-btn--activate" onClick={() => activateCard(card.cardId)}>Activate Card</button>
                    )}
                    {card.status === "ACTIVE" && !isBlockCfm && (
                      <button className="cc-issued-btn cc-issued-btn--block" onClick={() => setBlockConfirmId(card.cardId)}>Block / Freeze</button>
                    )}
                    <button className="cc-issued-btn cc-issued-btn--ghost" onClick={() => setExpandedCardId(isExpanded ? null : card.cardId)}>
                      {isExpanded ? "Hide Details" : "Card Details"}
                    </button>
                  </div>
                  {isExpanded && (
                    <div className="cc-issued-expand">
                      <div className="cc-issued-expand-title">Card Details</div>
                      <div className="cc-detail-grid">
                        {[
                          ["Card Holder",  card.embossName],
                          ["Card Type",    `${card.cardFamily} - ${card.networkBrand}`],
                          ["Category",     card.category],
                          ["Virtual Card", card.virtualCard ? "Yes" : "No"],
                          ["Expiry",       expiryStr],
                          card.activatedAt && ["Activated", new Date(card.activatedAt).toLocaleDateString("en-IN")],
                          card.blockedAt   && ["Blocked On", new Date(card.blockedAt).toLocaleDateString("en-IN")],
                          card.creditLimit > 0        && ["Credit Limit",  fmt(card.creditLimit)],
                          card.availableLimit > 0     && ["Available",     fmt(card.availableLimit)],
                          card.outstandingBalance > 0 && ["Outstanding",   fmt(card.outstandingBalance)],
                        ].filter(Boolean).map(([lbl, val]) => (
                          <div key={lbl} className="cc-detail-cell">
                            <div className="cc-detail-lbl">{lbl}</div>
                            <div className="cc-detail-val">{val}</div>
                          </div>
                        ))}
                      </div>
                      <div className="cc-issued-expand-title" style={{ marginTop: 6 }}>Card Controls</div>
                      <div className="cc-detail-grid">
                        {[
                          { label: "Online Transactions", ok: card.status === "ACTIVE", status: card.status === "ACTIVE" ? "Enabled" : "Restricted" },
                          { label: "International Use",   ok: card.status === "ACTIVE", status: card.status === "ACTIVE" ? "Active"   : "Restricted" },
                          { label: "Contactless Pay",     ok: card.status === "ACTIVE", status: card.status === "ACTIVE" ? "On"       : "Off" },
                          { label: "Auto-Alerts",         ok: true,                     status: "Always On" },
                        ].map(ctrl => (
                          <div key={ctrl.label} className="cc-detail-cell" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                            <div className="cc-detail-val" style={{ fontSize: 12 }}>{ctrl.label}</div>
                            <span style={{ fontSize: 10, fontWeight: 700, color: ctrl.ok ? "var(--cc-green)" : "var(--cc-sub)", whiteSpace: "nowrap", marginLeft: 8 }}>{ctrl.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="cc-empty">
            <div className="cc-empty-icon">💳</div>
            <div className="cc-empty-title">No cards issued yet</div>
            <div className="cc-empty-sub">Apply for a card using the form below. Debit cards are approved instantly. Credit cards require a credit eligibility check.</div>
            <button className="cc-empty-btn" onClick={() => document.getElementById("cc-apply")?.scrollIntoView({ behavior: "smooth" })}>Apply for a Card</button>
          </div>
        )}

        {applications.length > 0 && (
          <>
            <div style={{ marginBottom: 16, marginTop: 40 }}>
              <div className="cc-section-eye">Application History</div>
              <h3 className="cc-section-title" style={{ fontSize: 18 }}>All Card Applications</h3>
            </div>
            <div className="cc-history-wrap">
              <div className="cc-history-head">
                {["Product", "Type", "Decision", "Reason", "Applied"].map(h => <div key={h} className="cc-history-head-cell">{h}</div>)}
              </div>
              {applications.map(app => (
                <div key={app.applicationId} className="cc-history-row">
                  <div className="cc-history-cell">{app.productName || "N/A"}</div>
                  <div className="cc-history-cell cc-history-cell--sub">{app.cardFamily || "N/A"}</div>
                  <div>
                    <span className={`cc-app-status cc-app-status--${(app.status || "pending").toLowerCase()}`}>{app.status}</span>
                  </div>
                  <div className="cc-history-cell cc-history-cell--sub" title={app.decisionReason}>{app.decisionReason || "N/A"}</div>
                  <div className="cc-history-cell cc-history-cell--sub">{app.appliedAt ? new Date(app.appliedAt).toLocaleDateString("en-IN") : "N/A"}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div id="cc-apply" className="cc-section cc-section--alt">
        <div className="cc-section-eye">Conversion</div>
        <h2 className="cc-section-title">Card Application</h2>
        <p className="cc-section-sub">Submit your card application. Debit and prepaid cards are approved instantly. Credit cards are subject to credit eligibility checks. Your name has been pre-filled from your Silverstone profile.</p>

        <div className="ff-form" style={{ maxWidth: 640 }}>
          <div className="ff-field">
            <label className="ff-label">Card Product <span className="ff-required">*</span></label>
            <select className="ff-select" value={applyForm.productId} onChange={e => setApplyForm(f => ({ ...f, productId: e.target.value }))}>
              <option value="">Select a card product</option>
              {products.map(p => <option key={p.productId} value={p.productId}>{p.productName} - {p.cardFamily} - {p.networkBrand}</option>)}
            </select>
            {products.find(p => String(p.productId) === String(applyForm.productId)) && (() => {
              const p = products.find(pr => String(pr.productId) === String(applyForm.productId));
              return (
                <div className="ff-product-preview">
                  <div className="ff-product-preview-name">{p.productName}</div>
                  <div className="ff-product-preview-meta">
                    {p.shortDescription}
                    Network: {p.networkBrand} - Family: {p.cardFamily} - Annual Fee: ₹{Number(p.annualFee || 0).toLocaleString("en-IN")}
                    {p.defaultCreditLimit && ` - Default Limit: INR${Number(p.defaultCreditLimit).toLocaleString("en-IN")}`}
                    {p.minCreditScore > 0 && ` Min Credit Score: ${p.minCreditScore}`}
                    {!p.creditCheckRequired && " - No credit check required"}
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="ff-field">
            <label className="ff-label">Name to Emboss <span className="ff-required">*</span></label>
            <input className="ff-input" value={applyForm.embossName} onChange={e => setApplyForm(f => ({ ...f, embossName: e.target.value }))} placeholder="Your full name as it should appear on the card" maxLength={26} style={{ textTransform: "uppercase" }} />
            <span className="ff-hint">Max 26 characters. Printed in uppercase. Pre-filled from your Silverstone profile.</span>
          </div>

          <div className="ff-field">
            <label className="ff-label">Linked Account <span className="ff-optional">(for debit / credit billing)</span></label>
            <select className="ff-select" value={applyForm.linkedAccountId} onChange={e => setApplyForm(f => ({ ...f, linkedAccountId: e.target.value }))}>
              <option value="">Select account</option>
              {accounts.map(a => <option key={a.accountId} value={a.accountId}>{a.accountType} - {a.accountNumber} - ₹{Number(a.balance || 0).toLocaleString("en-IN")}</option>)}
            </select>
          </div>

          <div className="ff-field">
            <label className="ff-label">Requested Credit Limit <span className="ff-optional">(credit cards only)</span></label>
            <div className="ff-amount-wrap">
              <div className="ff-amount-prefix">INR</div>
              <input className="ff-input" type="number" min="0" step="1000" value={applyForm.requestedLimit} onChange={e => setApplyForm(f => ({ ...f, requestedLimit: e.target.value }))} placeholder="Leave blank to use default limit" />
            </div>
          </div>

          <div className="ff-check-field">
            <input type="checkbox" id="card-virtual" checked={applyForm.virtualCard} onChange={e => setApplyForm(f => ({ ...f, virtualCard: e.target.checked }))} />
            <label className="ff-check-label" htmlFor="card-virtual">
              <strong>Request Virtual Card</strong> - receive a digital-only card for immediate online use. Physical card issued separately.
            </label>
          </div>

          <div className="ff-submit-row">
            <button className="ff-submit" onClick={applyForCard} disabled={applyMsg.startsWith("info:")}>
              {applyMsg.startsWith("info:") ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </div>
      </div>

      <div className="cc-section">
        <div className="cc-section-eye">PremierHub Benefits</div>
        <h2 className="cc-section-title">Card Perks and Privileges</h2>
        <p className="cc-section-sub">Silverstone cardholders enjoy exclusive benefits across travel, dining, and everyday spending.</p>
      </div>
      <div className="cc-mkt-grid">
        <div className="cc-mkt-card cc-mkt-card--dark">
          <p className="cc-mkt-tag">Zero Fee FX</p>
          <h3 className="cc-mkt-title">No foreign exchange markup on any transaction.</h3>
          <p className="cc-mkt-body">Silverstone Premier cards charge zero FX markup - spend internationally at mid-market rates every time.</p>
          <div className="cc-mkt-cta"><button onClick={() => navigate("/travel")}>Plan Travel</button></div>
        </div>
        <div className="cc-mkt-card">
          <p className="cc-mkt-tag">Points Accelerator</p>
          <h3 className="cc-mkt-title">3x reward points on dining and travel.</h3>
          <p className="cc-mkt-body">Your card earns triple points at restaurants and travel merchants, credited automatically to your Rewards hub.</p>
          <div className="cc-mkt-cta"><button onClick={() => navigate("/rewards")}>View Rewards</button></div>
        </div>
        <div className="cc-mkt-card">
          <p className="cc-mkt-tag">EMI Conversion</p>
          <h3 className="cc-mkt-title">Convert any purchase to easy installments.</h3>
          <p className="cc-mkt-body">Large purchases can be converted to 3-24 month EMI plans at competitive rates - no documentation required.</p>
          <div className="cc-mkt-cta"><button onClick={() => navigate("/loans")}>View Loans</button></div>
        </div>
      </div>

      <div className="cc-upgrade">
        <div>
          <div className="cc-upgrade-label">Silverstone Metal</div>
          <div className="cc-upgrade-title">Upgrade to Silverstone Platinum - unlimited lounge access, zero fees, 5x points.</div>
        </div>
        <div className="cc-upgrade-btns">
          <button className="cc-upgrade-btn" onClick={() => navigate(`/cards/${amexTrio[0]?.slug || ""}`)}>View Platinum</button>
          <button className="cc-upgrade-btn ghost" onClick={() => navigate("/rewards")}>My Rewards</button>
        </div>
      </div>

      <div className="cc-pulse-grid">
        <div className="cc-pulse-card">
          <div className="cc-pulse-tag">PremierHub Navigator</div>
          <div className="cc-pulse-title">Pay bills and transfers</div>
          <div className="cc-pulse-body">Use your card as a payment source for all scheduled and one-time bills.</div>
        </div>
        <div className="cc-pulse-card">
          <div className="cc-pulse-tag">PremierHub Navigator</div>
          <div className="cc-pulse-title">Redeem earned points</div>
          <div className="cc-pulse-body">Convert card spend into rewards points and redeem across 1,000+ partners.</div>
        </div>
        <div className="cc-pulse-card">
          <div className="cc-pulse-tag">PremierHub Navigator</div>
          <div className="cc-pulse-title">Travel with your card</div>
          <div className="cc-pulse-body">Book exclusive travel offers and earn 5x points on flights and hotels.</div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

