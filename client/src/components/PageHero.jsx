import { motion } from "framer-motion";

/**
 * PageHero — split-panel hero for all banking workspace pages.
 *
 * Props:
 *   eyebrow      string  — small label above title (e.g. "Card Workspace")
 *   title        string  — large headline
 *   subtitle     string  — body copy
 *   image        string  — URL of the right-panel image
 *   stats        array   — [{ value, label }]
 *   actions      node    — buttons/links rendered in the action row
 *   accentColor  string  — hex for accent lines (default #60a5fa)
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  stats = [],
  actions,
  accentColor = "#60a5fa",
}) {
  return (
    <div className="ph2-root">
      <style>{`
        .ph2-root {
          display: grid;
          grid-template-columns: 1fr 420px;
          min-height: 320px;
          background: #000;
          color: #fff;
          position: relative;
          overflow: hidden;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        @media (max-width: 900px) {
          .ph2-root { grid-template-columns: 1fr; }
          .ph2-img-panel { display: none; }
        }

        /* ── left copy panel ── */
        .ph2-copy {
          padding: 48px 52px 40px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          z-index: 1;
        }
        /* subtle left grid */
        .ph2-copy::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }
        .ph2-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.4);
          margin-bottom: 16px;
        }
        .ph2-eyebrow::before {
          content: '';
          width: 20px;
          height: 1px;
          background: var(--ph2-accent, #60a5fa);
        }
        .ph2-title {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: clamp(2rem, 3.5vw, 3.2rem);
          font-weight: 800;
          letter-spacing: -0.04em;
          line-height: 1.0;
          color: #fff;
          margin: 0 0 16px;
          max-width: 520px;
        }
        .ph2-subtitle {
          font-size: 14px;
          color: rgba(255,255,255,0.45);
          line-height: 1.8;
          max-width: 460px;
          margin: 0 0 32px;
        }

        /* stats row */
        .ph2-stats {
          display: flex;
          gap: 0;
          margin-bottom: 28px;
          padding-bottom: 24px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          flex-wrap: wrap;
        }
        .ph2-stat {
          flex: 1;
          min-width: 120px;
          padding-right: 24px;
        }
        .ph2-stat + .ph2-stat {
          padding-right: 24px;
          padding-left: 24px;
          border-left: 1px solid rgba(255,255,255,0.07);
        }
        .ph2-stat-val {
          font-size: 26px;
          font-weight: 300;
          color: #fff;
          letter-spacing: -0.03em;
          font-family: "Plus Jakarta Sans", sans-serif;
          line-height: 1;
          margin: 0 0 4px;
        }
        .ph2-stat-label {
          font-size: 11px;
          color: rgba(255,255,255,0.35);
          letter-spacing: 0.02em;
        }

        /* actions */
        .ph2-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .ph2-btn {
          padding: 9px 22px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          background: transparent;
          color: var(--ph2-accent, #60a5fa);
          border: 1.5px solid rgba(96,165,250,0.35);
          cursor: pointer;
          transition: all 0.18s ease;
          border-radius: 0;
        }
        .ph2-btn:hover {
          background: var(--ph2-accent, #60a5fa);
          color: #000;
          border-color: var(--ph2-accent, #60a5fa);
        }
        .ph2-btn-solid {
          background: #fff;
          color: #000;
          border-color: #fff;
        }
        .ph2-btn-solid:hover {
          background: rgba(255,255,255,0.88);
          color: #000;
        }

        /* ── right abstract wave panel ── */
        .ph2-img-panel {
          position: relative;
          overflow: hidden;
          background: #0a0a0a;
        }
        /* dark gradient fade from left */
        .ph2-img-panel::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, #000 0%, transparent 44%);
          z-index: 2;
          pointer-events: none;
        }
        /* wave shapes — sized to fill the whole panel */
        .ph2-wave {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 130%;
          height: 130%;
          border-radius: 42% 58% 56% 44% / 54% 45% 55% 46%;
          border: 1px solid rgba(255,255,255,0.22);
          transform: translate(-50%, -50%) rotate(22deg);
        }
        .ph2-wave::after {
          content: '';
          position: absolute;
          inset: 18px;
          border-radius: inherit;
          border: 1px solid rgba(255,255,255,0.18);
        }
        .ph2-wave-one   { width: 140%; height: 140%; }
        .ph2-wave-two   { width: 115%; height: 115%; transform: translate(-50%,-50%) rotate(42deg); }
        .ph2-wave-three { width: 92%;  height: 92%;  transform: translate(-50%,-50%) rotate(62deg); }

        /* accent bar top */
        .ph2-accent-bar {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, var(--ph2-accent, #60a5fa), transparent 70%);
        }

        /* light theme overrides */
        [data-pub-theme="light"] .ph2-root {
          background: #f0f2f5;
          color: #111;
          border-bottom-color: #dde0e5;
        }
        [data-pub-theme="light"] .ph2-copy::before {
          background-image:
            linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px);
        }
        [data-pub-theme="light"] .ph2-eyebrow { color: #777; }
        [data-pub-theme="light"] .ph2-title { color: #0a0a0a; }
        [data-pub-theme="light"] .ph2-subtitle { color: #555; }
        [data-pub-theme="light"] .ph2-stats { border-bottom-color: #dde0e5; }
        [data-pub-theme="light"] .ph2-stat + .ph2-stat { border-left-color: #dde0e5; }
        [data-pub-theme="light"] .ph2-stat-val { color: #111; }
        [data-pub-theme="light"] .ph2-stat-label { color: #777; }
        [data-pub-theme="light"] .ph2-btn {
          color: #1e40af;
          border-color: rgba(30,64,175,0.3);
        }
        [data-pub-theme="light"] .ph2-btn:hover {
          background: #1e40af;
          color: #fff;
          border-color: #1e40af;
        }
        [data-pub-theme="light"] .ph2-btn-solid { background: #111; color: #fff; border-color: #111; }
        /* light theme — wave panel switches to light abstract */
        [data-pub-theme="light"] .ph2-img-panel {
          background: #e8eaee;
        }
        [data-pub-theme="light"] .ph2-img-panel::before {
          background: linear-gradient(90deg, #f0f2f5 0%, transparent 44%);
        }
        [data-pub-theme="light"] .ph2-wave {
          border-color: rgba(0,0,0,0.12);
        }
        [data-pub-theme="light"] .ph2-wave::after {
          border-color: rgba(0,0,0,0.08);
        }
      `}</style>

      <div
        className="ph2-root"
        style={{ "--ph2-accent": accentColor }}
      >
        <div className="ph2-accent-bar" />

        {/* LEFT: copy */}
        <motion.div
          className="ph2-copy"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {eyebrow && <div className="ph2-eyebrow">{eyebrow}</div>}
          <h1 className="ph2-title">{title}</h1>
          {subtitle && <p className="ph2-subtitle">{subtitle}</p>}

          {stats.length > 0 && (
            <div className="ph2-stats">
              {stats.map((s, i) => (
                <div key={i} className="ph2-stat">
                  <p className="ph2-stat-val">{s.val ?? s.value}</p>
                  <p className="ph2-stat-label">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {actions && <div className="ph2-actions">{actions}</div>}
        </motion.div>

        {/* RIGHT: abstract wave art */}
        <motion.div
          className="ph2-img-panel"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <div className="ph2-wave ph2-wave-one" />
          <div className="ph2-wave ph2-wave-two" />
          <div className="ph2-wave ph2-wave-three" />
        </motion.div>
      </div>
    </div>
  );
}
