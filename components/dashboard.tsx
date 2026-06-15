"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Bot,
  Clock3,
  History,
  Link2,
  Loader2,
  Search,
  Settings,
  Sparkles,
  Target
} from "lucide-react";
import { ContentBlock } from "@/components/content-block";
import { HistoryPanel } from "@/components/history-panel";
import { ProductCard } from "@/components/product-card";
import { ScorePanel } from "@/components/score-panel";
import { SettingsPanel } from "@/components/settings-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AffiliateSettings, GenerateResult, HistoryItem } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

type Tab = "dashboard" | "history" | "settings";

const tabs: Array<{ value: Tab; label: string; icon: typeof BarChart3 }> = [
  { value: "dashboard", label: "Dashboard", icon: BarChart3 },
  { value: "history", label: "History", icon: History },
  { value: "settings", label: "Settings", icon: Settings }
];

export function Dashboard() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [keyword, setKeyword] = useState("Lenovo LOQ RTX5060");
  const [productUrl, setProductUrl] = useState("");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [settings, setSettings] = useState<AffiliateSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadSettings() {
    const response = await fetch("/api/settings");
    setSettings((await response.json()) as AffiliateSettings);
  }

  async function loadHistory() {
    const response = await fetch("/api/history");
    const data = (await response.json()) as { items: HistoryItem[] };
    setHistory(data.items);
  }

  useEffect(() => {
    void loadSettings();
    void loadHistory();
  }, []);

  async function generate() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword, productUrl })
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "สร้างคอนเทนต์ไม่สำเร็จ");
      }

      const data = (await response.json()) as GenerateResult;
      setResult(data);
      await loadHistory();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  async function clearHistory() {
    await fetch("/api/history", { method: "DELETE" });
    setHistory([]);
  }

  const content = result?.content;
  const currentStats = useMemo(
    () => [
      {
        label: "Generated",
        value: history.length.toString(),
        icon: Clock3,
        color: "text-accent"
      },
      {
        label: "AI mode",
        value: result ? (result.usedOpenAI ? "OpenAI" : "Fallback") : "Ready",
        icon: Bot,
        color: "text-secondary"
      },
      {
        label: "Product score",
        value: result ? `${result.score.total}/100` : "--",
        icon: Target,
        color: "text-primary"
      }
    ],
    [history.length, result]
  );

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">Shopee Affiliate</Badge>
            <Badge variant="secondary">AI Content Creator</Badge>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-normal text-foreground sm:text-4xl">
              Shopee Affiliate AI Agent
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              ค้นหาสินค้า วิเคราะห์โอกาสขาย และสร้างคอนเทนต์ภาษาไทยสำหรับ affiliate dashboard
            </p>
          </div>
        </div>
        <nav className="flex w-full gap-2 rounded-lg border bg-card p-1 shadow-sm lg:w-auto">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setTab(item.value)}
                className={cn(
                  "flex h-10 flex-1 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors lg:flex-none",
                  tab === item.value ? "bg-foreground text-white" : "text-muted-foreground hover:bg-muted"
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {tab === "dashboard" ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>ค้นหาและสร้างคอนเทนต์</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.62fr)_auto] lg:items-end">
                  <div className="space-y-2">
                    <Label htmlFor="keyword">ชื่อสินค้า</Label>
                    <Input
                      id="keyword"
                      value={keyword}
                      onChange={(event) => setKeyword(event.target.value)}
                      placeholder="Lenovo LOQ RTX5060, ESP32, พัดลมพกพา"
                      onKeyDown={(event) => {
                        if (event.key === "Enter") void generate();
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="productUrl">ลิงก์สินค้า Shopee</Label>
                    <Input
                      id="productUrl"
                      value={productUrl}
                      onChange={(event) => setProductUrl(event.target.value)}
                      placeholder="https://shopee.co.th/..."
                    />
                  </div>
                  <Button onClick={generate} disabled={loading} className="h-11">
                    {loading ? <Loader2 className="animate-spin" /> : <Search />}
                    ค้นหาและสร้างคอนเทนต์
                  </Button>
                </div>
                {error ? <p className="mt-3 text-sm font-semibold text-destructive">{error}</p> : null}
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
              {currentStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label}>
                    <CardContent className="flex items-center justify-between gap-4 p-5">
                      <div>
                        <p className="text-xs font-semibold uppercase text-muted-foreground">{stat.label}</p>
                        <p className="mt-1 text-2xl font-black">{stat.value}</p>
                      </div>
                      <Icon className={cn("size-7", stat.color)} />
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {result ? (
              <div className="space-y-5">
                <ProductCard product={result.primaryProduct} affiliateUrl={result.affiliateUrl} />

                {content ? (
                  <div className="grid gap-5 xl:grid-cols-2">
                    <ContentBlock title="โพสต์ Facebook" value={content.facebookPost} accent="orange" />
                    <ContentBlock title="สคริปต์ TikTok 30 วินาที" value={content.tiktokScript} accent="teal" />
                    <ContentBlock title="แคปชันสั้น" value={content.shortCaption} accent="blue" />
                    <ContentBlock title="จุดขาย 5 ข้อ" value={content.sellingPoints} accent="orange" />
                    <ContentBlock title="กลุ่มเป้าหมาย" value={content.targetAudience} accent="teal" />
                    <ContentBlock title="Hashtag ภาษาไทย" value={content.hashtags.join(" ")} accent="blue" />
                    <div className="xl:col-span-2">
                      <ContentBlock title="Prompt สำหรับสร้างภาพสินค้า/อินโฟกราฟิก" value={content.imagePrompt} />
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="grid min-h-64 place-items-center p-8 text-center">
                  <div className="max-w-md space-y-3">
                    <Sparkles className="mx-auto size-10 text-primary" />
                    <h2 className="text-xl font-black">พร้อมสร้างแคมเปญแรก</h2>
                    <p className="text-sm leading-6 text-muted-foreground">
                      ใส่ keyword สินค้า แล้วระบบจะสร้างผลลัพธ์เป็นการ์ดสินค้า คอนเทนต์ และคะแนนวิเคราะห์
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>

          <aside className="space-y-5">
            {result ? <ScorePanel score={result.score} /> : null}
            <Card>
              <CardHeader>
                <CardTitle>Affiliate status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-center justify-between gap-3 rounded-md bg-muted/60 p-3">
                  <span className="font-semibold">Tracking ID</span>
                  <span className="max-w-40 truncate text-muted-foreground">{settings?.trackingId || "ยังไม่ตั้งค่า"}</span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-md bg-muted/60 p-3">
                  <span className="font-semibold">Base link</span>
                  <span className="max-w-40 truncate text-muted-foreground">
                    {settings?.affiliateBaseLink ? "ตั้งค่าแล้ว" : "ยังไม่ตั้งค่า"}
                  </span>
                </div>
                {result ? (
                  <div className="rounded-md border bg-card p-3">
                    <div className="mb-2 flex items-center gap-2 font-semibold">
                      <Link2 className="size-4 text-secondary" /> Created
                    </div>
                    <p className="text-xs text-muted-foreground">{formatDateTime(result.createdAt)}</p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
            <SettingsPanel settings={settings} onSaved={setSettings} />
          </aside>
        </div>
      ) : null}

      {tab === "history" ? <HistoryPanel items={history} onClear={clearHistory} /> : null}

      {tab === "settings" ? (
        <div className="max-w-2xl">
          <SettingsPanel settings={settings} onSaved={setSettings} />
        </div>
      ) : null}
    </main>
  );
}
