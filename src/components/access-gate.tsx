"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/hooks/use-locale";

export function AccessGate({
  initialCode = "",
  onUnlocked,
}: {
  initialCode?: string;
  onUnlocked: () => void | Promise<void>;
}) {
  const { t } = useLocale();
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/access", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof body.error === "string" ? body.error : "Wrong access code",
        );
      }
      await onUnlocked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wrong access code");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app-bg relative flex min-h-dvh flex-col overflow-hidden px-5 pb-10 pt-16">
      <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-[#85c8ff]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-20 h-56 w-56 rounded-full bg-[#8be1e9]/20 blur-3xl" />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8">
        <header className="animate-fade-up space-y-4 text-center text-white">
          <p className="font-heading text-5xl font-extrabold tracking-tight drop-shadow-sm">
            {t("brand")}
          </p>
          <p className="text-base text-[#85c8ff]">{t("dashboardSubtitle")}</p>
        </header>

        <form
          onSubmit={submit}
          className="animate-fade-up-delay space-y-5 rounded-[1.75rem] bg-white p-6 shadow-[0_28px_60px_-28px_rgba(7,14,70,0.55)]"
        >
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-bold text-[#070e46]">
              {t("accessTitle")}
            </h1>
            <p className="text-sm text-[#46536d]">{t("accessHint")}</p>
          </div>
          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="access-code" className="text-[#070e46]">
              {t("accessCode")}
            </Label>
            <Input
              id="access-code"
              type="password"
              autoComplete="current-password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="h-12 rounded-2xl border-[#cad1d8] bg-[#f7f8f8] text-[#070e46]"
            />
          </div>
          <Button
            type="submit"
            disabled={saving || !code.trim()}
            className="h-12 w-full rounded-2xl bg-[#001391] text-base font-semibold text-white hover:bg-[#0a1f9e]"
          >
            {saving ? t("loading") : t("accessContinue")}
          </Button>
        </form>
      </div>
    </div>
  );
}
