"use client";

import { type ReactNode } from "react";
import {
  ChartColumn,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  PieChart,
  Receipt,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLocale } from "@/hooks/use-locale";

export type OwnerView = "summary" | "banks" | "reports" | "analysis" | "expenses";

interface OwnerDrawerProps {
  view: OwnerView;
  onNavigate: (view: OwnerView) => void;
  onSwitchRole: () => void;
}

export function OwnerDrawer({
  view,
  onNavigate,
  onSwitchRole,
}: OwnerDrawerProps) {
  const { t } = useLocale();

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
          <Menu className="h-5 w-5" />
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
            <NavItem
              label={t("navDashboard")}
              active={view === "summary"}
              icon={<LayoutDashboard className="h-4 w-4" />}
              onClick={() => onNavigate("summary")}
            />
            <NavItem
              label={t("navBanks")}
              active={view === "banks"}
              icon={<Landmark className="h-4 w-4" />}
              onClick={() => onNavigate("banks")}
            />
            <NavItem
              label={t("navReports")}
              active={view === "reports"}
              icon={<PieChart className="h-4 w-4" />}
              onClick={() => onNavigate("reports")}
            />
            <NavItem
              label={t("navAnalysis")}
              active={view === "analysis"}
              icon={<ChartColumn className="h-4 w-4" />}
              onClick={() => onNavigate("analysis")}
            />
            <NavItem
              label={t("navExpenses")}
              active={view === "expenses"}
              icon={<Receipt className="h-4 w-4" />}
              onClick={() => onNavigate("expenses")}
            />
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

function NavItem({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <SheetClose asChild>
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left ${
          active ? "bg-[#eaf4ff]" : "hover:bg-[#f7f8f8]"
        }`}
      >
        <span
          className={`text-[15px] font-medium ${active ? "text-[#001391]" : "text-[#070e46]"}`}
        >
          {label}
        </span>
        <span className={active ? "icon-tile icon-tile-active" : "icon-tile"}>
          {icon}
        </span>
      </button>
    </SheetClose>
  );
}
