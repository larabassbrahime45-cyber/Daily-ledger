"use client";

import { useEffect, useState } from "react";
import { OwnerPanel } from "@/components/owner-panel";
import { RoleGate } from "@/components/role-gate";
import { WorkerPanel } from "@/components/worker-panel";
import { useLedger } from "@/hooks/use-ledger";
import { LocaleProvider, useLocale } from "@/hooks/use-locale";
import type { Role } from "@/lib/types";

const ROLE_KEY = "ledger-role";

function loadRole(): Role | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(ROLE_KEY);
  return value === "owner" || value === "worker" ? value : null;
}

function saveRole(role: Role | null) {
  if (typeof window === "undefined") return;
  if (!role) {
    window.localStorage.removeItem(ROLE_KEY);
    return;
  }
  window.localStorage.setItem(ROLE_KEY, role);
}

function AppContent() {
  const { t } = useLocale();
  const [unlocked, setUnlocked] = useState(false);
  const [role, setRoleState] = useState<Role | null>(null);
  const [roleReady, setRoleReady] = useState(false);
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
        // Private Cursor identity may still cover APIs.
      } finally {
        if (!cancelled) {
          setRoleState(loadRole());
          setRoleReady(true);
          setUnlocked(true);
        }
      }
    }

    void unlock();
    return () => {
      cancelled = true;
    };
  }, []);

  function setRole(next: Role | null) {
    saveRole(next);
    setRoleState(next);
  }

  if (!unlocked || !ready || !roleReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center app-bg text-[#e8872a]">
        {t("loading")}
      </div>
    );
  }

  const banner = syncError ? (
    <div className="mx-auto w-full max-w-lg px-4 pt-4">
      <p className="rounded-2xl border border-[#ff453a]/40 bg-[#2a1515] px-3 py-2 text-sm text-[#ff8a80]">
        Sync: {syncError}
      </p>
    </div>
  ) : null;

  if (!role) {
    return (
      <>
        {banner}
        <RoleGate onSelect={setRole} />
      </>
    );
  }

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
