import { NextResponse } from "next/server";
import {
  accessCookieHeader,
  accessTokenForConfiguredCode,
  isAccessCodeConfigured,
  verifyAccessCode,
} from "@/lib/access";

export async function GET(request: Request) {
  const { hasValidAccessCookie } = await import("@/lib/access");
  return NextResponse.json(
    {
      configured: isAccessCodeConfigured(),
      unlocked: hasValidAccessCookie(request),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  if (!isAccessCodeConfigured()) {
    return NextResponse.json(
      { error: "Access code is not configured on the server" },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  let body: { code?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const code = typeof body.code === "string" ? body.code.trim() : "";
  if (!verifyAccessCode(code)) {
    return NextResponse.json(
      { error: "Wrong access code" },
      { status: 403, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const token = accessTokenForConfiguredCode();
  if (!token) {
    return NextResponse.json(
      { error: "Access code is not configured on the server" },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } },
  );
  response.headers.append("Set-Cookie", accessCookieHeader(token, request));
  return response;
}
