import { NextResponse } from "next/server";
import { getIdentity } from "../../../../cursor/identity";
import {
  accessCookieHeader,
  accessTokenForConfiguredCode,
  hasValidAccessCookie,
  isAccessCodeConfigured,
} from "@/lib/access";

/** Mint the shared-access cookie for any visitor when LEDGER_ACCESS_CODE is set. */
function unlockResponse(request: Request) {
  const token = accessTokenForConfiguredCode();
  const headers = new Headers({ "Cache-Control": "private, no-store" });

  if (token) {
    headers.append("Set-Cookie", accessCookieHeader(token, request));
  }

  return { token, headers };
}

export async function GET(request: Request) {
  const identity = await getIdentity(request);
  const { token, headers } = unlockResponse(request);

  return NextResponse.json(
    {
      configured: isAccessCodeConfigured(),
      unlocked: Boolean(
        identity.verified || token || hasValidAccessCookie(request),
      ),
    },
    { headers },
  );
}

export async function POST(request: Request) {
  const identity = await getIdentity(request);
  const { token, headers } = unlockResponse(request);

  if (!token && !identity.verified) {
    return NextResponse.json(
      { error: "Access is not configured on the server" },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  return NextResponse.json({ ok: true }, { headers });
}
