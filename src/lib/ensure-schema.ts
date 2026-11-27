import pg from "pg";
import { errorMessage } from "@/lib/errors";
import { LEDGER_SCHEMA_SQL } from "@/lib/ledger-sql";
import { projectRefFromSupabaseUrl } from "@/lib/supabase-url";

let ensured = false;
let lastFailure: string | null = null;
let workingConnectionString: string | null = null;

function isSupabaseHost(connectionString: string) {
  return (
    connectionString.includes(".supabase.co") ||
    connectionString.includes(".pooler.supabase.com")
  );
}

/** Prefer the project's known shared-pooler region, then common fallbacks. */
const POOLER_REGIONS = [
  "eu-central-1",
  "eu-west-1",
  "eu-west-2",
  "us-east-1",
  "us-west-1",
  "ap-southeast-1",
  "ap-northeast-1",
];

function connectionAttempts(ref: string, password: string) {
  const encoded = encodeURIComponent(password);
  const urls: string[] = [];
  // Shared pooler (session) uses 5432; transaction pooler uses 6543.
  for (const region of POOLER_REGIONS) {
    urls.push(
      `postgresql://postgres.${ref}:${encoded}@aws-0-${region}.pooler.supabase.com:5432/postgres`,
    );
  }
  for (const region of POOLER_REGIONS) {
    urls.push(
      `postgresql://postgres.${ref}:${encoded}@aws-0-${region}.pooler.supabase.com:6543/postgres`,
    );
  }
  return urls;
}

async function applyWith(connectionString: string, relaxTls: boolean) {
  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: !relaxTls },
    connectionTimeoutMillis: 5_000,
  });
  try {
    await client.connect();
    await client.query(LEDGER_SCHEMA_SQL);
    return { ok: true as const };
  } catch (error) {
    return {
      ok: false as const,
      error: errorMessage(error, "Schema setup failed"),
    };
  } finally {
    try {
      await client.end();
    } catch {
      /* ignore */
    }
  }
}

/** Idempotent schema apply. Server-only; uses DB password, never exposed to the browser. */
export async function ensureSchema(): Promise<{ ok: boolean; error?: string }> {
  if (ensured) return { ok: true };

  const password = process.env.SUPABASE_DB_PASSWORD?.trim() ?? "";
  const ref = projectRefFromSupabaseUrl(process.env.SUPABASE_URL ?? "");

  if (!password || !ref) {
    lastFailure = "Database password or URL is not configured";
    return { ok: false, error: lastFailure };
  }

  if (workingConnectionString) {
    for (const relaxTls of [false, true]) {
      if (relaxTls && !isSupabaseHost(workingConnectionString)) continue;
      const reused = await applyWith(workingConnectionString, relaxTls);
      if (reused.ok) {
        ensured = true;
        lastFailure = null;
        return { ok: true };
      }
    }
    workingConnectionString = null;
  }

  const attempts = connectionAttempts(ref, password);
  let lastError = "Schema setup failed";

  for (let i = 0; i < attempts.length; i += 3) {
    const batch = attempts.slice(i, i + 3);
    for (const relaxTls of [false, true]) {
      const results = await Promise.all(
        batch.map(async (connectionString) => {
          if (relaxTls && !isSupabaseHost(connectionString)) {
            return {
              connectionString,
              ok: false as const,
              error: "skipped",
            };
          }
          const result = await applyWith(connectionString, relaxTls);
          return { connectionString, ...result };
        }),
      );
      const winner = results.find((result) => result.ok);
      if (winner) {
        workingConnectionString = winner.connectionString;
        ensured = true;
        lastFailure = null;
        return { ok: true };
      }
      for (const result of results) {
        if (!result.ok && result.error && result.error !== "skipped") {
          lastError = result.error;
        }
      }
    }
  }

  lastFailure = lastError;
  return { ok: false, error: lastError };
}

export function schemaFailureMessage() {
  return lastFailure;
}

export function markSchemaEnsured() {
  ensured = true;
  lastFailure = null;
}
