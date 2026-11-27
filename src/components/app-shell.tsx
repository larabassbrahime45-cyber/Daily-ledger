"use client";

import { useLedger } from "@/hooks/use-ledger";
import { LocaleProvider, useLocale } from "@/hooks/use-locale";
import { OwnerPanel } from "@/components/owner-panel";
import { RoleGate } from "@/components/role-gate";
import { WorkerPanel } from "@/components/worker-panel";

function AppContent() {
  const { t } = useLocale();
  const {
    ready,
    role,
    setRole,
    data,
    addIncome,
    addDailyExpense,
    addMonthlyExpense,
    addAliExpense,
    removeItem,
  } = useLedger();

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center app-bg text-[#e8872a]">
        {t("loading")}
      </div>
    );
  }

  if (!role) {
    return <RoleGate onSelect={setRole} />;
  }

  if (role === "worker") {
    return (
      <WorkerPanel
          data={data}
          onSwitchRole={() => setRole(null)}
          onAddIncome={addIncome}
          onAddDailyExpense={addDailyExpense}
          onAddMonthlyExpense={addMonthlyExpense}
          onAddAliExpense={addAliExpense}
          onRemove={removeItem}
        />
    );
  }

  return <OwnerPanel data={data} onSwitchRole={() => setRole(null)} />;
}

export function AppShell() {
  return (
    <LocaleProvider>
      <AppContent />
    </LocaleProvider>
  );
}
