"use client";

import type { ReactNode } from "react";
import { useLocale } from "@/hooks/use-locale";

export function AppHeader({ trailing }: { trailing?: ReactNode }) {
  const { t } = useLocale();

  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold tracking-[0.18em] text-[#e8872a] uppercase">
          {t("brand")}
        </p>
        <p className="text-sm text-[#8e8e93]">{t("dashboardSubtitle")}</p>
      </div>
      {trailing}
    </div>
  );
}
