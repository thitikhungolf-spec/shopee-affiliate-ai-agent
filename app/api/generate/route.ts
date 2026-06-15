import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildAffiliateUrl } from "@/lib/affiliate";
import { getSettings, saveRun } from "@/lib/db";
import { createAffiliateContent } from "@/lib/openai";
import { findShopeeProducts } from "@/lib/shopee";
import type { GenerateResult } from "@/lib/types";
import { normalizeKeyword } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    keyword?: string;
    productUrl?: string;
  };

  const keyword = normalizeKeyword(body.keyword || "");

  if (!keyword) {
    return NextResponse.json({ message: "กรุณากรอกชื่อสินค้า" }, { status: 400 });
  }

  const products = await findShopeeProducts(keyword, body.productUrl);
  const primaryProduct = products[0];
  const settings = await getSettings();
  const affiliateUrl = buildAffiliateUrl(primaryProduct.productUrl, settings);
  const aiResult = await createAffiliateContent(keyword, primaryProduct);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await saveRun({
    id,
    keyword,
    productTitle: primaryProduct.title,
    productUrl: primaryProduct.productUrl,
    affiliateUrl,
    searchUrl: primaryProduct.searchUrl,
    content: aiResult.content,
    score: aiResult.score,
    createdAt
  });

  const result: GenerateResult = {
    id,
    keyword,
    products,
    primaryProduct,
    content: aiResult.content,
    score: aiResult.score,
    affiliateUrl,
    searchUrl: primaryProduct.searchUrl,
    usedOpenAI: aiResult.usedOpenAI,
    createdAt
  };

  return NextResponse.json(result);
}
