"use client";

import { useEffect, useState } from "react";
import { Dashboard } from "@/components/dashboard";
import { useLedger } from "@/hooks/use-ledger";
import { LocaleProvider, useLocale } from "@/hooks/use-locale";

function AppContent() {
  const { t } = useLocale();
  const [unlocked, setUnlocked] = useState(false);
  const {
    ready,
    syncError,
    data,
    addIncome,
    addDailyExpense,
    addMonthlyExpense,
    addAliExpense,
    removeItem,
  } = useLedger(unlocked);

  useEffect(() => {
    let cancelled = false;

    async function unlock() {
      try {
        // Strip any leftover ?code= from older share links without sending it.
        const url = new URL(window.location.href);
        if (url.searchParams.has("code")) {
          url.searchParams.delete("code");
          window.history.replaceState({}, "", url.pathname + url.search);
        }

        await fetch("/api/access", {
          method: "POST",
          credentials: "same-origin",
        });
      } catch {
        // Still try the dashboard; private Cursor identity may cover APIs.
      } finally {
        if (!cancelled) setUnlocked(true);
      }
    }

    void unlock();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!unlocked || !ready) {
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
