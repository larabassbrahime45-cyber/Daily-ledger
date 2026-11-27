"use client";

import { useState } from "react";
import {
  Download,
  Home,
  LogOut,
  MoreVertical,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLocale } from "@/hooks/use-locale";
import { normalizeDateInput, todayISO } from "@/lib/format";

interface OwnerDrawerProps {
  onDownloadSummary: (date: string) => void;
  onSwitchRole: () => void;
}

export function OwnerDrawer({
  onDownloadSummary,
  onSwitchRole,
}: OwnerDrawerProps) {
  const { t } = useLocale();
  const [summaryDate, setSummaryDate] = useState(() => todayISO());

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="size-10 rounded-2xl border border-white/10 bg-[#2c2c2e] text-white hover:bg-[#3a3a3c]"
          aria-label="Menu"
        >
          <MoreVertical className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-[86%] border-l border-white/10 bg-[#161618] p-0 text-white sm:max-w-sm"
      >
        <div className="flex h-full flex-col">
          <SheetHeader className="border-b border-white/5 px-5 pb-4 pt-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-[#e8872a] to-[#b45f12] shadow-[0_0_24px_rgba(232,135,42,0.35)]">
                  <Wallet className="h-6 w-6 text-white" />
                </div>
                <div>
                  <SheetTitle className="font-heading text-left text-lg text-white">
                    {t("brand")}
                  </SheetTitle>
                  <p className="text-left text-sm text-[#8e8e93]">
                    {t("owner")}
                  </p>
                </div>
              </div>
              <SheetClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full text-[#8e8e93] hover:bg-white/5 hover:text-white"
                >
                  ✕
                </Button>
              </SheetClose>
            </div>
          </SheetHeader>

          <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-5">
            <DrawerItem
              label={t("todaySummary")}
              icon={<Home className="h-4 w-4" />}
              active
            />

            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#1c1c1e] px-3 py-3">
              <div className="space-y-2">
                <Label
                  htmlFor="summary-date"
                  className="text-sm text-[#8e8e93]"
                >
                  {t("summaryDate")}
                </Label>
                <Input
                  id="summary-date"
                  type="date"
                  value={summaryDate}
                  onChange={(e) => {
                    const next = normalizeDateInput(e.target.value);
                    if (next) setSummaryDate(next);
                  }}
                  className="bg-[#2c2c2e] text-white"
                />
              </div>
              <SheetClose asChild>
                <button
                  type="button"
                  onClick={() => onDownloadSummary(summaryDate)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[#24180e] px-3 py-3 text-left transition hover:bg-[#2e1e10]"
                >
                  <span className="text-[15px] font-medium text-[#e8872a]">
                    {t("downloadTodaySummary")}
                  </span>
                  <span className="icon-tile icon-tile-active">
                    <Download className="h-4 w-4" />
                  </span>
                </button>
              </SheetClose>
            </div>
          </nav>

          <div className="space-y-3 border-t border-white/5 px-4 py-5">
            <SheetClose asChild>
              <button
                type="button"
                onClick={onSwitchRole}
                className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-white/5"
              >
                <span className="text-[15px] font-medium text-[#ff453a]">
                  {t("switchRole")}
                </span>
                <span className="icon-tile text-[#ff453a]">
                  <LogOut className="h-4 w-4" />
                </span>
              </button>
            </SheetClose>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DrawerItem({
  label,
  icon,
  active,
}: {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}) {
  return (
    <div
      className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 ${
        active ? "bg-[#24180e]/80" : ""
      }`}
    >
      <span
        className={`text-[15px] font-medium ${active ? "text-[#e8872a]" : "text-white"}`}
      >
        {label}
      </span>
      <span className={active ? "icon-tile icon-tile-active" : "icon-tile"}>
        {icon}
      </span>
    </div>
  );
}
