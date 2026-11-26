"use client";

import { useLocale } from "@/hooks/use-locale";
import type { Locale } from "@/lib/i18n";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-[#1f6b57]/20 bg-white/80 p-1 shadow-sm ${className}`}
      role="group"
      aria-label={t("language")}
    >
      <LangButton
        active={locale === "ar"}
        onClick={() => setLocale("ar")}
        label={t("arabic")}
      />
      <LangButton
        active={locale === "en"}
        onClick={() => setLocale("en")}
        label={t("english")}
      />
    </div>
  );
}

function LangButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? "bg-[#1f6b57] text-white"
          : "text-[#3d5c52] hover:bg-[#e7f0ea]"
      }`}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}

export function LanguageToggleCompact() {
  const { locale, setLocale } = useLocale();
  const next: Locale = locale === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      className="rounded-full border border-[#1f6b57]/25 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#1f6b57]"
    >
      {locale === "ar" ? "EN" : "ع"}
    </button>
  );
}
