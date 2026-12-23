const PLAN_LIMITS = {
  free: {
    reports: 50,
    medications: 5,
    selfieRetentionHours: 48,
    cloudSync: "limited",
    aiAnalytics: false,
    exportFormats: ["pdf"]
  },
  basic: {
    reports: 50,
    medications: 5,
    selfieRetentionHours: 48,
    cloudSync: "limited",
    aiAnalytics: false,
    exportFormats: ["pdf"]
  },
  premium: {
    reports: 250,
    medications: Infinity,
    selfieRetentionHours: 2160, // 90 days / 3 months or indefinitely
    cloudSync: "full",
    aiAnalytics: true,
    exportFormats: ["pdf", "jpeg", "bluetooth", "email"]
  }
};

const PLAN_PRICING = {
  basic: {
    id: "basic",
    title: "Basic Plan",
    priceText: "FREE",
    payableAmount: 0,
    regularPrice: 0,
    discountedPrice: 0,
    discountPercent: 0,
    currency: "INR",
    billingCycle: "forever",
    isFree: true,
    badge: "assets/images/basic-plan.png",
    features: [
      "🧾 Store up to 50 health reports",
      "💊 Manage up to 5 active medications",
      "🔔 Daily medication reminders",
      "📸 Images are automatically deleted after 48 hours",
      "📁 Upload and view prescriptions anytime",
      "☁️ Secure cloud backup (limited space)"
    ]
  },
  premium: {
    id: "premium",
    title: "Premium Plan",
    priceText: "₹199/month",
    payableAmount: 199,
    regularPrice: 500,
    discountedPrice: 199,
    discountPercent: 60,
    currency: "INR",
    billingCycle: "month",
    isFree: false,
    hasTrial: true,
    trialDurationDays: 90,
    trialDurationText: "3 MONTHS FREE TRIAL",
    trialOfferText: "First 3 Months FREE, then ₹199/month (60% OFF regular ₹500/month)",
    badge: "assets/images/premium-plan.png",
    features: [
      "🧾 Store up to 250 health reports",
      "💊 Manage unlimited medications",
      "👨‍👩‍👦 Nominate family carers & guardians",
      "📸 Images are automatically deleted after 3 months",
      "📈 Detailed health analytics",
      "☁️ Full cloud storage & sync across devices",
      "📤 Share health records as PDF/JPEG"
    ]
  }
};

module.exports = {
  PLAN_LIMITS,
  PLAN_PRICING
};