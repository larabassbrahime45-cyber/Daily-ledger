import { createHmac, timingSafeEqual } from "node:crypto";

export const ACCESS_COOKIE = "ledger_access";

function accessCode() {
  return process.env.LEDGER_ACCESS_CODE?.trim() ?? "";
}

export function isAccessCodeConfigured() {
  return Boolean(accessCode());
}

function expectedToken(code: string) {
  return createHmac("sha256", code)
    .update("daily-ledger-access-v1")
    .digest("base64url");
}

export function verifyAccessCode(candidate: string) {
  const code = accessCode();
  if (!code || !candidate) return false;
  const left = Buffer.from(candidate);
  const right = Buffer.from(code);
  if (left.length !== right.length) return false;
  try {
    return timingSafeEqual(left, right);
  } catch {
    return false;
  }
}

export function accessTokenForConfiguredCode() {
  const code = accessCode();
  if (!code) return null;
  return expectedToken(code);
}

export function readAccessCookie(request: Request): string | null {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ACCESS_COOKIE}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(ACCESS_COOKIE.length + 1));
}

export function hasValidAccessCookie(request: Request) {
  const expected = accessTokenForConfiguredCode();
  const actual = readAccessCookie(request);
  if (!expected || !actual) return false;
  const left = Buffer.from(actual);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  try {
    return timingSafeEqual(left, right);
  } catch {
    return false;
  }
}

export function accessCookieHeader(token: string | null, request?: Request) {
  const secure =
    !request ||
    new URL(request.url).protocol === "https:" ||
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.CURSOR_APP_ID) ||
    Boolean(process.env.VERCEL);

  const base =
    token === null
      ? `${ACCESS_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`
      : `${ACCESS_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`;

  return secure ? `${base}; Secure` : base;
}
