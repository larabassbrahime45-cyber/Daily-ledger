import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

let ensured = false;

function projectRefFromUrl(url: string) {
  try {
    return new URL(url).hostname.split(".")[0] ?? "";
  } catch {
    return "";
  }
}

/** Idempotent schema apply. Server-only; uses DB password, never exposed to the browser. */
export async function ensureSchema(): Promise<{ ok: boolean; error?: string }> {
  if (ensured) return { ok: true };

  const password = process.env.SUPABASE_DB_PASSWORD?.trim() ?? "";
  const url = process.env.SUPABASE_URL?.trim() ?? "";
  const ref = projectRefFromUrl(url);

  if (!password || !ref) {
    return { ok: false, error: "Database password or URL is not configured" };
  }

  const sql = await readFile(
    path.join(process.cwd(), "supabase/migrations/001_ledger.sql"),
    "utf8",
  );

  const attempts = [
    `postgresql://postgres.${ref}:${encodeURIComponent(password)}@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`,
    `postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`,
  ];

  let lastError = "Schema setup failed";
  for (const connectionString of attempts) {
    const client = new pg.Client({
      connectionString,
      ssl: { rejectUnauthorized: true },
    });
    try {
      await client.connect();
      await client.query(sql);
      ensured = true;
      return { ok: true };
    } catch (error) {
      lastError = error instanceof Error ? error.message : lastError;
    } finally {
      try {
        await client.end();
      } catch {
        /* ignore */
      }
    }
  }

  return { ok: false, error: lastError };
}
