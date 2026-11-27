import { requireIdentity } from "../../cursor/identity";

/** Every /api/* handler requires a verified Cursor viewer. */
export async function requireAuth(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    identity.headers.set("Cache-Control", "private, no-store");
    return identity;
  }
  return identity;
}
