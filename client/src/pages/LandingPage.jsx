import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import Footer from "../components/Footer";
import ThemeToggle from "../components/ThemeToggle";
import { navLinks, topLinks } from "../data/siteContent";

/* ─── Animated counter hook ─── */
function useCounter(target, duration = 1800, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return value;
}

/* ─── Section fade-in wrapper ─── */
function Reveal({ children, delay = 0, direction = "up", className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const variants = {
    hidden: {
      opacity: 0,
      y: direction === "up" ? 40 : direction === "down" ? -40 : 0,
      x: direction === "left" ? 40 : direction === "right" ? -40 : 0,
    },
    visible: { opacity: 1, y: 0, x: 0 },
  };
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={variants}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Stats item with counter ─── */
function StatItem({ value, suffix = "", label, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const count = useCounter(value, 1600, inView);
  return (
    <div ref={ref} style={{ textAlign: "center" }}>
      <motion.p
        className="lp-stat-num"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay }}
      >
        {count.toLocaleString()}{suffix}
      </motion.p>
      <p className="lp-stat-label">{label}</p>
    </div>
  );
}

/* ─── Marquee ticker ─── */
function Ticker() {
  const items = [
    "Secure Digital Banking",
    "Global Transfers",
    "Zero-Liability Protection",
    "Smart Card Controls",
    "AI Fraud Detection",
    "Premium Rewards",
    "Instant Settlements",
    "42 Countries Supported",
  ];
  return (
    <div className="lp-ticker-wrap">
      <motion.div
        className="lp-ticker-track"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 24, ease: "linear", repeat: Infinity }}
      >
        {[...items, ...items].map((item, i) => (
          <span key={i} className="lp-ticker-item">
            {item} <span className="lp-ticker-dot">◆</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width={28} height={28}>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    ),
    title: "Smart Cards",
    desc: "Tap, dip, or digital — spend across 190+ countries with real-time alerts and zero-liability protection.",
    path: "/cards",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width={28} height={28}>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
    title: "Investments & SIP",
    desc: "Build wealth systematically with automated SIPs, portfolio tracking, and market-linked returns.",
    path: "/investments",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width={28} height={28}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    title: "Security First",
    desc: "256-bit encryption, AI-powered fraud detection, and biometric login for every session.",
    path: "/login",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width={28} height={28}>
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    title: "Global Payments",
    desc: "Domestic NEFT/RTGS and cross-border SWIFT transfers with live FX rates and settlement tracking.",
    path: "/payments",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width={28} height={28}>
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    title: "Loans & Credit",
    desc: "Home, personal, and business loans tailored to your credit profile with transparent EMI planning.",
    path: "/loans",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width={28} height={28}>
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    title: "Rewards & Loyalty",
    desc: "Earn points on every spend, redeem for cashback, travel credits, or exclusive partner benefits.",
    path: "/rewards",
  },
];

const steps = [
  { number: "01", title: "Open Your Account", desc: "Complete a guided registration in minutes. Upload documents, verify identity, and get approved." },
  { number: "02", title: "Configure Your Workspace", desc: "Choose your card tier, set savings goals, enable SIPs, and connect your payment preferences." },
  { number: "03", title: "Bank Without Boundaries", desc: "Transact globally, earn rewards, monitor investments, and access premium banking from anywhere." },
];

const testimonials = [
  { quote: "Silverstone transformed how I manage money across borders. The card controls alone are worth it.", name: "Priya M.", role: "Business Owner" },
  { quote: "The investment dashboard is clean and the SIP automation is seamless. Best banking experience I've had.", name: "Arjun K.", role: "Software Engineer" },
  { quote: "Zero-hassle payments, real-time alerts, and excellent support. Switched and never looked back.", name: "Meera S.", role: "Consultant" },
];

export default function LandingPage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <div className="lp-shell">
      <style>{`
        .lp-shell { background: #0d0f14; color: #fff; font-family: inherit; }

        /* ── market bar ── */
        .lp-topbar {
          background: #080a0f; border-bottom: 1px solid rgba(255,255,255,0.06);
          display: flex; justify-content: space-between; align-items: center;
          padding: 0 38px; height: 36px; font-size: 9px; font-weight: 800;
          text-transform: uppercase; letter-spacing: 0.32em; color: #949494;
        }
        .lp-topbar a { color: #949494; text-decoration: none; margin-right: 24px; transition: color 0.2s; }
        .lp-topbar a:hover { color: #fff; }
        .lp-topbar-right { display: flex; align-items: center; gap: 24px; }
        .lp-topbar-right span { color: #666; }
        .lp-topbar-right span::before {
          content: ''; width: 5px; height: 5px; background: #b5e0b3;
          border-radius: 999px; display: inline-block; margin-right: 8px; vertical-align: middle;
        }

        /* ── navbar (matches Home main-nav) ── */
        .lp-nav {
          position: sticky; top: 0; z-index: 999;
          background: rgba(13,15,20,0.96); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
          display: flex; align-items: center; justify-content: space-between;
          padding: 18px 38px;
          transition: background 0.3s ease, box-shadow 0.3s ease;
          box-shadow: 0 1px 16px rgba(0,0,0,0.4);
        }
        .lp-brand { 
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 2rem; font-weight: 800; letter-spacing: 0.38em; color: #fff; 
          text-decoration: none;
        }
        .lp-nav-links { display: flex; gap: 28px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.22em; }
        .lp-nav-links a { 
          color: rgba(255,255,255,0.5); text-decoration: none;
          transition: color 0.2s;
        }
        .lp-nav-links a:hover { color: #fff; }
        .lp-nav-actions { display: flex; gap: 12px; align-items: center; }
        .lp-btn-outline {
          padding: 8px 20px; font-size: 13px; font-weight: 500; border: 1px solid rgba(255,255,255,0.2);
          color: rgba(255,255,255,0.65); background: transparent; cursor: pointer; transition: all 0.2s;
          text-decoration: none;
        }
        .lp-btn-outline:hover { border-color: rgba(255,255,255,0.5); color: #fff; }
        .lp-btn-solid {
          padding: 8px 20px; font-size: 13px; font-weight: 700; background: rgba(255,255,255,0.92);
          color: #0d0f14; border: 1px solid rgba(255,255,255,0.92); cursor: pointer; transition: all 0.2s;
          text-decoration: none;
        }
        .lp-btn-solid:hover { background: #fff; }
        .lp-btn-get-started {
          padding: 8px 22px; font-size: 13px; font-weight: 700;
          background: #60a5fa; color: #000; border: 1px solid #60a5fa;
          cursor: pointer; transition: all 0.2s; text-decoration: none;
          letter-spacing: 0.04em;
        }
        .lp-btn-get-started:hover { background: #93c5fd; border-color: #93c5fd; }

        /* ── hero ── */
        .lp-hero {
          position: relative; min-height: 100vh; overflow: hidden;
          display: flex; flex-direction: column; justify-content: center;
        }
        .lp-hero-bg {
          position: absolute; inset: 0; z-index: 0;
          background-image: url('https://images.unsplash.com/photo-1486325212027-8081e485255e?auto=format&fit=crop&w=1800&q=70');
          background-size: cover; background-position: center;
          filter: brightness(0.18);
        }
        .lp-hero-grid {
          position: absolute; inset: 0; z-index: 1;
          background-image:
            linear-gradient(rgba(96,165,250,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96,165,250,0.03) 1px, transparent 1px);
          background-size: 48px 48px;
        }
        .lp-hero-glow {
          position: absolute; width: 600px; height: 600px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(96,165,250,0.12) 0%, transparent 70%);
          top: 50%; left: 50%; transform: translate(-50%, -50%);
          pointer-events: none; z-index: 1;
        }
        .lp-hero-content {
          position: relative; z-index: 2;
          max-width: 1280px; margin: 0 auto; padding: 0 48px;
          display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center;
          width: 100%;
        }
        .lp-hero-eyebrow {
          display: inline-block; border: 1px solid rgba(96,165,250,0.35);
          color: #60a5fa; font-size: 10px; font-weight: 700; letter-spacing: 0.2em;
          padding: 5px 14px; text-transform: uppercase; margin-bottom: 28px;
        }
        .lp-hero-h1 {
          font-size: clamp(2.8rem, 5vw, 4.8rem);
          font-weight: 800; letter-spacing: -0.05em; line-height: 1.02;
          color: #fff; margin: 0 0 24px;
        }
        .lp-hero-h1 em { font-style: normal; color: #60a5fa; }
        .lp-hero-sub {
          font-size: 16px; color: rgba(255,255,255,0.5); line-height: 1.8;
          max-width: 480px; margin: 0 0 40px;
        }
        .lp-hero-actions { display: flex; gap: 16px; flex-wrap: wrap; }
        .lp-hero-cta-primary {
          padding: 14px 32px; font-size: 14px; font-weight: 700;
          background: #fff; color: #000; text-decoration: none; transition: all 0.2s;
          border: 1px solid #fff;
        }
        .lp-hero-cta-primary:hover { background: rgba(255,255,255,0.88); }
        .lp-hero-cta-secondary {
          padding: 14px 32px; font-size: 14px; font-weight: 500;
          border: 1px solid rgba(255,255,255,0.22); color: rgba(255,255,255,0.7);
          text-decoration: none; transition: all 0.2s;
        }
        .lp-hero-cta-secondary:hover { border-color: #fff; color: #fff; }

        /* hero right visual */
        .lp-hero-visual {
          position: relative;
        }
        .lp-card-mockup {
          background: linear-gradient(135deg, #111827 0%, #1e293b 100%);
          border: 1px solid rgba(255,255,255,0.1);
          padding: 32px 28px; position: relative; overflow: hidden;
        }
        .lp-card-mockup::before {
          content: ''; position: absolute; top: -40%; right: -20%;
          width: 200px; height: 200px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(96,165,250,0.15) 0%, transparent 70%);
        }
        .lp-card-chip { width: 36px; height: 28px; background: linear-gradient(135deg, #d4a843, #f5c842); margin-bottom: 20px; }
        .lp-card-number { font-size: 14px; letter-spacing: 0.2em; color: rgba(255,255,255,0.6); margin-bottom: 24px; font-family: monospace; }
        .lp-card-footer { display: flex; justify-content: space-between; align-items: flex-end; }
        .lp-card-name { font-size: 11px; letter-spacing: 0.14em; color: rgba(255,255,255,0.5); text-transform: uppercase; }
        .lp-card-logo { font-size: 10px; font-weight: 800; letter-spacing: 0.1em; color: rgba(255,255,255,0.7); }
        .lp-card-accent { font-size: 22px; font-weight: 300; letter-spacing: -0.04em; color: #fff; margin-bottom: 6px; }

        .lp-floating-badge {
          position: absolute; background: #0d1220; border: 1px solid rgba(255,255,255,0.1);
          padding: 12px 16px; display: flex; align-items: center; gap: 12px;
        }
        .lp-badge-dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; flex-shrink: 0; }
        .lp-badge-label { font-size: 12px; color: rgba(255,255,255,0.7); }
        .lp-badge-val { font-size: 13px; font-weight: 700; color: #fff; }
        .lp-badge-1 { bottom: -20px; left: -20px; }
        .lp-badge-2 { top: -20px; right: -20px; }

        /* ── ticker ── */
        .lp-ticker-wrap {
          overflow: hidden; background: #0a0c12; border-top: 1px solid rgba(255,255,255,0.06);
          border-bottom: 1px solid rgba(255,255,255,0.06); padding: 14px 0; white-space: nowrap;
        }
        .lp-ticker-track { display: inline-flex; }
        .lp-ticker-item {
          font-size: 12px; letter-spacing: 0.1em; color: rgba(255,255,255,0.4);
          text-transform: uppercase; padding: 0 28px;
        }
        .lp-ticker-dot { color: #60a5fa; margin-left: 4px; }

        /* ── stats ── */
        .lp-stats-section {
          max-width: 1280px; margin: 0 auto; padding: 80px 48px;
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 0;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .lp-stat-num {
          font-size: clamp(2.2rem, 4vw, 3.8rem); font-weight: 300;
          color: #fff; letter-spacing: -0.04em; margin: 0 0 8px; line-height: 1;
        }
        .lp-stat-label { font-size: 13px; color: rgba(255,255,255,0.4); line-height: 1.6; }
        .lp-stats-divider { border-left: 1px solid rgba(255,255,255,0.06); }

        /* ── section intro ── */
        .lp-section { max-width: 1280px; margin: 0 auto; padding: 0 48px; }
        .lp-section-label {
          font-size: 10px; font-weight: 700; letter-spacing: 0.2em;
          text-transform: uppercase; color: #60a5fa; margin: 0 0 16px;
        }
        .lp-section-h2 {
          font-size: clamp(1.8rem, 3vw, 2.8rem); font-weight: 700;
          letter-spacing: -0.04em; color: #fff; margin: 0 0 12px; max-width: 640px;
        }
        .lp-section-sub {
          font-size: 15px; color: rgba(255,255,255,0.4); line-height: 1.8; max-width: 560px;
        }

        /* ── features grid ── */
        .lp-features-wrap { padding: 80px 0; }
        .lp-features-intro { margin-bottom: 56px; }
        .lp-features-grid {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 0;
          border: 1px solid rgba(255,255,255,0.07);
        }
        .lp-feature-card {
          padding: 40px 32px; border-right: 1px solid rgba(255,255,255,0.07);
          border-bottom: 1px solid rgba(255,255,255,0.07); transition: background 0.3s;
          position: relative; overflow: hidden;
        }
        .lp-feature-card:nth-child(3n) { border-right: none; }
        .lp-feature-card:nth-last-child(-n+3) { border-bottom: none; }
        .lp-feature-card::before {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(96,165,250,0.04) 0%, transparent 60%);
          opacity: 0; transition: opacity 0.3s;
        }
        .lp-feature-card:hover::before { opacity: 1; }
        .lp-feature-icon {
          width: 52px; height: 52px; border: 1px solid rgba(255,255,255,0.1);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 24px; color: #60a5fa;
        }
        .lp-feature-title { font-size: 16px; font-weight: 700; color: #fff; margin: 0 0 12px; }
        .lp-feature-desc { font-size: 14px; color: rgba(255,255,255,0.45); line-height: 1.7; margin: 0 0 20px; }
        .lp-feature-link {
          font-size: 12px; font-weight: 700; color: #60a5fa; letter-spacing: 0.08em;
          text-transform: uppercase; text-decoration: none; transition: opacity 0.2s;
        }
        .lp-feature-link:hover { opacity: 0.7; }

        /* ── how it works ── */
        .lp-steps-wrap { padding: 80px 0; background: #0a0c12; }
        .lp-steps-grid {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 0;
          margin-top: 56px; position: relative;
        }
        .lp-steps-grid::before {
          content: ''; position: absolute; top: 28px; left: 16.5%; right: 16.5%;
          height: 1px; background: linear-gradient(90deg, transparent, rgba(96,165,250,0.3), rgba(96,165,250,0.3), transparent);
          z-index: 0;
        }
        .lp-step {
          padding: 0 32px; position: relative; z-index: 1;
        }
        .lp-step-num {
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          color: #60a5fa; margin: 0 0 20px;
          display: flex; align-items: center; gap: 12px;
        }
        .lp-step-num::before {
          content: ''; width: 8px; height: 8px; border-radius: 50%;
          background: #60a5fa; flex-shrink: 0;
          box-shadow: 0 0 12px rgba(96,165,250,0.6);
        }
        .lp-step-title { font-size: 18px; font-weight: 700; color: #fff; margin: 0 0 12px; }
        .lp-step-desc { font-size: 14px; color: rgba(255,255,255,0.4); line-height: 1.7; }

        /* ── visual break section ── */
        .lp-vis-section {
          position: relative; height: 440px; overflow: hidden;
          display: flex; align-items: center;
        }
        .lp-vis-bg {
          position: absolute; inset: 0;
          background-image: url('https://images.unsplash.com/photo-1557683311-eac922347aa1?auto=format&fit=crop&w=1800&q=70');
          background-size: cover; background-position: center;
          filter: brightness(0.15);
        }
        .lp-vis-content {
          position: relative; z-index: 1;
          max-width: 1280px; margin: 0 auto; padding: 0 48px;
          display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center;
          width: 100%;
        }
        .lp-vis-h2 {
          font-size: clamp(1.8rem, 3vw, 3rem); font-weight: 700;
          letter-spacing: -0.04em; color: #fff; margin: 0 0 24px; line-height: 1.1;
        }
        .lp-vis-p { font-size: 15px; color: rgba(255,255,255,0.5); line-height: 1.8; margin: 0 0 32px; }
        .lp-vis-stats { display: flex; gap: 40px; }
        .lp-vis-stat-v { font-size: 28px; font-weight: 300; color: #fff; }
        .lp-vis-stat-l { font-size: 12px; color: rgba(255,255,255,0.35); margin-top: 4px; }

        /* ── testimonials ── */
        .lp-testimonials-wrap { padding: 80px 0; }
        .lp-testimonials-grid {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 0;
          margin-top: 56px; border: 1px solid rgba(255,255,255,0.07);
        }
        .lp-testimonial {
          padding: 40px 32px; border-right: 1px solid rgba(255,255,255,0.07);
          position: relative;
        }
        .lp-testimonial:last-child { border-right: none; }
        .lp-testimonial-quote {
          font-size: 15px; color: rgba(255,255,255,0.65); line-height: 1.7;
          font-style: italic; margin: 0 0 28px;
        }
        .lp-testimonial-quote::before { content: '"'; }
        .lp-testimonial-quote::after { content: '"'; }
        .lp-testimonial-name { font-size: 14px; font-weight: 700; color: #fff; }
        .lp-testimonial-role { font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 4px; }
        .lp-testimonial-line {
          width: 32px; height: 2px; background: #60a5fa; margin-bottom: 20px;
        }

        /* ── CTA banner ── */
        .lp-cta-wrap {
          background: #0a0c12; border-top: 1px solid rgba(255,255,255,0.06);
          padding: 80px 48px; text-align: center;
        }
        .lp-cta-eyebrow {
          font-size: 10px; font-weight: 700; letter-spacing: 0.2em; color: #60a5fa;
          text-transform: uppercase; margin: 0 0 20px;
        }
        .lp-cta-h2 {
          font-size: clamp(2rem, 4vw, 3.5rem); font-weight: 700;
          letter-spacing: -0.04em; color: #fff; margin: 0 0 16px; line-height: 1.1;
        }
        .lp-cta-sub { font-size: 15px; color: rgba(255,255,255,0.4); margin: 0 0 40px; }
        .lp-cta-actions { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }

        /* ── responsive ── */
        @media (max-width: 960px) {
          .lp-hero-content, .lp-vis-content { grid-template-columns: 1fr; gap: 48px; }
          .lp-hero-visual { display: none; }
          .lp-stats-section { grid-template-columns: repeat(2, 1fr); }
          .lp-features-grid { grid-template-columns: 1fr 1fr; }
          .lp-feature-card:nth-child(2n) { border-right: none; }
          .lp-steps-grid { grid-template-columns: 1fr; }
          .lp-steps-grid::before { display: none; }
          .lp-testimonials-grid { grid-template-columns: 1fr; }
          .lp-testimonial { border-right: none; border-bottom: 1px solid rgba(255,255,255,0.07); }
          .lp-topbar, .lp-nav { padding: 0 24px; }
          .lp-section { padding: 0 24px; }
          .lp-hero-content { padding: 0 24px; }
        }
        @media (max-width: 600px) {
          .lp-stats-section { grid-template-columns: 1fr 1fr; padding: 48px 24px; }
          .lp-features-grid { grid-template-columns: 1fr; }
          .lp-feature-card { border-right: none; }
          .lp-nav-links { display: none; }
        }
      `}</style>

      {/* ── TOP BAR ── */}
      <div className="lp-topbar">
        <div>
          {topLinks.map((item) => (
            <Link key={item.path} to={item.path}>{item.label}</Link>
          ))}
        </div>
        <div className="lp-topbar-right">
          <span>NYSE +0.42%</span>
          <Link to="/login">Institutional Login</Link>
          <Link to="/admin-login" style={{ color: "rgba(255,255,255,0.3)" }}>Portal Admin</Link>
        </div>
      </div>

      {/* ── NAV ── */}
      <nav className="lp-nav">
        <Link to="/" className="lp-brand">SILVERSTONE</Link>
        <div className="lp-nav-links">
          {navLinks.map((item) => (
            <Link key={item.path} to={item.path}>{item.label}</Link>
          ))}
        </div>
        <div className="lp-nav-actions">
          <ThemeToggle />
          <Link to="/" className="lp-btn-get-started">Get Started</Link>
          <Link to="/login" className="lp-btn-outline">Login</Link>
          <Link to="/register" className="lp-btn-solid">Open Account</Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="lp-hero" ref={heroRef}>
        <motion.div className="lp-hero-bg" style={{ y: heroY }} />
        <div className="lp-hero-grid" />
        <div className="lp-hero-glow" />
        <motion.div className="lp-hero-content" style={{ opacity: heroOpacity }}>
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="lp-hero-eyebrow" style={{ color: 'white' }}>Next-Generation Banking</div>
                <h1 className="lp-hero-h1" style={{ color: 'white' }}>
                Banking Beyond<br /><em style={{ color: 'white' }}>Boundaries</em>
                </h1>
                <p className="lp-hero-sub" style={{ color: 'white' }}>
                A premium digital banking platform combining secure access, global payments, investment automation, and advisory-led wealth tools — all in one unified experience.
                </p>
            </motion.div>
          </div>

          <motion.div
            className="lp-hero-visual"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="lp-card-mockup">
              <div className="lp-card-chip" />
              <div className="lp-card-number">•••• •••• •••• 4291</div>
              <p className="lp-card-accent">$18,420.00</p>
              <div className="lp-card-footer">
                <div>
                  <div className="lp-card-name">Silverstone Premier</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>Expires 04/29</div>
                </div>
                <div className="lp-card-logo">SILVERSTONE</div>
              </div>
            </div>

            <motion.div
              className="lp-floating-badge lp-badge-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <div className="lp-badge-dot" />
              <div>
                <div className="lp-badge-label">Last Transfer</div>
                <div className="lp-badge-val">+$2,400.00</div>
              </div>
            </motion.div>

            <motion.div
              className="lp-floating-badge lp-badge-2"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            >
              <div className="lp-badge-dot" style={{ background: "#60a5fa" }} />
              <div>
                <div className="lp-badge-label">Rewards Points</div>
                <div className="lp-badge-val">12,840 pts</div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── TICKER ── */}
      <Ticker />

      {/* ── STATS ── */}
      <div className="lp-stats-section">
        <StatItem value={18} suffix="B+" label="Client deposits managed across personal and business accounts" delay={0} />
        <div className="lp-stats-divider">
          <StatItem value={42} suffix="+" label="Countries supported across cards, forex, and digital access" delay={0.15} />
        </div>
        <div className="lp-stats-divider">
          <StatItem value={190} suffix="+" label="Countries for global card acceptance and payments" delay={0.3} />
        </div>
        <div className="lp-stats-divider">
          <StatItem value={99} suffix=".9%" label="Uptime SLA with 24/7 client support and monitoring" delay={0.45} />
        </div>
      </div>

      {/* ── FEATURES ── */}
      <div className="lp-features-wrap">
        <div className="lp-section lp-features-intro">
          <Reveal>
            <p className="lp-section-label">Platform Features</p>
            <h2 className="lp-section-h2">Everything in banking, unified in one platform.</h2>
            <p className="lp-section-sub">From everyday transactions to complex investments — Silverstone handles it all with institutional precision and consumer simplicity.</p>
          </Reveal>
        </div>
        <div className="lp-section">
          <div className="lp-features-grid">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08} direction="up">
                <div className="lp-feature-card">
                  <div className="lp-feature-icon">{f.icon}</div>
                  <h3 className="lp-feature-title">{f.title}</h3>
                  <p className="lp-feature-desc">{f.desc}</p>
                  <Link to={f.path} className="lp-feature-link">GET STARTED</Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* ── VISUAL BREAK ── */}
      <div className="lp-vis-section">
        <div className="lp-vis-bg" />
        <div className="lp-vis-content">
          <Reveal direction="right">
            <p className="lp-section-label">Why Silverstone</p>
            <h2 className="lp-vis-h2">Banking designed for the way you actually live.</h2>
            <p className="lp-vis-p">
              We built a platform where every feature — payments, cards, investments, travel, insurance — works together. No silos. No switching between apps.
            </p>
            <div className="lp-vis-stats">
              <div>
                <div className="lp-vis-stat-v">$0</div>
                <div className="lp-vis-stat-l">Monthly fees</div>
              </div>
              <div>
                <div className="lp-vis-stat-v">256-bit</div>
                <div className="lp-vis-stat-l">Encryption</div>
              </div>
              <div>
                <div className="lp-vis-stat-v">24/7</div>
                <div className="lp-vis-stat-l">Support</div>
              </div>
            </div>
          </Reveal>
          <Reveal direction="left" delay={0.15}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {["FDIC insured up to $250,000", "Zero-liability fraud protection", "Real-time transaction monitoring", "Biometric login and 2FA"].map((item) => (
                <div key={item} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)" }}>
                  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>{item}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <div className="lp-steps-wrap">
        <div className="lp-section">
          <Reveal>
            <p className="lp-section-label">How It Works</p>
            <h2 className="lp-section-h2">Start banking smarter in three steps.</h2>
          </Reveal>
          <div className="lp-steps-grid">
            {steps.map((step, i) => (
              <Reveal key={step.number} delay={i * 0.15} direction="up">
                <div className="lp-step">
                  <div className="lp-step-num">{step.number}</div>
                  <h3 className="lp-step-title">{step.title}</h3>
                  <p className="lp-step-desc">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* ── TESTIMONIALS ── */}
      <div className="lp-testimonials-wrap">
        <div className="lp-section">
          <Reveal>
            <p className="lp-section-label">Client Stories</p>
            <h2 className="lp-section-h2">Trusted by hundreds of satisfied clients.</h2>
          </Reveal>
          <div className="lp-testimonials-grid">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.1} direction="up">
                <div className="lp-testimonial">
                  <div className="lp-testimonial-line" />
                  <p className="lp-testimonial-quote">{t.quote}</p>
                  <div className="lp-testimonial-name">{t.name}</div>
                  <div className="lp-testimonial-role">{t.role}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* ── CTA BANNER ── */}
      <Reveal>
        <div className="lp-cta-wrap">
          <p className="lp-cta-eyebrow">Get Started Today</p>
          <h2 className="lp-cta-h2">One account. Every financial tool you need.</h2>
          <p className="lp-cta-sub">Join Silverstone and experience institutional-grade banking built for individuals and businesses alike.</p>
          <div className="lp-cta-actions">
            <Link to="/register" className="lp-hero-cta-primary">Open Free Account</Link>
            <Link to="/login" className="lp-hero-cta-secondary">Sign In</Link>
          </div>
        </div>
      </Reveal>

      <Footer />
    </div>
  );
}
