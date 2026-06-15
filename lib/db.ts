import { existsSync, mkdirSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";
import type { AffiliateSettings, ContentBundle, HistoryItem, ProductScore } from "@/lib/types";

type RunInput = {
  id: string;
  keyword: string;
  productTitle: string;
  productUrl: string | null;
  affiliateUrl: string | null;
  searchUrl: string;
  content: ContentBundle;
  score: ProductScore;
  createdAt: string;
};

type LocalStore = {
  settings: AffiliateSettings;
  runs: HistoryItem[];
};

type GlobalStore = typeof globalThis & {
  __shopeeAffiliateMemoryStore?: LocalStore;
  __shopeeAffiliateSql?: postgres.Sql;
  __shopeeAffiliateSqlReady?: Promise<void>;
};

const globalStore = globalThis as GlobalStore;
const dataDirectory = path.join(process.cwd(), "data");
const localStorePath = path.join(dataDirectory, "shopee-affiliate-ai-agent.json");

function defaultStore(): LocalStore {
  return {
    settings: {
      trackingId: "",
      affiliateBaseLink: "",
      updatedAt: null
    },
    runs: []
  };
}

function hasDatabaseUrl() {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function shouldUseMemoryFallback() {
  return Boolean(process.env.VERCEL);
}

function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }

  if (!globalStore.__shopeeAffiliateSql) {
    const needsSsl = !/localhost|127\.0\.0\.1/i.test(process.env.DATABASE_URL);
    globalStore.__shopeeAffiliateSql = postgres(process.env.DATABASE_URL, {
      max: 1,
      ssl: needsSsl ? "require" : false
    });
  }

  return globalStore.__shopeeAffiliateSql;
}

async function ensurePostgresSchema() {
  if (!globalStore.__shopeeAffiliateSqlReady) {
    const sql = getSql();
    globalStore.__shopeeAffiliateSqlReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS affiliate_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          tracking_id TEXT NOT NULL DEFAULT '',
          affiliate_base_link TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS affiliate_runs (
          id TEXT PRIMARY KEY,
          keyword TEXT NOT NULL,
          product_title TEXT NOT NULL,
          product_url TEXT,
          affiliate_url TEXT,
          search_url TEXT NOT NULL,
          content_json JSONB NOT NULL,
          score_json JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL
        )
      `;
      await sql`
        INSERT INTO affiliate_settings (id, updated_at)
        VALUES (1, NOW())
        ON CONFLICT (id) DO NOTHING
      `;
    })();
  }

  await globalStore.__shopeeAffiliateSqlReady;
}

async function readLocalStore(): Promise<LocalStore> {
  if (shouldUseMemoryFallback()) {
    globalStore.__shopeeAffiliateMemoryStore ??= defaultStore();
    return globalStore.__shopeeAffiliateMemoryStore;
  }

  try {
    if (!existsSync(dataDirectory)) {
      mkdirSync(dataDirectory, { recursive: true });
    }

    if (!existsSync(localStorePath)) {
      const fresh = defaultStore();
      await writeFile(localStorePath, JSON.stringify(fresh, null, 2), "utf8");
      return fresh;
    }

    return JSON.parse(await readFile(localStorePath, "utf8")) as LocalStore;
  } catch {
    globalStore.__shopeeAffiliateMemoryStore ??= defaultStore();
    return globalStore.__shopeeAffiliateMemoryStore;
  }
}

async function writeLocalStore(store: LocalStore) {
  if (shouldUseMemoryFallback()) {
    globalStore.__shopeeAffiliateMemoryStore = store;
    return;
  }

  try {
    if (!existsSync(dataDirectory)) {
      mkdirSync(dataDirectory, { recursive: true });
    }
    await writeFile(localStorePath, JSON.stringify(store, null, 2), "utf8");
  } catch {
    globalStore.__shopeeAffiliateMemoryStore = store;
  }
}

export async function getSettings(): Promise<AffiliateSettings> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT tracking_id, affiliate_base_link, updated_at
      FROM affiliate_settings
      WHERE id = 1
    `) as Array<Record<string, unknown>>;
    const row = rows[0];

    return {
      trackingId: String(row?.tracking_id ?? ""),
      affiliateBaseLink: String(row?.affiliate_base_link ?? ""),
      updatedAt: row?.updated_at ? new Date(String(row.updated_at)).toISOString() : null
    };
  }

  return (await readLocalStore()).settings;
}

export async function saveSettings(settings: Pick<AffiliateSettings, "trackingId" | "affiliateBaseLink">) {
  const updatedAt = new Date().toISOString();

  if (hasDatabaseUrl()) {
    await ensurePostgresSchema();
    const sql = getSql();
    await sql`
      UPDATE affiliate_settings
      SET tracking_id = ${settings.trackingId},
          affiliate_base_link = ${settings.affiliateBaseLink},
          updated_at = ${updatedAt}
      WHERE id = 1
    `;
    return getSettings();
  }

  const store = await readLocalStore();
  store.settings = {
    trackingId: settings.trackingId,
    affiliateBaseLink: settings.affiliateBaseLink,
    updatedAt
  };
  await writeLocalStore(store);
  return store.settings;
}

export async function saveRun(input: RunInput) {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema();
    const sql = getSql();
    await sql`
      INSERT INTO affiliate_runs (
        id, keyword, product_title, product_url, affiliate_url, search_url, content_json, score_json, created_at
      ) VALUES (
        ${input.id},
        ${input.keyword},
        ${input.productTitle},
        ${input.productUrl},
        ${input.affiliateUrl},
        ${input.searchUrl},
        ${sql.json(input.content)},
        ${sql.json(input.score)},
        ${input.createdAt}
      )
    `;
    return;
  }

  const store = await readLocalStore();
  store.runs = [
    {
      id: input.id,
      keyword: input.keyword,
      productTitle: input.productTitle,
      productUrl: input.productUrl,
      affiliateUrl: input.affiliateUrl,
      searchUrl: input.searchUrl,
      content: input.content,
      score: input.score,
      createdAt: input.createdAt
    },
    ...store.runs
  ].slice(0, 50);
  await writeLocalStore(store);
}

export async function listRuns(): Promise<HistoryItem[]> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema();
    const sql = getSql();
    const rows = (await sql`
      SELECT id, keyword, product_title, product_url, affiliate_url, search_url, content_json, score_json, created_at
      FROM affiliate_runs
      ORDER BY created_at DESC
      LIMIT 50
    `) as Array<Record<string, unknown>>;

    return rows.map((row) => ({
      id: String(row.id),
      keyword: String(row.keyword),
      productTitle: String(row.product_title),
      productUrl: row.product_url ? String(row.product_url) : null,
      affiliateUrl: row.affiliate_url ? String(row.affiliate_url) : null,
      searchUrl: String(row.search_url),
      content: row.content_json as ContentBundle,
      score: row.score_json as ProductScore,
      createdAt: new Date(String(row.created_at)).toISOString()
    }));
  }

  return (await readLocalStore()).runs;
}

export async function clearRuns() {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema();
    const sql = getSql();
    await sql`DELETE FROM affiliate_runs`;
    return;
  }

  const store = await readLocalStore();
  store.runs = [];
  await writeLocalStore(store);
}
