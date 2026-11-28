"use client";

import { useEffect, useState } from "react";
import { AccessGate } from "@/components/access-gate";
import { OwnerPanel } from "@/components/owner-panel";
import { RoleGate } from "@/components/role-gate";
import { WorkerPanel } from "@/components/worker-panel";
import { useLedger } from "@/hooks/use-ledger";
import { LocaleProvider, useLocale } from "@/hooks/use-locale";
import type { Role } from "@/lib/types";

const ROLE_KEY = "ledger-role";

function saveRole(role: Role | null) {
  if (typeof window === "undefined") return;
  if (!role) {
    window.localStorage.removeItem(ROLE_KEY);
    return;
  }
  window.localStorage.setItem(ROLE_KEY, role);
}

function ServerSetupNotice() {
  const { t } = useLocale();
  return (
    <div className="app-bg relative flex min-h-dvh flex-col overflow-hidden px-5 pb-10 pt-16">
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6">
        <header className="space-y-3 text-center text-white">
          <p className="font-heading text-5xl font-extrabold tracking-tight">
            {t("brand")}
          </p>
          <h1 className="text-xl font-medium text-[#85c8ff]">
            {t("serverSetupTitle")}
          </h1>
        </header>
        <div className="rounded-[1.75rem] bg-white p-6 shadow-[0_28px_60px_-28px_rgba(7,14,70,0.55)]">
          <p className="text-sm leading-relaxed text-[#46536d]">
            {t("serverSetupHint")}
          </p>
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  const { t } = useLocale();
  const [bootReady, setBootReady] = useState(false);
  const [needsAccess, setNeedsAccess] = useState(false);
  const [needsServerSetup, setNeedsServerSetup] = useState(false);
  const [urlCode, setUrlCode] = useState("");
  const [role, setRoleState] = useState<Role | null>(null);
  const {
    ready,
    syncError,
    data,
    addIncome,
    addDailyExpense,
    addMonthlyExpense,
    addAliExpense,
    removeItem,
  } = useLedger(bootReady && !needsAccess && !needsServerSetup);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      try {
        const params = new URLSearchParams(window.location.search);
        const codeFromLink = params.get("code")?.trim() ?? "";
        if (codeFromLink) {
          setUrlCode(codeFromLink);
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

        // Cursor private/team apps unlock via identity without an access code.
        if (status.unlocked) {
          setNeedsServerSetup(false);
          setNeedsAccess(false);
          setRoleState(null);
          setBootReady(true);
          return;
        }

        // On Vercel (no Cursor identity), LEDGER_ACCESS_CODE is required.
        // Previously !configured skipped the gate and caused Sync: Unauthorized.
        if (!status.configured) {
          setNeedsServerSetup(true);
          setNeedsAccess(false);
          setBootReady(true);
          return;
        }

        setNeedsServerSetup(false);
        setNeedsAccess(true);
        setBootReady(true);
      } catch {
        if (!cancelled) {
          setNeedsServerSetup(true);
          setNeedsAccess(false);
          setRoleState(null);
          setBootReady(true);
        }
      }
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  function setRole(next: Role | null) {
    saveRole(next);
    setRoleState(next);
  }

  async function onUnlocked() {
    const url = new URL(window.location.href);
    if (url.searchParams.has("code")) {
      url.searchParams.delete("code");
      window.history.replaceState({}, "", url.pathname + url.search);
    }
    setNeedsAccess(false);
    setNeedsServerSetup(false);
    setRoleState(null);
  }

  if (!bootReady || (!needsAccess && !needsServerSetup && !ready)) {
    return (
      <div className="app-bg flex min-h-dvh items-center justify-center text-[#8be1e9]">
        {t("loading")}
      </div>
    );
  }

  if (needsServerSetup) {
    return <ServerSetupNotice />;
  }

  if (needsAccess) {
    return <AccessGate initialCode={urlCode} onUnlocked={onUnlocked} />;
  }

  const banner = syncError ? (
    <div className="mx-auto w-full max-w-lg px-4 pt-4">
      <p className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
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

function AdalyaSplash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(false), 1700);
    return () => window.clearTimeout(id);
  }, []);

  if (!visible) return null;

  return (
    <div className="adalya-splash" aria-hidden>
      <p className="adalya-splash-word">Adalya</p>
    </div>
  );
}

export function AppShell() {
  return (
    <LocaleProvider>
      <AdalyaSplash />
      <AppContent />
    </LocaleProvider>
  );
}
