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
    <div className="app-bg relative flex min-h-dvh flex-col overflow-hidden px-5 pb-10 pt-16">
      <div className="pointer-events-none absolute left-[-10%] top-[15%] h-72 w-72 rounded-full bg-[#85c8ff]/30 blur-3xl" />
      <div className="pointer-events-none absolute right-[-15%] bottom-[10%] h-64 w-64 rounded-full bg-[#8be1e9]/25 blur-3xl" />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-10">
        <header className="animate-fade-up space-y-3 text-center text-white">
          <p className="font-heading text-5xl font-extrabold tracking-tight">
            {t("brand")}
          </p>
          <h1 className="text-xl font-medium text-[#85c8ff]">{t("whoEnters")}</h1>
        </header>

        <div className="animate-fade-up-delay grid gap-4">
          <button
            type="button"
            onClick={() => void onSelect("worker")}
            className="group flex items-center gap-4 rounded-[1.5rem] bg-white/95 p-5 text-left shadow-[0_22px_44px_-28px_rgba(7,14,70,0.55)] transition duration-300 hover:-translate-y-0.5"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#eaf4ff] text-[#001391] transition group-hover:scale-105">
              <BriefcaseBusiness className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block font-heading text-xl font-semibold text-[#070e46]">
                {t("worker")}
              </span>
              <span className="mt-1 block text-sm text-[#46536d]">
                {t("workerDesc")}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => void onSelect("owner")}
            className="group flex items-center gap-4 rounded-[1.5rem] bg-gradient-to-br from-[#001391] to-[#07185f] p-5 text-left text-white shadow-[0_22px_44px_-20px_rgba(0,19,145,0.7)] transition duration-300 hover:-translate-y-0.5"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#8be1e9] text-[#001391] transition group-hover:scale-105">
              <UserRoundCog className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block font-heading text-xl font-semibold">
                {t("owner")}
              </span>
              <span className="mt-1 block text-sm text-[#85c8ff]">
                {t("ownerDesc")}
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
        <p className="text-xs font-medium tracking-wide text-[#85c8ff] uppercase">
          {t("brand")}
        </p>
        <p className="font-heading text-lg font-semibold text-[#070e46]">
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
            className="rounded-xl border border-[#cad1d8] bg-white text-[#001391] hover:bg-[#eaf4ff]"
          >
            {t("switchRole")}
          </Button>
        )}
      </div>
    </div>
  );
}
