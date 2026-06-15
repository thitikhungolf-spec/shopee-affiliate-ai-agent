"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AffiliateSettings } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

type SettingsPanelProps = {
  settings: AffiliateSettings | null;
  onSaved: (settings: AffiliateSettings) => void;
};

export function SettingsPanel({ settings, onSaved }: SettingsPanelProps) {
  const [trackingId, setTrackingId] = useState("");
  const [affiliateBaseLink, setAffiliateBaseLink] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTrackingId(settings?.trackingId || "");
    setAffiliateBaseLink(settings?.affiliateBaseLink || "");
  }, [settings]);

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackingId, affiliateBaseLink })
      });
      onSaved((await response.json()) as AffiliateSettings);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
        <CardDescription>Shopee Affiliate</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="trackingId">Tracking ID</Label>
          <Input
            id="trackingId"
            value={trackingId}
            onChange={(event) => setTrackingId(event.target.value)}
            placeholder="เช่น loq-review-01"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="affiliateBaseLink">Affiliate base link</Label>
          <Input
            id="affiliateBaseLink"
            value={affiliateBaseLink}
            onChange={(event) => setAffiliateBaseLink(event.target.value)}
            placeholder="รองรับ {url}, {encodedUrl}, {trackingId}"
          />
        </div>
        <Button onClick={save} disabled={saving}>
          <Save />
          {saving ? "กำลังบันทึก" : "บันทึก Settings"}
        </Button>
        {settings?.updatedAt ? (
          <p className="text-xs text-muted-foreground">อัปเดตล่าสุด {formatDateTime(settings.updatedAt)}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
