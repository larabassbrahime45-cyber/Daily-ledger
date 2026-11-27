"use client";

import { useEffect, useState } from "react";
import { Dashboard } from "@/components/dashboard";
import { useLedger } from "@/hooks/use-ledger";
import { LocaleProvider, useLocale } from "@/hooks/use-locale";

type Gate = "booting" | "ready" | "blocked";

function AppContent() {
  const { t } = useLocale();
  const [gate, setGate] = useState<Gate>("booting");
  const {
    ready,
    syncError,
    data,
    addIncome,
    addDailyExpense,
    addMonthlyExpense,
    addAliExpense,
    removeItem,
  } = useLedger(gate === "ready");

  useEffect(() => {
    let cancelled = false;

    async function unlock() {
      try {
        const params = new URLSearchParams(window.location.search);
        const codeFromLink = params.get("code")?.trim() ?? "";

        if (codeFromLink) {
          const res = await fetch("/api/access", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: codeFromLink }),
          });
          if (res.ok) {
            const url = new URL(window.location.href);
            url.searchParams.delete("code");
            window.history.replaceState({}, "", url.pathname + url.search);
            if (!cancelled) setGate("ready");
            return;
          }
        }

        const statusRes = await fetch("/api/access", {
          credentials: "same-origin",
        });
        const status = (await statusRes.json().catch(() => ({}))) as {
          configured?: boolean;
          unlocked?: boolean;
        };

        if (cancelled) return;

        // Private Cursor sign-in, or cookie already unlocked, or no shared code
        // configured yet (local / private identity path).
        if (status.unlocked || !status.configured) {
          setGate("ready");
          return;
        }

        setGate("blocked");
      } catch {
        if (!cancelled) setGate("blocked");
      }
    }

    void unlock();
    return () => {
      cancelled = true;
    };
  }, []);

  if (gate === "booting" || (gate === "ready" && !ready)) {
    return (
      <div className="flex min-h-dvh items-center justify-center app-bg text-[#e8872a]">
        {t("loading")}
      </div>
    );
  }

  if (gate === "blocked") {
    return (
      <div className="app-bg flex min-h-dvh items-center justify-center px-5">
        <div className="w-full max-w-sm space-y-3 rounded-[1.5rem] border border-white/10 bg-[#1c1c1e] p-5 text-center">
          <p className="text-sm font-semibold tracking-[0.18em] text-[#e8872a] uppercase">
            {t("brand")}
          </p>
          <p className="text-base text-white">{t("shareLinkRequired")}</p>
          <p className="text-sm text-[#8e8e93]">{t("shareLinkHint")}</p>
        </div>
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
