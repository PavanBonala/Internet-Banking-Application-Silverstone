/**
 * Content Generator Service
 * Generates dynamic content for various modules (cards, products, guidance, etc.)
 * Can be extended to call an AI model for more sophisticated content generation
 */

const cardBenefits = {
  CREDIT: [
    { title: "Earn Rewards", description: "Earn up to 5x rewards points on every purchase across all categories" },
    { title: "Exclusive Offers", description: "Access to curated deals and exclusive merchant offers year-round" },
    { title: "Flexible Billing", description: "EMI facility on large purchases with zero-interest options" },
    { title: "Travel Benefits", description: "Airport lounge access, travel insurance, and concierge services" },
    { title: "Cashback", description: "Up to 2% cashback on international transactions" },
    { title: "Insurance Coverage", description: "Complimentary travel and purchase protection insurance" },
  ],
  DEBIT: [
    { title: "Global Acceptance", description: "Use your card at millions of merchants worldwide" },
    { title: "ATM Access", description: "Free ATM withdrawals at any Silverstone ATM network" },
    { title: "Digital Security", description: "EMV chip technology and fraud protection on all transactions" },
    { title: "Mobile Banking", description: "Real-time transaction notifications and balance updates" },
    { title: "Contactless Payment", description: "Quick and secure tap-to-pay functionality" },
    { title: "Account Linkage", description: "Multiple account linking with instant fund transfers" },
  ],
  FOREX: [
    { title: "Multi-Currency", description: "Hold and spend in 150+ currencies with competitive rates" },
    { title: "Forex Markup", description: "Minimal markup on international transactions" },
    { title: "Travel Ready", description: "No need to carry multiple currency cards" },
    { title: "Live Rates", description: "Real-time exchange rate updates in your mobile app" },
    { title: "Easy Reloading", description: "Reload balance online in seconds from your account" },
    { title: "Global Support", description: "24/7 multilingual customer support worldwide" },
  ],
  EMI: [
    { title: "Easy Installments", description: "Convert large purchases into convenient EMI options" },
    { title: "Low Interest", description: "Competitive EMI rates starting from 12% per annum" },
    { title: "Flexible Tenure", description: "Choose tenure from 3 to 60 months based on your needs" },
    { title: "Instant Approvals", description: "Quick approval process with minimal documentation" },
    { title: "Multiple Merchants", description: "Partner with 50000+ EMI-enabled merchants" },
    { title: "Reward Points", description: "Earn reward points even on EMI transactions" },
  ],
};

const cardFeatures = {
  PREMIUM: [
    "Priority customer service",
    "Concierge services",
    "Golf and dining privileges",
    "Travel accident insurance",
    "Purchase protection",
    "Emergency cash assistance",
  ],
  STANDARD: [
    "Contactless payments",
    "Transaction notifications",
    "Fraud protection",
    "Online shopping security",
    "Balance transfer facility",
    "Bill payment options",
  ],
  STUDENT: [
    "Zero annual fee for first year",
    "Academic discounts",
    "Shopping rewards",
    "Movie ticket offers",
    "Fuel surcharge waiver",
    "Educational partnerships",
  ],
  BUSINESS: [
    "Expense management tools",
    "Employee card issuance",
    "Detailed billing statements",
    "Business travel benefits",
    "High credit limits",
    "Dedicated business support",
  ],
};

const guidanceArticles = [
  {
    title: "Card Selection Guide",
    description: "Choose the right card based on your lifestyle and spending patterns",
    category: "Education",
  },
  {
    title: "Maximize Rewards",
    description: "Tips and tricks to earn maximum reward points on every transaction",
    category: "Tips",
  },
  {
    title: "Credit Score Impact",
    description: "Understand how responsible credit card usage improves your credit score",
    category: "Learning",
  },
  {
    title: "Fraud Prevention",
    description: "Best practices to keep your card secure and protect against fraud",
    category: "Security",
  },
  {
    title: "EMI Management",
    description: "Smart strategies to manage EMIs and improve your financial health",
    category: "Finance",
  },
  {
    title: "Annual Fee Optimization",
    description: "How to leverage card benefits to offset annual fees",
    category: "Value",
  },
];

export function generateCardBenefits(cardFamily = "CREDIT") {
  const benefits = cardBenefits[cardFamily] || cardBenefits.CREDIT;
  return benefits.sort(() => Math.random() - 0.5).slice(0, 4);
}

export function generateCardFeatures(tier = "STANDARD") {
  const features = cardFeatures[tier] || cardFeatures.STANDARD;
  return features;
}

export function generateGuidanceContent() {
  return guidanceArticles.sort(() => Math.random() - 0.5).slice(0, 3);
}

export function generateSectionContent(section) {
  const sectionContent = {
    cardBenefits: "Maximize every transaction with our premium card benefits",
    cardFeatures: "Powerful features designed for your lifestyle",
    cardGuidance: "Learn how to make the most of your card",
    whyChooseSilverstone: "Industry-leading card products backed by trusted service",
    securityDescription: "Your transactions are protected by world-class security measures",
    applicationProcess: "Simple, fast, and secure card application process",
  };
  return sectionContent[section] || "";
}

export function generateEligibilityCriteria(cardFamily = "CREDIT") {
  const baseEligibility = [
    "Age: 18 to 65 years",
    "Indian citizen or valid visa holder",
    "Stable monthly income",
    "Good credit history",
  ];

  const familySpecific = {
    CREDIT: [
      "Minimum annual income: ₹= 2,50,000",
      "Good credit score preferred (650+)",
      "Valid KYC documentation",
    ],
    DEBIT: [
      "Any age from 18+",
      "Basic KYC documents required",
      "No income criteria for basic accounts",
    ],
    FOREX: [
      "Minimum annual income: ₹= 5,00,000",
      "Valid passport and travel history",
      "Active international transaction profile",
    ],
    EMI: [
      "Minimum annual income: ₹= 3,00,000",
      "Active credit card holder",
      "Good payment history",
    ],
  };

  return [...baseEligibility, ...(familySpecific[cardFamily] || [])];
}

export function generateCardContent(product) {
  if (!product) return null;

  return {
    benefits: generateCardBenefits(product.cardFamily),
    features: generateCardFeatures(product.tier || "STANDARD"),
    eligibility: generateEligibilityCriteria(product.cardFamily),
    guidance: generateGuidanceContent(),
  };
}

/**
 * Integration points for AI model:
 * This function can be extended to call an LLM/AI API
 * Example: POST request to /api/generate-content with product details
 */
export async function generateDynamicContent(contentType, context = {}) {
  try {
    const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

    // Try to fetch from backend AI model if available
    try {
      const response = await fetch(`${API_BASE}/api/generate-content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType, context }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.content;
      }
    } catch (error) {
      // Fallback to static content if API not available
      console.warn("AI content generation unavailable, using static content:", error.message);
    }

    // Fallback static content generation
    switch (contentType) {
      case "card_benefits":
        return generateCardBenefits(context.cardFamily);
      case "card_features":
        return generateCardFeatures(context.tier);
      case "guidance":
        return generateGuidanceContent();
      case "benefits_description":
        return generateSectionContent("cardBenefits");
      default:
        return null;
    }
  } catch (error) {
    console.error("Error generating content:", error);
    return null;
  }
}

export default {
  generateCardBenefits,
  generateCardFeatures,
  generateGuidanceContent,
  generateSectionContent,
  generateEligibilityCriteria,
  generateCardContent,
  generateDynamicContent,
};
