import { requireIdentity } from "../../cursor/identity";

/** Every /api/* handler must have a verified Cursor viewer (private/team apps). */
export async function requireAuth(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    identity.headers.set("Cache-Control", "private, no-store");
    return identity;
  }
  return identity;
}
