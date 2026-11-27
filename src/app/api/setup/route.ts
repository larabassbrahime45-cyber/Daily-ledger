import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import pg from "pg";
import { supabaseUrl } from "@/utils/supabase/env";

function projectRefFromUrl(url: string) {
  try {
    const host = new URL(url).hostname;
    return host.split(".")[0] ?? "";
  } catch {
    return "";
  }
}

export async function POST() {
  const password = process.env.SUPABASE_DB_PASSWORD?.trim() ?? "";
  const ref = projectRefFromUrl(supabaseUrl);

  if (!password || !ref) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Missing SUPABASE_DB_PASSWORD or NEXT_PUBLIC_SUPABASE_URL. Add the database password, then retry setup.",
      },
      { status: 503 },
    );
  }

  const sqlPath = path.join(
    process.cwd(),
    "supabase/migrations/001_ledger.sql",
  );
  const sql = await readFile(sqlPath, "utf8");

  const connectionString = `postgresql://postgres.${ref}:${encodeURIComponent(password)}@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`;

  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    await client.query(sql);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Setup failed";
    // Fallback direct db host
    try {
      const direct = new pg.Client({
        connectionString: `postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`,
        ssl: { rejectUnauthorized: false },
      });
      await direct.connect();
      await direct.query(sql);
      await direct.end();
      return NextResponse.json({ ok: true, via: "direct" });
    } catch (directError) {
      const directMessage =
        directError instanceof Error ? directError.message : "Direct setup failed";
      return NextResponse.json(
        { ok: false, error: message, directError: directMessage },
        { status: 500 },
      );
    }
  } finally {
    try {
      await client.end();
    } catch {
      /* ignore */
    }
  }
}

export async function GET() {
  return POST();
}
