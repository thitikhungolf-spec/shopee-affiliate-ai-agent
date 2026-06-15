export type ShopeeProduct = {
  id: string;
  title: string;
  price: string | null;
  shopName: string | null;
  sold: string | null;
  rating: string | null;
  productUrl: string | null;
  searchUrl: string;
  source: "scraped" | "manual" | "fallback";
};

export type AffiliateSettings = {
  trackingId: string;
  affiliateBaseLink: string;
  updatedAt: string | null;
};

export type ContentBundle = {
  facebookPost: string;
  tiktokScript: string;
  shortCaption: string;
  sellingPoints: string[];
  targetAudience: string[];
  hashtags: string[];
  imagePrompt: string;
};

export type ProductScore = {
  total: number;
  priceAttractiveness: number;
  marketDemand: number;
  shortVideoFit: number;
  repeatPurchaseChance: number;
  commissionPotential: number;
  rationale: string;
};

export type GenerateResult = {
  id: string;
  keyword: string;
  products: ShopeeProduct[];
  primaryProduct: ShopeeProduct;
  content: ContentBundle;
  score: ProductScore;
  affiliateUrl: string | null;
  searchUrl: string;
  usedOpenAI: boolean;
  createdAt: string;
};

export type HistoryItem = {
  id: string;
  keyword: string;
  productTitle: string;
  productUrl: string | null;
  affiliateUrl: string | null;
  searchUrl: string;
  content: ContentBundle;
  score: ProductScore;
  createdAt: string;
};
