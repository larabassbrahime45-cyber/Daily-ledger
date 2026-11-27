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

/** Mutations (create/delete/migrate) are worker-only; owner is read-only on the API. */
export function requireWorkerRole(request: Request): Response | null {
  const role = readRoleFromRequest(request);
  if (role === "worker") return null;
  return Response.json(
    {
      error:
        role === "owner"
          ? "Owner mode is view-only. Switch to Worker to enter or delete records."
          : "Choose the Worker role before changing ledger data.",
    },
    { status: 403, headers: { "Cache-Control": "private, no-store" } },
  );
}
