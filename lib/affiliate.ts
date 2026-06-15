import type { AffiliateSettings } from "@/lib/types";

function appendQuery(url: string, params: Record<string, string>) {
  const parsed = new URL(url);
  for (const [key, value] of Object.entries(params)) {
    if (value) parsed.searchParams.set(key, value);
  }
  return parsed.toString();
}

export function buildAffiliateUrl(productUrl: string | null, settings: AffiliateSettings) {
  if (!productUrl) return null;

  const trackingId = settings.trackingId.trim();
  const base = settings.affiliateBaseLink.trim();
  const encoded = encodeURIComponent(productUrl);

  if (base) {
    if (base.includes("{encodedUrl}") || base.includes("{url}") || base.includes("{trackingId}")) {
      return base
        .replaceAll("{encodedUrl}", encoded)
        .replaceAll("{url}", productUrl)
        .replaceAll("{trackingId}", encodeURIComponent(trackingId));
    }

    try {
      return appendQuery(base, {
        url: productUrl,
        sub_id: trackingId
      });
    } catch {
      return `${base}${base.includes("?") ? "&" : "?"}url=${encoded}${
        trackingId ? `&sub_id=${encodeURIComponent(trackingId)}` : ""
      }`;
    }
  }

  if (!trackingId) return null;

  try {
    return appendQuery(productUrl, {
      utm_source: "affiliate",
      utm_medium: "ai_agent",
      sub_id: trackingId
    });
  } catch {
    return `${productUrl}${productUrl.includes("?") ? "&" : "?"}sub_id=${encodeURIComponent(trackingId)}`;
  }
}
