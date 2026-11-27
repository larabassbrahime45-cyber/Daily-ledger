import type { Role } from "@/lib/types";

export const ROLE_COOKIE = "ledger_role";

export function parseRole(value: string | undefined | null): Role | null {
  if (value === "worker" || value === "owner") return value;
  return null;
}

export function readRoleFromRequest(request: Request): Role | null {
  const header = request.headers.get("x-ledger-role");
  const fromHeader = parseRole(header);
  if (fromHeader) return fromHeader;

  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ROLE_COOKIE}=`));
  if (!match) return null;
  return parseRole(decodeURIComponent(match.slice(ROLE_COOKIE.length + 1)));
}

export function roleCookieHeader(role: Role | null) {
  if (!role) {
    return `${ROLE_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
  }
  return `${ROLE_COOKIE}=${encodeURIComponent(role)}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`;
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
