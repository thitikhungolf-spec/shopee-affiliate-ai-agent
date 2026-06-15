import { NextResponse } from "next/server";
import { clearRuns, listRuns } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ items: await listRuns() });
}

export async function DELETE() {
  await clearRuns();
  return NextResponse.json({ items: [] });
}
