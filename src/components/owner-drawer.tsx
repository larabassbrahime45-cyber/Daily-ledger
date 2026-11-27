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
          className="size-10 rounded-2xl border border-[#cad1d8] bg-white text-[#001391] hover:bg-[#eaf4ff]"
          aria-label="Menu"
        >
          <MoreVertical className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-[86%] border-l border-[#cad1d8] bg-white p-0 text-[#070e46] sm:max-w-sm"
      >
        <div className="flex h-full flex-col">
          <SheetHeader className="border-b border-[#e2e6ea] bg-gradient-to-br from-[#001391] to-[#07185f] px-5 pb-4 pt-5 text-white">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-full bg-[#8be1e9] text-[#001391]">
                  <Wallet className="h-6 w-6" />
                </div>
                <div>
                  <SheetTitle className="font-heading text-left text-lg text-white">
                    {t("brand")}
                  </SheetTitle>
                  <p className="text-left text-sm text-[#85c8ff]">
                    {t("owner")}
                  </p>
                </div>
              </div>
              <SheetClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full text-white/80 hover:bg-white/10 hover:text-white"
                >
                  ✕
                </Button>
              </SheetClose>
            </div>
          </SheetHeader>

          <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-5">
            <div className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[#eaf4ff] px-3 py-3">
              <span className="text-[15px] font-medium text-[#001391]">
                {t("todaySummary")}
              </span>
              <span className="icon-tile icon-tile-active">
                <Home className="h-4 w-4" />
              </span>
            </div>

            <div className="space-y-3 rounded-2xl border border-[#e2e6ea] bg-[#f7f8f8] px-3 py-3">
              <div className="space-y-2">
                <Label htmlFor="summary-date" className="text-sm text-[#46536d]">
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
                  className="border-[#cad1d8] bg-white text-[#070e46]"
                />
              </div>
              <SheetClose asChild>
                <button
                  type="button"
                  onClick={() => onDownloadSummary(summaryDate)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[#001391] px-3 py-3 text-left text-white transition hover:bg-[#0a1f9e]"
                >
                  <span className="text-[15px] font-medium">
                    {t("downloadTodaySummary")}
                  </span>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#8be1e9] text-[#001391]">
                    <Download className="h-4 w-4" />
                  </span>
                </button>
              </SheetClose>
            </div>
          </nav>

          <div className="space-y-3 border-t border-[#e2e6ea] px-4 py-5">
            <SheetClose asChild>
              <button
                type="button"
                onClick={onSwitchRole}
                className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-rose-50"
              >
                <span className="text-[15px] font-medium text-rose-600">
                  {t("switchRole")}
                </span>
                <span className="flex size-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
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
