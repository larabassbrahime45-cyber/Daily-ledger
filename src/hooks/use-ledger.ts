"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { loadLedger, loadRole, saveRole } from "@/lib/storage";
import {
  deleteLedgerRow,
  fetchLedger,
  insertAliExpense,
  insertDailyExpense,
  insertIncome,
  insertMonthlyExpense,
  migrateLocalLedgerIfNeeded,
} from "@/lib/supabase-ledger";
import type {
  AliExpense,
  DailyExpense,
  IncomeEntry,
  LedgerData,
  MonthlyExpense,
  Role,
} from "@/lib/types";
import { todayISO, currentMonthISO } from "@/lib/format";

const EMPTY: LedgerData = {
  incomes: [],
  dailyExpenses: [],
  monthlyExpenses: [],
  aliExpenses: [],
};

export function useLedger() {
  const [ready, setReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [role, setRoleState] = useState<Role | null>(null);
  const [data, setData] = useState<LedgerData>(EMPTY);
  const channelRef = useRef<ReturnType<
    ReturnType<typeof createClient>["channel"]
  > | null>(null);

  const refresh = useCallback(async () => {
    const next = await fetchLedger();
    setData(next);
    setSyncError(null);
    return next;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      setRoleState(loadRole());
      try {
        // Ensure schema exists when DB password is configured on the host.
        await fetch("/api/setup", { method: "POST" }).catch(() => null);

        const local = loadLedger();
        const next = await migrateLocalLedgerIfNeeded(local);
        if (cancelled) return;
        setData(next);
        setSyncError(null);
      } catch (error) {
        if (cancelled) return;
        const message =
          error && typeof error === "object" && "message" in error
            ? String((error as { message: string }).message)
            : "Could not load ledger from Supabase";
        setSyncError(message);
        setData(EMPTY);
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;

    const supabase = createClient();
    const channel = supabase
      .channel("ledger-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "incomes" },
        () => {
          void refresh().catch((error) =>
            setSyncError(
              error instanceof Error ? error.message : "Realtime refresh failed",
            ),
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "daily_expenses" },
        () => {
          void refresh().catch((error) =>
            setSyncError(
              error instanceof Error ? error.message : "Realtime refresh failed",
            ),
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "monthly_expenses" },
        () => {
          void refresh().catch((error) =>
            setSyncError(
              error instanceof Error ? error.message : "Realtime refresh failed",
            ),
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "ali_expenses" },
        () => {
          void refresh().catch((error) =>
            setSyncError(
              error instanceof Error ? error.message : "Realtime refresh failed",
            ),
          );
        },
      )
      .subscribe((status, err) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setSyncError(err?.message ?? `Realtime ${status}`);
        }
      });

    channelRef.current = channel;

    return () => {
      void supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [ready, refresh]);

  const setRole = useCallback((next: Role | null) => {
    setRoleState(next);
    saveRole(next);
  }, []);

  const addIncome = useCallback(
    async (
      input: Omit<IncomeEntry, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await insertIncome({
        date: input.date ?? todayISO(),
        amount: input.amount,
        kind: input.kind,
        bankName: input.bankName,
        note: input.note,
      });
      setData((prev) => ({
        ...prev,
        incomes: [created, ...prev.incomes.filter((i) => i.id !== created.id)],
      }));
    },
    [],
  );

  const addDailyExpense = useCallback(
    async (
      input: Omit<DailyExpense, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await insertDailyExpense({
        date: input.date ?? todayISO(),
        amount: input.amount,
        description: input.description,
        location: input.location,
      });
      setData((prev) => ({
        ...prev,
        dailyExpenses: [
          created,
          ...prev.dailyExpenses.filter((i) => i.id !== created.id),
        ],
      }));
    },
    [],
  );

  const addMonthlyExpense = useCallback(
    async (
      input: Omit<MonthlyExpense, "id" | "createdAt" | "month"> & {
        month?: string;
      },
    ) => {
      const created = await insertMonthlyExpense({
        month: input.month ?? currentMonthISO(),
        amount: input.amount,
        description: input.description,
        location: input.location,
      });
      setData((prev) => ({
        ...prev,
        monthlyExpenses: [
          created,
          ...prev.monthlyExpenses.filter((i) => i.id !== created.id),
        ],
      }));
    },
    [],
  );

  const addAliExpense = useCallback(
    async (
      input: Omit<AliExpense, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await insertAliExpense({
        date: input.date ?? todayISO(),
        amount: input.amount,
        description: input.description,
        location: input.location,
      });
      setData((prev) => ({
        ...prev,
        aliExpenses: [
          created,
          ...prev.aliExpenses.filter((i) => i.id !== created.id),
        ],
      }));
    },
    [],
  );

  const removeItem = useCallback(
    async (
      kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
      id: string,
    ) => {
      await deleteLedgerRow(kind, id);
      setData((prev) => ({
        ...prev,
        [kind]: prev[kind].filter((item) => item.id !== id),
      }));
    },
    [],
  );

  return {
    ready,
    syncError,
    role,
    setRole,
    data,
    addIncome,
    addDailyExpense,
    addMonthlyExpense,
    addAliExpense,
    removeItem,
    refresh,
  };
}
