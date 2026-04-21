const BANK_CARD_IMAGES = {
  VISA: [
    "https://images.unsplash.com/photo-1556742212-97b2910db888?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1574519220645-700e7563ae5a?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1569163139683-d7a4606fbf83?w=400&h=250&fit=crop&crop=center",
  ],
  MASTERCARD: [
    "https://images.unsplash.com/photo-1551431009-381d36ac3a14?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1534073828943-38d6668517c3?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1559117260-c8eb86cf4e18?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1549887534-f2239a32c315?w=400&h=250&fit=crop&crop=center",
  ],
  DISCOVER: [
    "https://images.unsplash.com/photo-1563633876675-73eb12b2b55e?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1535520174186-81a69b4e3b5b?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1579621970563-430f63602d4b?w=400&h=250&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1551288221-bebf217b434f?w=400&h=250&fit=crop&crop=center",
  ],
};

const CATEGORY_CARD_IMAGES = {
  TRAVEL: [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1436491865332-7a61a109db05?w=600&h=380&fit=crop",
  ],
  LIFESTYLE: [
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=380&fit=crop",
  ],
  FUEL: [
    "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1545652985-5eddad0a0553?w=600&h=380&fit=crop",
  ],
  SHOPPING: [
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=380&fit=crop",
  ],
  REWARDS: [
    "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1553729784-e91953dec042?w=600&h=380&fit=crop",
  ],
  ONLINE: [
    "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=380&fit=crop",
  ],
  PREMIUM: [
    "https://images.unsplash.com/photo-1553729784-e91953dec042?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1511556820780-d912e42b4980?w=600&h=380&fit=crop",
  ],
  STUDENT: [
    "https://images.unsplash.com/photo-1523050854058-8df90110c476?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=380&fit=crop",
  ],
  BUSINESS: [
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=380&fit=crop",
  ],
  CASHBACK: [
    "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&h=380&fit=crop",
  ],
  SECURED: [
    "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&h=380&fit=crop",
  ],
  FAMILY: [
    "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=600&h=380&fit=crop",
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&h=380&fit=crop",
  ],
};

const NETWORK_PRIORITY = {
  AMEX: 1,
  DISCOVER: 2,
  VISA: 3,
  MASTERCARD: 4,
};

const NETWORK_LOGOS = {
  AMEX: "/network-logos/amex.svg",
  DISCOVER: "/network-logos/discover.svg",
  VISA: "/network-logos/visa.svg",
  MASTERCARD: "/network-logos/mastercard.svg",
};

const NETWORK_ALIASES = {
  "AMERICAN EXPRESS": "AMEX",
  AMERICAN_EXPRESS: "AMEX",
  AMEX: "AMEX",
  DISCOVER: "DISCOVER",
  VISA: "VISA",
  MASTERCARD: "MASTERCARD",
  "MASTER CARD": "MASTERCARD",
  SILVERSTONE: "VISA",
};

const NETWORK_ART_COLORS = {
  AMEX: ["#f8fbff", "#cad6e6", "#8ea1b7"],
  DISCOVER: ["#3aa6e8", "#0f3f75", "#f5a254"],
  VISA: ["#0b2c6c", "#2d62d9", "#dcb24e"],
  MASTERCARD: ["#0f0f14", "#8c2c16", "#f08a2b"],
};

const CATEGORY_ACCENTS = {
  LIFESTYLE: "#d8cab0",
  FUEL: "#ffad66",
  SHOPPING: "#ff85a1",
  REWARDS: "#8fd3c8",
  ONLINE: "#66d0ff",
  TRAVEL: "#85d3ff",
  PREMIUM: "#e8d1a4",
  STUDENT: "#7fb0ff",
  BUSINESS: "#9ac0b1",
  CASHBACK: "#ffc968",
  SECURED: "#a0a7b4",
  FAMILY: "#d8b7d6",
};

function normalizeKey(value = "") {
  return String(value).trim().toUpperCase();
}

export function normalizeNetworkBrand(networkBrand = "") {
  const key = normalizeKey(networkBrand);
  return NETWORK_ALIASES[key] || key || "VISA";
}

export function getNetworkPriority(networkBrand = "") {
  const network = normalizeNetworkBrand(networkBrand);
  return NETWORK_PRIORITY[network] || 99;
}

function hashValue(input = "") {
  return [...String(input)].reduce((acc, char) => acc * 31 + char.charCodeAt(0), 7);
}

function resolveAmexMetal(product = {}) {
  const haystack = `${product.productName || ""} ${product.shortDescription || ""} ${product.category || ""}`.toUpperCase();
  if (haystack.includes("PLATINUM")) return "platinum";
  if (haystack.includes("GOLD")) return "gold";
  if (haystack.includes("CENTURION")) return "centurion";
  return "gold";
}

function getCardArtwork(product = {}, network = "VISA", amexMetal = "silver") {
  const categoryKey = normalizeKey(product.category || "PREMIUM");
  const colors = NETWORK_ART_COLORS[network] || NETWORK_ART_COLORS.VISA;
  const accent = CATEGORY_ACCENTS[categoryKey] || "#d6d6d6";
  const seed = hashValue(`${product.slug || product.productName || "card"}-${categoryKey}-${network}-${amexMetal}`);
  const offsetA = 26 + (seed % 48);
  const offsetB = 118 + (seed % 54);
  const rotateA = (seed % 28) - 14;
  const rotateB = ((seed * 7) % 28) - 14;
  const isAmex = network === "AMEX";
  const abstractStroke = isAmex ? "rgba(25,31,44,0.3)" : "rgba(255,255,255,0.22)";
  const contourStroke = isAmex ? "rgba(25,31,44,0.12)" : "rgba(255,255,255,0.14)";

  const backgroundContent = `
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${colors[0]}" stop-opacity="0.28" />
        <stop offset="55%" stop-color="${colors[1]}" stop-opacity="0.18" />
        <stop offset="100%" stop-color="${colors[2]}" stop-opacity="0.22" />
      </linearGradient>
    </defs>
    <rect width="600" height="380" fill="url(#g)" />
    <circle cx="${offsetA}" cy="74" r="84" fill="${accent}" fill-opacity="0.14" />
    <circle cx="${offsetB}" cy="302" r="112" fill="${colors[2]}" fill-opacity="0.12" />
    <g fill="none" stroke="${contourStroke}" stroke-width="2">
      <path d="M58 90c70-44 173-55 261-19 48 20 92 48 147 56" />
      <path d="M39 132c87-57 193-66 287-26 42 18 80 41 126 60" />
      <path d="M78 189c59-31 127-41 189-27 45 11 87 33 138 62" />
      <path d="M111 246c39-16 80-24 117-23 59 2 110 24 171 59" />
    </g>
    <g transform="translate(150 68) rotate(${rotateA} 150 120)" fill="none" stroke="${abstractStroke}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M160 8c-22 12-47 20-67 41-9 8-14 20-24 28-10 7-25 11-38 21-13 11-21 25-19 41 3 14 13 25 27 30 13 4 28 3 39 11 15 10 25 28 43 29 15 1 29-11 39-24 13-18 22-35 37-49 13-12 30-17 40-30 11-15 10-36 2-53-13-25-39-43-79-51z" stroke-width="10" />
      <path d="M159 17c-18 10-40 18-56 36-8 8-12 17-21 24-10 7-24 10-35 20-11 10-17 21-15 35 2 11 10 18 21 22 13 4 25 3 36 10 15 10 23 24 38 25 13 1 23-9 32-19 12-15 19-30 33-41 12-10 27-14 35-26 10-12 8-29 2-44-11-21-35-37-70-42z" stroke-width="4" />
    </g>
    <g transform="translate(380 220) rotate(${rotateB} 100 100)" fill="none" stroke="${contourStroke}" stroke-width="1.5" opacity="0.08">
      <circle cx="100" cy="100" r="78" />
      <circle cx="100" cy="100" r="54" />
      <circle cx="100" cy="100" r="32" />
    </g>
  `;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice">
      ${backgroundContent}
    </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getCardTheme(product = {}) {
  const network = normalizeNetworkBrand(product.networkBrand);
  const family = normalizeKey(product.cardFamily || "CREDIT").toLowerCase();
  const category = normalizeKey(product.category || "PREMIUM").toLowerCase();
  const isAmex = network === "AMEX";
  const amexMetal = resolveAmexMetal(product);

  const networkClass = `card-network-${network.toLowerCase()}`;
  const familyClass = `card-family-${family}`;
  const categoryClass = `card-category-${category}`;

  // Get category-based image for non-AMEX cards
  const catKey = normalizeKey(product.category || "PREMIUM");
  const catImages = CATEGORY_CARD_IMAGES[catKey] || CATEGORY_CARD_IMAGES.PREMIUM;
  const imgSeed = hashValue(product.slug || product.productName || "card");
  const categoryImage = isAmex ? null : catImages[imgSeed % catImages.length];

  return {
    network,
    family,
    category,
    isAmex,
    amexVariant: amexMetal,
    networkLogo: NETWORK_LOGOS[network] || "",
    artwork: getCardArtwork(product, network, amexMetal),
    cardBg: getCardArtwork(product, network, amexMetal),
    categoryImage,
    cardClassName: `scard ${networkClass} ${familyClass} ${categoryClass} ${isAmex ? "scard-royal-plain" : "scard-has-art"} ${isAmex ? `scard-metal-${amexMetal}` : ""}`,
    pageClassName: `card-page-theme ${networkClass} ${familyClass} ${categoryClass}`,
  };
}

export function sortCardsByNetworkPriority(products = []) {
  return [...products].sort((a, b) => {
    const rankDiff = getNetworkPriority(a.networkBrand) - getNetworkPriority(b.networkBrand);
    if (rankDiff !== 0) return rankDiff;

    const feeA = Number(a.annualFee || 0);
    const feeB = Number(b.annualFee || 0);
    if (feeA !== feeB) return feeB - feeA;

    return String(a.productName || "").localeCompare(String(b.productName || ""));
  });
}
