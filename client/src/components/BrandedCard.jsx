/**
 * BrandedCard.jsx — Ultra-realistic credit/debit card UI component
 *
 * Layout follows 2025 industry standards:
 *   Top-left:   Silverstone Bank wordmark + card type sub-label
 *   Top-right:  Amex logo only (Amex positioning standard)
 *   Mid-left:   EMV chip + NFC contactless symbol
 *   Center:     Racing track abstract mark (Silverstone brand identity)
 *   Lower:      Card number in OCR-B / monospace font
 *   Bottom-left: Cardholder name + "VALID THRU" label
 *   Bottom-right: Network logo (Visa / Mastercard / Discover / Amex for non-amex-top cards)
 *
 * Metal rules: Amex = brushed metal. Other = premium matte plastic.
 */

import { getCardTheme, normalizeNetworkBrand } from "../services/cardVisuals";

/* ── EMV Chip SVG — gold contact pad pattern ── */
function ChipSVG({ className = "" }) {
  return (
    <svg
      viewBox="0 0 54 38"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="chip-base" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8cb6c" />
          <stop offset="35%" stopColor="#f7e08a" />
          <stop offset="60%" stopColor="#d4a520" />
          <stop offset="100%" stopColor="#c49a15" />
        </linearGradient>
        <linearGradient id="chip-shine" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.08)" />
        </linearGradient>
      </defs>
      {/* Chip base */}
      <rect x="0.5" y="0.5" width="53" height="37" rx="5" fill="url(#chip-base)" stroke="rgba(160,120,0,0.5)" strokeWidth="0.5" />
      {/* Contact pad lines - horizontal */}
      <line x1="0.5" y1="12.5" x2="53.5" y2="12.5" stroke="rgba(150,110,0,0.45)" strokeWidth="0.8" />
      <line x1="0.5" y1="25.5" x2="53.5" y2="25.5" stroke="rgba(150,110,0,0.45)" strokeWidth="0.8" />
      {/* Contact pad lines - vertical */}
      <line x1="17.5" y1="0.5" x2="17.5" y2="37.5" stroke="rgba(150,110,0,0.45)" strokeWidth="0.8" />
      <line x1="36.5" y1="0.5" x2="36.5" y2="37.5" stroke="rgba(150,110,0,0.45)" strokeWidth="0.8" />
      {/* Center microprocessor */}
      <rect x="18" y="13" width="18" height="12" rx="2" fill="rgba(160,120,10,0.7)" />
      <rect x="21" y="15.5" width="12" height="7" rx="1" fill="rgba(100,70,0,0.55)" />
      {/* Shine overlay */}
      <rect x="0.5" y="0.5" width="53" height="37" rx="5" fill="url(#chip-shine)" />
    </svg>
  );
}

/* ── NFC contactless wave symbol ── */
function NFCWaves({ color = "currentColor", opacity = 0.6 }) {
  return (
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style={{ width: 18, height: 18, display: "block" }}>
      <path d="M12 4.5C7.03 4.5 3 8.53 3 13.5" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity={opacity * 0.45} />
      <path d="M12 7.5C8.686 7.5 6 10.186 6 13.5" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity={opacity * 0.65} />
      <path d="M12 10.5c-1.657 0-3 1.343-3 3" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity={opacity} />
      <circle cx="12" cy="13.5" r="1.2" fill={color} opacity={opacity} />
    </svg>
  );
}

/* ── Silverstone racing track abstract mark ── */
function SilverstoneTrackMark({ color = "currentColor" }) {
  return (
    <svg viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style={{ width: "100%", height: "100%" }}>
      {/* Outer track */}
      <path d="M50 60 Q80 30, 110 30 Q140 30, 170 60 Q190 90, 190 120 Q190 155, 165 168 Q140 180, 110 178 Q80 175, 55 162 Q30 145, 30 115 Q30 85, 50 60Z" fill="none" stroke={color} strokeOpacity="0.13" strokeWidth="2" />
      {/* Middle track */}
      <path d="M60 70 Q85 44, 110 42 Q135 40, 160 68 Q178 94, 178 122 Q178 152, 155 163 Q133 172, 110 170 Q87 168, 65 155 Q44 140, 44 112 Q44 85, 60 70Z" fill="none" stroke={color} strokeOpacity="0.22" strokeWidth="2.2" />
      {/* Inner racing line */}
      <path d="M72 82 Q92 58, 110 56 Q130 54, 148 78 Q164 100, 164 124 Q164 148, 144 157 Q126 165, 110 163 Q94 161, 77 148 Q60 133, 60 112 Q60 93, 72 82Z" fill="none" stroke={color} strokeOpacity="0.3" strokeWidth="1.8" />
      {/* Apex markers */}
      <circle cx="110" cy="30" r="2.8" fill={color} fillOpacity="0.28" />
      <circle cx="190" cy="120" r="2.8" fill={color} fillOpacity="0.28" />
      <circle cx="110" cy="178" r="2.8" fill={color} fillOpacity="0.28" />
      <circle cx="30" cy="115" r="2.8" fill={color} fillOpacity="0.28" />
      {/* Speed line accent */}
      <path d="M110 42 Q128 70, 128 124 Q128 158, 110 170" fill="none" stroke={color} strokeOpacity="0.12" strokeWidth="1" strokeDasharray="3 5" strokeLinecap="round" />
    </svg>
  );
}

/* ── Visa logo SVG (inline, no external dependency) ── */
function VisaLogo({ light = false }) {
  const color = light ? "#fff" : "#1A1F71";
  return (
    <svg viewBox="0 0 120 38" xmlns="http://www.w3.org/2000/svg" style={{ height: 26, display: "block" }} aria-label="Visa">
      <text x="0" y="30" fontFamily="Arial Black,Arial,sans-serif" fontWeight="900" fontSize="38" fill={color} letterSpacing="-1">VISA</text>
    </svg>
  );
}

/* ── Mastercard logo SVG ── */
function MastercardLogo() {
  return (
    <svg viewBox="0 0 60 38" xmlns="http://www.w3.org/2000/svg" style={{ height: 30, display: "block" }} aria-label="Mastercard">
      <circle cx="21" cy="19" r="17" fill="#EB001B" />
      <circle cx="39" cy="19" r="17" fill="#F79E1B" />
      <path d="M30 7.5a17 17 0 0 1 0 23A17 17 0 0 1 30 7.5z" fill="#FF5F00" />
    </svg>
  );
}

/* ── Discover logo SVG ── */
function DiscoverLogo() {
  return (
    <svg viewBox="0 0 120 38" xmlns="http://www.w3.org/2000/svg" style={{ height: 24, display: "block" }} aria-label="Discover">
      <text x="0" y="28" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="22" fill="#fff" letterSpacing="0.5">DISCOVER</text>
      <ellipse cx="106" cy="19" rx="13" ry="13" fill="#F76520" />
    </svg>
  );
}

/* ── Amex logo SVG ── */
function AmexLogo({ dark = false }) {
  const color = dark ? "#1A1F71" : "#fff";
  return (
    <svg viewBox="0 0 110 38" xmlns="http://www.w3.org/2000/svg" style={{ height: 22, display: "block" }} aria-label="American Express">
      <text x="0" y="27" fontFamily="Arial Black,Arial,sans-serif" fontWeight="900" fontSize="26" fill={color} letterSpacing="0.5">AMEX</text>
    </svg>
  );
}

function NetworkLogo({ network, isLight = true }) {
  switch (network) {
    case "VISA":       return <VisaLogo light={isLight} />;
    case "MASTERCARD": return <MastercardLogo />;
    case "DISCOVER":   return <DiscoverLogo />;
    case "AMEX":       return <AmexLogo dark={!isLight} />;
    default:           return <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", color: isLight ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)", textTransform: "uppercase" }}>{network}</span>;
  }
}

export default function BrandedCard({
  product = {},
  holderName = "SILVERSTONE CLIENT",
  maskedNumber = "•••• •••• •••• 4532",
  expiry = "12/27",
  sizeClass = "",
}) {
  const theme = getCardTheme(product);
  const { network, isAmex, cardClassName } = theme;

  // Determine text color based on card background
  const isLightText = isAmex
    ? (theme.amexVariant === "gold" ? false : true)   // gold → dark text; others → light
    : true;  // non-amex cards have dark backgrounds → light text

  const textColor    = isLightText ? "rgba(255,255,255,0.92)" : "rgba(20,15,5,0.88)";
  const subTextColor = isLightText ? "rgba(255,255,255,0.58)" : "rgba(20,15,5,0.52)";
  const lineColor    = isLightText ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.12)";
  const nfcColor     = isLightText ? "#fff" : "#333";
  const trackColor   = isLightText ? "rgba(255,255,255,1)" : "rgba(0,0,0,1)";

  return (
    <div className={`scard ${cardClassName} ${sizeClass}`.trim()} role="img" aria-label={`${product.productName || "Silverstone"} card`}>

      {/* ── Background artwork layer ── */}
      {theme.cardBg && (
        <div className="scard-bg-art" style={{ backgroundImage: `url("${theme.cardBg}")` }} aria-hidden="true" />
      )}

      {/* ── Abstract brand mark (racing track) ── */}
      <div className="scard-track-mark" aria-hidden="true">
        <SilverstoneTrackMark color={trackColor} />
      </div>

      {/* ── ROW 1: Bank name (left) + Network logo for Amex (right) ── */}
      <div className="scard-row scard-row-top">
        <div className="scard-brand">
          <div className="scard-brand-name" style={{ color: textColor }}>SILVERSTONE</div>
          <div className="scard-brand-sub" style={{ color: subTextColor }}>
            {isAmex ? "AMERICAN EXPRESS" : (product.cardFamily || "BANK")}
          </div>
        </div>
        {isAmex && (
          <div className="scard-network-top">
            <NetworkLogo network="AMEX" isLight={isLightText} />
          </div>
        )}
      </div>

      {/* ── ROW 2: EMV Chip + NFC ── */}
      <div className="scard-row scard-row-chip">
        <div className="scard-chip-wrap">
          <ChipSVG className="scard-chip-svg" />
          <div className="scard-nfc" title="Contactless payment">
            <NFCWaves color={nfcColor} opacity={0.7} />
          </div>
        </div>
      </div>

      {/* ── Card number ── */}
      <div className="scard-number" style={{ color: textColor }}>
        {maskedNumber}
      </div>

      {/* ── Divider line ── */}
      <div className="scard-divider" style={{ background: lineColor }} aria-hidden="true" />

      {/* ── ROW 3: Holder name + Expiry + Network logo ── */}
      <div className="scard-row scard-row-bottom">
        <div className="scard-bottom-left">
          <div className="scard-field-label" style={{ color: subTextColor }}>CARD HOLDER</div>
          <div className="scard-holder" style={{ color: textColor }}>{holderName}</div>
        </div>
        <div className="scard-bottom-center">
          <div className="scard-field-label" style={{ color: subTextColor }}>VALID THRU</div>
          <div className="scard-expiry" style={{ color: textColor }}>{expiry}</div>
        </div>
        <div className="scard-bottom-right">
          {!isAmex && <NetworkLogo network={network} isLight={isLightText} />}
        </div>
      </div>
    </div>
  );
}
