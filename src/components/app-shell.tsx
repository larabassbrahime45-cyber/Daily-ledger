"use client";

import { useLedger } from "@/hooks/use-ledger";
import { OwnerPanel } from "@/components/owner-panel";
import { RoleGate } from "@/components/role-gate";
import { WorkerPanel } from "@/components/worker-panel";

export function AppShell() {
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
      <div className="flex min-h-dvh items-center justify-center bg-[#eef5f1] text-[#1f6b57]">
        جاري التحميل...
      </div>
    );
  }

  if (!role) {
    return <RoleGate onSelect={setRole} />;
  }

  if (role === "worker") {
    return (
      <div className="app-bg min-h-dvh">
        <WorkerPanel
          data={data}
          onSwitchRole={() => setRole(null)}
          onAddIncome={addIncome}
          onAddDailyExpense={addDailyExpense}
          onAddMonthlyExpense={addMonthlyExpense}
          onAddAliExpense={addAliExpense}
          onRemove={removeItem}
        />
      </div>
    );
  }

  return (
    <div className="app-bg min-h-dvh">
      <OwnerPanel data={data} onSwitchRole={() => setRole(null)} />
    </div>
  );
}
