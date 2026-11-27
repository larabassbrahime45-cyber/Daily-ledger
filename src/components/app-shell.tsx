"use client";

import { AccessGate } from "@/components/access-gate";
import { useLedger } from "@/hooks/use-ledger";
import { LocaleProvider, useLocale } from "@/hooks/use-locale";
import { OwnerPanel } from "@/components/owner-panel";
import { RoleGate } from "@/components/role-gate";
import { WorkerPanel } from "@/components/worker-panel";

function AppContent() {
  const { t } = useLocale();
  const {
    ready,
    needsAccess,
    urlCode,
    unlock,
    syncError,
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

  if (needsAccess) {
    return <AccessGate initialCode={urlCode} onUnlocked={unlock} />;
  }

  if (!role) {
    return <RoleGate onSelect={setRole} />;
  }

  const banner = syncError ? (
    <div className="mx-auto w-full max-w-lg px-4 pt-4">
      <p className="rounded-2xl border border-[#ff453a]/40 bg-[#2a1515] px-3 py-2 text-sm text-[#ff8a80]">
        Sync: {syncError}
      </p>
    </div>
  ) : null;

  if (role === "worker") {
    return (
      <>
        {banner}
        <WorkerPanel
          data={data}
          onSwitchRole={() => setRole(null)}
          onAddIncome={addIncome}
          onAddDailyExpense={addDailyExpense}
          onAddMonthlyExpense={addMonthlyExpense}
          onAddAliExpense={addAliExpense}
          onRemove={removeItem}
        />
      </>
    );
  }

  return (
    <>
      {banner}
      <OwnerPanel data={data} onSwitchRole={() => setRole(null)} />
    </>
  );
}

export function AppShell() {
  return (
    <LocaleProvider>
      <AppContent />
    </LocaleProvider>
  );
}
