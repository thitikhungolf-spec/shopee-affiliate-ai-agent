import type { ContentBundle, ProductScore, ShopeeProduct } from "@/lib/types";
import { buildFallbackContent } from "@/lib/content";
import { clampScore } from "@/lib/utils";

type OpenAIContentResponse = {
  content: ContentBundle;
  score: ProductScore;
};

function extractOutputText(payload: Record<string, unknown>) {
  if (typeof payload.output_text === "string") return payload.output_text;

  const output = Array.isArray(payload.output) ? payload.output : [];
  const chunks: string[] = [];

  for (const item of output) {
    if (!item || typeof item !== "object") continue;
    const content = Array.isArray((item as { content?: unknown }).content)
      ? ((item as { content: unknown[] }).content)
      : [];

    for (const contentItem of content) {
      if (!contentItem || typeof contentItem !== "object") continue;
      const maybeText = contentItem as { text?: unknown; type?: unknown };
      if (typeof maybeText.text === "string") chunks.push(maybeText.text);
    }
  }

  return chunks.join("\n").trim();
}

function parseJson(text: string): OpenAIContentResponse {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonText = fenced ? fenced[1] : trimmed;
  const parsed = JSON.parse(jsonText) as OpenAIContentResponse;

  return {
    content: {
      facebookPost: String(parsed.content.facebookPost || ""),
      tiktokScript: String(parsed.content.tiktokScript || ""),
      shortCaption: String(parsed.content.shortCaption || ""),
      sellingPoints: parsed.content.sellingPoints?.map(String).slice(0, 5) || [],
      targetAudience: parsed.content.targetAudience?.map(String).slice(0, 6) || [],
      hashtags: parsed.content.hashtags?.map(String).slice(0, 12) || [],
      imagePrompt: String(parsed.content.imagePrompt || "")
    },
    score: {
      total: clampScore(Number(parsed.score.total)),
      priceAttractiveness: clampScore(Number(parsed.score.priceAttractiveness)),
      marketDemand: clampScore(Number(parsed.score.marketDemand)),
      shortVideoFit: clampScore(Number(parsed.score.shortVideoFit)),
      repeatPurchaseChance: clampScore(Number(parsed.score.repeatPurchaseChance)),
      commissionPotential: clampScore(Number(parsed.score.commissionPotential)),
      rationale: String(parsed.score.rationale || "")
    }
  };
}

export async function createAffiliateContent(
  keyword: string,
  product: ShopeeProduct
): Promise<OpenAIContentResponse & { usedOpenAI: boolean }> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  if (!apiKey) {
    return { ...buildFallbackContent(keyword, product), usedOpenAI: false };
  }

  const promptPayload = {
    keyword,
    product,
    locale: "th-TH",
    goal: "Create Shopee Affiliate marketing content and a product opportunity score."
  };

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        instructions:
          "You are a Thai Shopee Affiliate strategist. Return valid JSON only. Do not wrap in markdown. Use Thai language. Avoid unsupported factual claims when product metrics are missing.",
        input: `Create JSON with this exact shape:
{
  "content": {
    "facebookPost": "string",
    "tiktokScript": "string",
    "shortCaption": "string",
    "sellingPoints": ["exactly 5 Thai bullets"],
    "targetAudience": ["Thai audience segments"],
    "hashtags": ["Thai hashtags"],
    "imagePrompt": "Thai prompt for product/infographic image generation"
  },
  "score": {
    "total": 0-100,
    "priceAttractiveness": 0-100,
    "marketDemand": 0-100,
    "shortVideoFit": 0-100,
    "repeatPurchaseChance": 0-100,
    "commissionPotential": 0-100,
    "rationale": "short Thai explanation"
  }
}

Input:
${JSON.stringify(promptPayload, null, 2)}`
      })
    });

    if (!response.ok) {
      return { ...buildFallbackContent(keyword, product), usedOpenAI: false };
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const text = extractOutputText(payload);
    if (!text) return { ...buildFallbackContent(keyword, product), usedOpenAI: false };

    return { ...parseJson(text), usedOpenAI: true };
  } catch {
    return { ...buildFallbackContent(keyword, product), usedOpenAI: false };
  }
}
