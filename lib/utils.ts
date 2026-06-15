import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function absoluteShopeeUrl(url: string) {
  if (url.startsWith("http")) return url;
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("/")) return `https://shopee.co.th${url}`;
  return `https://shopee.co.th/${url}`;
}

export function makeShopeeSearchUrl(keyword: string) {
  return `https://shopee.co.th/search?keyword=${encodeURIComponent(keyword.trim())}`;
}

export function clampScore(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function normalizeKeyword(value: string) {
  return value.replace(/\s+/g, " ").trim();
}
