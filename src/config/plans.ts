type SeedPrice = { gateway: "STRIPE" | "PAYHERE"; interval: "MONTH" | "YEAR"; currency: "USD" | "LKR"; amountMinor: number };

/** Amounts are integer cents. A year costs ten months. */
const prices = (usd: number, lkr: number): SeedPrice[] => [
  { gateway: "STRIPE", interval: "MONTH", currency: "USD", amountMinor: usd * 100 },
  { gateway: "STRIPE", interval: "YEAR", currency: "USD", amountMinor: usd * 1000 },
  { gateway: "PAYHERE", interval: "MONTH", currency: "LKR", amountMinor: lkr * 100 },
  { gateway: "PAYHERE", interval: "YEAR", currency: "LKR", amountMinor: lkr * 1000 },
];

/**
 * STARTING VALUES. Prices and allocations are placeholders to be set against real
 * provider costs before paid plans open. After seeding, the database is the source of truth.
 */
export const plans = [
  {
    slug: "free", name: "Free", description: "Try the studio and see what it can do.", monthlyCredits: 50, isContactSales: false,
    features: ["1 workspace", "Every studio as it opens", "Personal asset library"], prices: [] as SeedPrice[],
  },
  {
    slug: "starter", name: "Starter", description: "For one shop or one page.", monthlyCredits: 500, isContactSales: false,
    features: ["Everything in Free", "Brand kit", "Buy extra credits"], prices: prices(9, 2900),
  },
  {
    slug: "pro", name: "Pro", description: "For marketers who publish every day.", monthlyCredits: 2000, isContactSales: false,
    features: ["Everything in Starter", "Video studio", "Public share links"], prices: prices(29, 8900),
  },
  {
    slug: "business", name: "Business", description: "For teams and agencies.", monthlyCredits: 6000, isContactSales: false,
    features: ["Everything in Pro", "Team members", "Several brand kits"], prices: prices(79, 24900),
  },
  {
    slug: "enterprise", name: "Enterprise", description: "Custom volume, limits and terms.", monthlyCredits: 0, isContactSales: true,
    features: ["Custom credit allocation", "Direct support", "Invoiced billing"], prices: [] as SeedPrice[],
  },
];
