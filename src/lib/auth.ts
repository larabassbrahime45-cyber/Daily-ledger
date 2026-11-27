/** Open shared ledger: no login or access code required. */
export async function requireAuth(_request: Request): Promise<{ ok: true }> {
  return { ok: true };
}
