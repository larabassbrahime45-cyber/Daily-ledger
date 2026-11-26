"use client";

import { BriefcaseBusiness, UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/types";

interface RoleGateProps {
  onSelect: (role: Role) => void;
}

export function RoleGate({ onSelect }: RoleGateProps) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden px-5 pb-10 pt-14">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#d9efe6_0%,_transparent_55%),linear-gradient(160deg,#f3f7f4_0%,#e7f0ea_45%,#dce8e1_100%)]" />
      <div className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-[#1f6b57]/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 bottom-24 h-48 w-48 rounded-full bg-[#c4a35a]/20 blur-3xl" />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-10">
        <header className="animate-fade-up space-y-3 text-center">
          <p className="text-sm font-medium tracking-wide text-[#1f6b57]">
            دفتر الحساب اليومي
          </p>
          <h1 className="font-heading text-4xl font-bold leading-tight text-[#12352c]">
            من يدخل الآن؟
          </h1>
          <p className="text-base text-[#3d5c52]">
            اختر دورك للمتابعة. العامل يسجّل المداخيل والمصاريف، والمالك يرى الربح
            والتقارير.
          </p>
        </header>

        <div className="animate-fade-up-delay grid gap-4">
          <button
            type="button"
            onClick={() => onSelect("worker")}
            className="group flex items-center gap-4 rounded-2xl border border-[#1f6b57]/20 bg-white/80 p-5 text-right shadow-[0_12px_40px_-24px_rgba(18,53,44,0.45)] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-[#1f6b57]/40"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#1f6b57] text-white transition group-hover:scale-105">
              <BriefcaseBusiness className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block font-heading text-xl font-semibold text-[#12352c]">
                العامل
              </span>
              <span className="mt-1 block text-sm text-[#4d6b60]">
                تسجيل مدخول اليوم، المصاريف اليومية والشهرية، ومصاريف أستاذ عالي
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelect("owner")}
            className="group flex items-center gap-4 rounded-2xl border border-[#c4a35a]/35 bg-[#12352c] p-5 text-right text-white shadow-[0_12px_40px_-20px_rgba(18,53,44,0.7)] transition duration-300 hover:-translate-y-0.5"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#c4a35a] text-[#12352c] transition group-hover:scale-105">
              <UserRoundCog className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block font-heading text-xl font-semibold">
                المالك
              </span>
              <span className="mt-1 block text-sm text-white/75">
                عرض المدخول، المصروف، الربح الصافي، والرسوم البيانية
              </span>
            </span>
          </button>
        </div>

        <p className="animate-fade-up-delay2 text-center text-xs text-[#5f7a70]">
          البيانات تُحفظ على هذا الجهاز فقط
        </p>
      </div>
    </div>
  );
}

export function RoleSwitchBar({
  role,
  onSwitch,
}: {
  role: Role;
  onSwitch: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-xs text-[#5f7a70]">أنت الآن</p>
        <p className="font-heading text-lg font-semibold text-[#12352c]">
          {role === "owner" ? "المالك" : "العامل"}
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={onSwitch}
        className="border-[#1f6b57]/25 bg-white/70 text-[#1f6b57]"
      >
        تبديل الدور
      </Button>
    </div>
  );
}
