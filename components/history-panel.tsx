"use client";

import { Trash2 } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { HistoryItem } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

type HistoryPanelProps = {
  items: HistoryItem[];
  onClear: () => Promise<void>;
};

export function HistoryPanel({ items, onClear }: HistoryPanelProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <CardTitle>ประวัติการค้นหา</CardTitle>
        <Button variant="outline" size="sm" onClick={onClear} disabled={items.length === 0}>
          <Trash2 /> ล้าง
        </Button>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
            ยังไม่มีประวัติ
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const copyText = [
                item.content.facebookPost,
                item.content.tiktokScript,
                item.content.shortCaption,
                item.content.sellingPoints.join("\n"),
                item.content.hashtags.join(" ")
              ].join("\n\n");

              return (
                <div key={item.id} className="rounded-md border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold">{item.keyword}</h3>
                        <Badge variant="secondary">{item.score.total}/100</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{item.productTitle}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(item.createdAt)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <CopyButton value={copyText} label="Copy content" />
                      <CopyButton value={item.affiliateUrl || item.productUrl || item.searchUrl} label="Copy link" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
