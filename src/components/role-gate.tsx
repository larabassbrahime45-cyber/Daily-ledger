"use client";

import type { ReactNode } from "react";
import { BriefcaseBusiness, UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/hooks/use-locale";
import type { Role } from "@/lib/types";

interface RoleGateProps {
  onSelect: (role: Role) => void | Promise<void>;
}

export function RoleGate({ onSelect }: RoleGateProps) {
  const { t } = useLocale();

  return (
    <div className="app-bg relative flex min-h-dvh flex-col overflow-hidden px-5 pb-10 pt-14">
      <div className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-[#e8872a]/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 bottom-24 h-48 w-48 rounded-full bg-[#e8872a]/10 blur-3xl" />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-10">
        <header className="animate-fade-up space-y-3 text-center">
          <p className="text-sm font-semibold tracking-[0.18em] text-[#e8872a] uppercase">
            {t("brand")}
          </p>
          <h1 className="font-heading text-4xl font-bold leading-tight text-white">
            {t("whoEnters")}
          </h1>
        </header>

        <div className="animate-fade-up-delay grid gap-4">
          <button
            type="button"
            onClick={() => void onSelect("worker")}
            className="group flex items-center gap-4 rounded-[1.35rem] border border-white/10 bg-[#1c1c1e] p-5 text-left shadow-[0_20px_50px_-28px_rgba(0,0,0,0.8)] transition duration-300 hover:-translate-y-0.5 hover:border-[#e8872a]/40"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#2c2c2e] text-[#e8872a] transition group-hover:scale-105 group-hover:border group-hover:border-[#e8872a]">
              <BriefcaseBusiness className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block font-heading text-xl font-semibold text-white">
                {t("worker")}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => void onSelect("owner")}
            className="group flex items-center gap-4 rounded-[1.35rem] border border-[#e8872a]/35 bg-[#1a120a] p-5 text-left text-white shadow-[0_20px_50px_-20px_rgba(232,135,42,0.45)] transition duration-300 hover:-translate-y-0.5"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#e8872a] text-[#1a0f05] transition group-hover:scale-105">
              <UserRoundCog className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block font-heading text-xl font-semibold">
                {t("owner")}
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function RoleSwitchBar({
  role,
  onSwitch,
  trailing,
}: {
  role: Role;
  onSwitch: () => void;
  trailing?: ReactNode;
}) {
  const { t } = useLocale();

  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-xs text-[#8e8e93]">{t("youAreNow")}</p>
        <p className="font-heading text-lg font-semibold text-white">
          {role === "owner" ? t("owner") : t("worker")}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {trailing}
        {!trailing && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onSwitch}
            className="rounded-xl border border-white/10 bg-[#2c2c2e] text-white hover:bg-[#3a3a3c]"
          >
            {t("switchRole")}
          </Button>
        )}
      </div>
    </div>
  );
}
