import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { parseRole, roleCookieHeader } from "@/lib/role-session";

export async function POST(request: Request) {
  const identity = await requireAuth(request);
  if (identity instanceof Response) return identity;

  let body: { role?: string | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const role =
    body.role === null || body.role === ""
      ? null
      : parseRole(body.role ?? undefined);

  if (body.role != null && body.role !== "" && !role) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const response = NextResponse.json(
    { ok: true, role },
    { headers: { "Cache-Control": "private, no-store" } },
  );
  response.headers.append("Set-Cookie", roleCookieHeader(role, request));
  return response;
}
