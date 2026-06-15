"use client";

import type { ProductScore } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const metrics: Array<[keyof ProductScore, string]> = [
  ["priceAttractiveness", "ราคาน่าสนใจ"],
  ["marketDemand", "ความต้องการตลาด"],
  ["shortVideoFit", "เหมาะกับคลิปสั้น"],
  ["repeatPurchaseChance", "โอกาสขายซ้ำ"],
  ["commissionPotential", "คอมมิชชัน"]
];

export function ScorePanel({ score }: { score: ProductScore }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>คะแนนสินค้า</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center gap-5">
          <div
            className="grid size-28 shrink-0 place-items-center rounded-full"
            style={{
              background: `conic-gradient(hsl(var(--primary)) ${score.total * 3.6}deg, hsl(var(--muted)) 0deg)`
            }}
          >
            <div className="grid size-20 place-items-center rounded-full bg-card text-3xl font-black">{score.total}</div>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">{score.rationale}</p>
        </div>
        <div className="space-y-3">
          {metrics.map(([key, label]) => {
            const value = Number(score[key]);
            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold">{label}</span>
                  <span className="text-muted-foreground">{value}/100</span>
                </div>
                <div className="h-2 overflow-hidden rounded-sm bg-muted">
                  <div className="h-full rounded-sm bg-secondary" style={{ width: `${value}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
