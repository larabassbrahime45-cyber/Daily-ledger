import type { Role } from "@/lib/types";

export const ROLE_COOKIE = "ledger_role";

export function parseRole(value: string | undefined | null): Role | null {
  if (value === "worker" || value === "owner") return value;
  return null;
}

/** Role comes only from the HttpOnly cookie — never from a client-controlled header. */
export function readRoleFromRequest(request: Request): Role | null {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ROLE_COOKIE}=`));
  if (!match) return null;
  return parseRole(decodeURIComponent(match.slice(ROLE_COOKIE.length + 1)));
}

export function roleCookieHeader(role: Role | null, request?: Request) {
  const secure =
    !request ||
    new URL(request.url).protocol === "https:" ||
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.CURSOR_APP_ID) ||
    Boolean(process.env.VERCEL);

  const base =
    role === null
      ? `${ROLE_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`
      : `${ROLE_COOKIE}=${encodeURIComponent(role)}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`;

  return secure ? `${base}; Secure` : base;
}

function roleDenied(message: string) {
  return Response.json(
    { error: message },
    { status: 403, headers: { "Cache-Control": "private, no-store" } },
  );
}

/** Creates are worker-only. */
export function requireWorkerRole(request: Request): Response | null {
  const role = readRoleFromRequest(request);
  if (role === "worker") return null;
  return roleDenied(
    role === "owner"
      ? "Owner mode cannot add records. Switch to Worker to enter data, or delete from Owner."
      : "Choose the Worker role before adding ledger data.",
  );
}

/** Deletes are allowed for Worker and Owner. */
export function requireDeleteRole(request: Request): Response | null {
  const role = readRoleFromRequest(request);
  if (role === "worker" || role === "owner") return null;
  return roleDenied("Choose Worker or Owner before deleting ledger data.");
}
