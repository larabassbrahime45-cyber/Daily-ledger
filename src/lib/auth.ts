import { getIdentity } from "../../cursor/identity";

/**
 * Private/team: Cursor gate signs viewers in and identity is present.
 * Public: visitors have no identity header — allow shared ledger access
 * so anyone with the link can open the app without Cursor sign-in.
 */
export async function requireAuth(
  request: Request,
): Promise<{ ok: true } | Response> {
  const identity = await getIdentity(request);
  if (identity.verified) return { ok: true };

  if (identity.reason === "missing_header") {
    return { ok: true };
  }

  return Response.json(
    { error: "Unauthorized", reason: identity.reason },
    {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
