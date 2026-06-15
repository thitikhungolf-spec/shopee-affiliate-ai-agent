import { NextResponse } from "next/server";
import { getSettings, saveSettings } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getSettings());
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    trackingId?: string;
    affiliateBaseLink?: string;
  };

  const settings = await saveSettings({
    trackingId: body.trackingId || "",
    affiliateBaseLink: body.affiliateBaseLink || ""
  });

  return NextResponse.json(settings);
}
