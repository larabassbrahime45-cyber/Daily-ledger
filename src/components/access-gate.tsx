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
    <div className="app-bg flex min-h-dvh items-center justify-center px-5">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-[1.5rem] border border-white/10 bg-[#1c1c1e] p-5"
      >
        <div className="space-y-2 text-center">
          <p className="text-sm font-semibold tracking-[0.18em] text-[#e8872a] uppercase">
            {t("brand")}
          </p>
          <h1 className="font-heading text-2xl font-bold text-white">
            {t("accessTitle")}
          </h1>
          <p className="text-sm text-[#8e8e93]">{t("accessHint")}</p>
        </div>
        {error ? (
          <p className="rounded-xl border border-[#ff453a]/40 bg-[#2a1515] px-3 py-2 text-sm text-[#ff8a80]">
            {error}
          </p>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="access-code">{t("accessCode")}</Label>
          <Input
            id="access-code"
            type="password"
            autoComplete="current-password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="bg-[#2c2c2e] text-white"
          />
        </div>
        <Button
          type="submit"
          disabled={saving || !code.trim()}
          className="w-full rounded-2xl bg-[#e8872a] text-[#1a0f05] hover:bg-[#f09a3d]"
        >
          {saving ? t("loading") : t("accessContinue")}
        </Button>
      </form>
    </div>
  );
}
