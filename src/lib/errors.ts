/** Normalize thrown values (Supabase plain objects, Errors, strings) into a message. */
export function errorMessage(error: unknown, fallback = "Unexpected error"): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  if (error && typeof error === "object") {
    const record = error as { message?: unknown; error?: unknown; details?: unknown };
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message;
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error;
    }
    if (typeof record.details === "string" && record.details.trim()) {
      return record.details;
    }
  }
  return fallback;
}
