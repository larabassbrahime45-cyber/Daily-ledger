"use client";

import { Dashboard } from "@/components/dashboard";
import { useLedger } from "@/hooks/use-ledger";
import { LocaleProvider, useLocale } from "@/hooks/use-locale";

function AppContent() {
  const { t } = useLocale();
  const {
    ready,
    syncError,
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

  return (
    <>
      {syncError ? (
        <div className="mx-auto w-full max-w-lg px-4 pt-4">
          <p className="rounded-2xl border border-[#ff453a]/40 bg-[#2a1515] px-3 py-2 text-sm text-[#ff8a80]">
            Sync: {syncError}
          </p>
        </div>
      ) : null}
      <Dashboard
        data={data}
        onAddIncome={addIncome}
        onAddDailyExpense={addDailyExpense}
        onAddMonthlyExpense={addMonthlyExpense}
        onAddAliExpense={addAliExpense}
        onRemove={removeItem}
      />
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
