import { requireIdentity } from "../../cursor/identity";

/** Require a signed-in Cursor viewer (or local simulated viewer) for API routes. */
export async function requireAuth(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    identity.headers.set("Cache-Control", "private, no-store");
    return identity;
  }
  return identity;
}

