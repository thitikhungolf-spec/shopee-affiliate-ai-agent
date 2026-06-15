import crypto from "node:crypto";
import type { ShopeeProduct } from "@/lib/types";
import { absoluteShopeeUrl, makeShopeeSearchUrl, normalizeKeyword } from "@/lib/utils";

type ParsedOffer = {
  name?: string;
  url?: string;
  offers?: {
    price?: string | number;
    lowPrice?: string | number;
  };
  aggregateRating?: {
    ratingValue?: string | number;
  };
};

function productId(input: string) {
  return crypto.createHash("sha1").update(input).digest("hex").slice(0, 12);
}

function fallbackProduct(keyword: string, source: ShopeeProduct["source"], productUrl?: string): ShopeeProduct {
  const clean = normalizeKeyword(keyword);
  const searchUrl = makeShopeeSearchUrl(clean);

  return {
    id: productId(productUrl || clean),
    title: clean || "Shopee product",
    price: null,
    shopName: null,
    sold: null,
    rating: null,
    productUrl: productUrl || null,
    searchUrl,
    source
  };
}

function parseJsonLdProducts(html: string, searchUrl: string): ShopeeProduct[] {
  const matches = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const products: ShopeeProduct[] = [];

  for (const match of matches) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const items = Array.isArray(parsed) ? parsed : [parsed];

      for (const item of items) {
        const graphItems = Array.isArray(item["@graph"]) ? item["@graph"] : [item];
        for (const graphItem of graphItems as ParsedOffer[]) {
          if (!graphItem.name) continue;
          const url = graphItem.url ? absoluteShopeeUrl(String(graphItem.url)) : null;
          products.push({
            id: productId(url || graphItem.name),
            title: graphItem.name,
            price: graphItem.offers?.price?.toString() || graphItem.offers?.lowPrice?.toString() || null,
            shopName: null,
            sold: null,
            rating: graphItem.aggregateRating?.ratingValue?.toString() || null,
            productUrl: url,
            searchUrl,
            source: "scraped"
          });
        }
      }
    } catch {
      continue;
    }
  }

  return products.slice(0, 6);
}

export async function findShopeeProducts(keyword: string, manualProductUrl?: string): Promise<ShopeeProduct[]> {
  const clean = normalizeKeyword(keyword);

  if (manualProductUrl?.trim()) {
    return [fallbackProduct(clean, "manual", manualProductUrl.trim())];
  }

  const searchUrl = makeShopeeSearchUrl(clean);

  try {
    const response = await fetch(searchUrl, {
      headers: {
        "accept-language": "th-TH,th;q=0.9,en;q=0.8",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Safari/537.36"
      },
      next: { revalidate: 1800 }
    });

    if (response.ok) {
      const html = await response.text();
      const parsed = parseJsonLdProducts(html, searchUrl);
      if (parsed.length > 0) return parsed;
    }
  } catch {
    return [fallbackProduct(clean, "fallback")];
  }

  return [fallbackProduct(clean, "fallback")];
}
