import { getIdentity } from "../../cursor/identity";
import { hasValidAccessCookie, isAccessCodeConfigured } from "@/lib/access";

/**
 * Allow either:
 * - verified Cursor identity (private/team app), or
 * - a valid shared access cookie from LEDGER_ACCESS_CODE (public share link).
 * Never allow anonymous access with no credential.
 */
export async function requireAuth(
  request: Request,
): Promise<{ ok: true } | Response> {
  const identity = await getIdentity(request);
  if (identity.verified) return { ok: true };

  if (isAccessCodeConfigured() && hasValidAccessCookie(request)) {
    return { ok: true };
  }

  return Response.json(
    {
      error: "Unauthorized",
      reason: identity.reason,
      needsAccessCode: isAccessCodeConfigured(),
    },
    {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
