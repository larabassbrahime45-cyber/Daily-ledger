import { getIdentity } from "../../cursor/identity";
import { hasValidAccessCookie, isAccessCodeConfigured } from "@/lib/access";

/**
 * Allow either:
 * - verified Cursor identity (private/team app), or
 * - a valid shared access cookie from LEDGER_ACCESS_CODE (public share link).
 * Never allow anonymous access with no credential.
 *
 * On Vercel there is no Cursor identity, so LEDGER_ACCESS_CODE must be set
 * in Project → Settings → Environment Variables, then open /?code=YOUR_CODE.
 */
export async function requireAuth(
  request: Request,
): Promise<{ ok: true } | Response> {
  const identity = await getIdentity(request);
  if (identity.verified) return { ok: true };

  if (isAccessCodeConfigured() && hasValidAccessCookie(request)) {
    return { ok: true };
  }

  const codeConfigured = isAccessCodeConfigured();
  return Response.json(
    {
      error: codeConfigured
        ? "Unauthorized"
        : "Missing LEDGER_ACCESS_CODE on the server. Add it in Vercel Environment Variables, redeploy, then open /?code=YOUR_CODE.",
      reason: identity.reason,
      needsAccessCode: codeConfigured,
      serverSetupRequired: !codeConfigured,
    },
    {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
