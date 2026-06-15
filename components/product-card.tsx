"use client";

import { ExternalLink, Link2, Search, Star, Store, TrendingUp } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ShopeeProduct } from "@/lib/types";

type ProductCardProps = {
  product: ShopeeProduct;
  affiliateUrl: string | null;
};

export function ProductCard({ product, affiliateUrl }: ProductCardProps) {
  const displayUrl = affiliateUrl || product.productUrl || product.searchUrl;
  const sourceLabel = {
    scraped: "Shopee data",
    manual: "Manual link",
    fallback: "Search fallback"
  }[product.source];

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={product.source === "fallback" ? "muted" : "default"}>{sourceLabel}</Badge>
          {affiliateUrl ? <Badge variant="secondary">Affiliate ready</Badge> : <Badge variant="outline">Copy to portal</Badge>}
        </div>
        <CardTitle className="text-xl leading-7">{product.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md bg-muted/65 p-3">
            <div className="text-xs font-semibold text-muted-foreground">ราคา</div>
            <div className="mt-1 text-sm font-bold">{product.price || "รอดึงจาก Shopee"}</div>
          </div>
          <div className="rounded-md bg-muted/65 p-3">
            <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <Store className="size-3.5" /> ร้านค้า
            </div>
            <div className="mt-1 text-sm font-bold">{product.shopName || "ไม่พบข้อมูล"}</div>
          </div>
          <div className="rounded-md bg-muted/65 p-3">
            <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <TrendingUp className="size-3.5" /> ยอดขาย
            </div>
            <div className="mt-1 text-sm font-bold">{product.sold || "ไม่พบข้อมูล"}</div>
          </div>
          <div className="rounded-md bg-muted/65 p-3">
            <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <Star className="size-3.5" /> คะแนน
            </div>
            <div className="mt-1 text-sm font-bold">{product.rating || "ไม่พบข้อมูล"}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="default" size="sm">
            <a href={displayUrl} target="_blank" rel="noreferrer">
              <ExternalLink /> เปิดลิงก์
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={product.searchUrl} target="_blank" rel="noreferrer">
              <Search /> Shopee Search
            </a>
          </Button>
          <CopyButton value={displayUrl} label={affiliateUrl ? "Copy affiliate" : "Copy link"} />
          {product.productUrl ? <CopyButton value={product.productUrl} label="Copy product" /> : null}
        </div>

        {!affiliateUrl ? (
          <div className="flex items-start gap-2 rounded-md border bg-muted/45 p-3 text-sm text-muted-foreground">
            <Link2 className="mt-0.5 size-4 shrink-0" />
            ตั้งค่า affiliate base link หรือ tracking ID เพื่อให้ระบบสร้างลิงก์ใช้งานได้มากขึ้น
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
