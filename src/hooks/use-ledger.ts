"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadLedger, loadRole, saveRole, clearLocalLedger } from "@/lib/storage";
import {
  apiDelete,
  apiFetchLedger,
  apiInsertAli,
  apiInsertDaily,
  apiInsertIncome,
  apiInsertMonthly,
  apiMigrateLedger,
  apiSetRole,
} from "@/lib/ledger-api";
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

const POLL_MS = 8_000;

export function useLedger() {
  const [ready, setReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [role, setRoleState] = useState<Role | null>(null);
  const [data, setData] = useState<LedgerData>(EMPTY);
  const roleRef = useRef<Role | null>(null);

  const refresh = useCallback(async () => {
    const next = await apiFetchLedger();
    setData({
      incomes: next.incomes ?? [],
      dailyExpenses: next.dailyExpenses ?? [],
      monthlyExpenses: next.monthlyExpenses ?? [],
      aliExpenses: next.aliExpenses ?? [],
    });
    setSyncError(null);
    return next;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      const savedRole = loadRole();
      setRoleState(savedRole);
      roleRef.current = savedRole;

      try {
        if (savedRole) {
          await apiSetRole(savedRole).catch(() => null);
        }

        const remote = await apiFetchLedger();
        if (cancelled) return;

        if (remote.configured === false) {
          setData(EMPTY);
          setSyncError(
            "Supabase is not configured on the server yet. Add SUPABASE_URL and the secret key, then reload.",
          );
          return;
        }

        const local = loadLedger();
        const next = await apiMigrateLedger(local, savedRole);
        if (cancelled) return;
        setData(next);
        clearLocalLedger();
        setSyncError(null);
      } catch (error) {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : "Could not load ledger";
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
    const id = window.setInterval(() => {
      void refresh().catch((error) =>
        setSyncError(
          error instanceof Error ? error.message : "Sync refresh failed",
        ),
      );
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [ready, refresh]);

  const setRole = useCallback((next: Role | null) => {
    setRoleState(next);
    roleRef.current = next;
    saveRole(next);
    void apiSetRole(next).catch(() => null);
  }, []);

  const addIncome = useCallback(
    async (
      input: Omit<IncomeEntry, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await apiInsertIncome(
        {
          date: input.date ?? todayISO(),
          amount: input.amount,
          kind: input.kind,
          bankName: input.bankName,
          note: input.note,
        },
        roleRef.current,
      );
      setData((prev) => ({
        ...prev,
        incomes: [created, ...prev.incomes.filter((i) => i.id !== created.id)],
      }));
      setSyncError(null);
    },
    [],
  );

  const addDailyExpense = useCallback(
    async (
      input: Omit<DailyExpense, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await apiInsertDaily(
        {
          date: input.date ?? todayISO(),
          amount: input.amount,
          description: input.description,
          location: input.location,
        },
        roleRef.current,
      );
      setData((prev) => ({
        ...prev,
        dailyExpenses: [
          created,
          ...prev.dailyExpenses.filter((i) => i.id !== created.id),
        ],
      }));
      setSyncError(null);
    },
    [],
  );

  const addMonthlyExpense = useCallback(
    async (
      input: Omit<MonthlyExpense, "id" | "createdAt" | "month"> & {
        month?: string;
      },
    ) => {
      const created = await apiInsertMonthly(
        {
          month: input.month ?? currentMonthISO(),
          amount: input.amount,
          description: input.description,
          location: input.location,
        },
        roleRef.current,
      );
      setData((prev) => ({
        ...prev,
        monthlyExpenses: [
          created,
          ...prev.monthlyExpenses.filter((i) => i.id !== created.id),
        ],
      }));
      setSyncError(null);
    },
    [],
  );

  const addAliExpense = useCallback(
    async (
      input: Omit<AliExpense, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await apiInsertAli(
        {
          date: input.date ?? todayISO(),
          amount: input.amount,
          description: input.description,
          location: input.location,
        },
        roleRef.current,
      );
      setData((prev) => ({
        ...prev,
        aliExpenses: [
          created,
          ...prev.aliExpenses.filter((i) => i.id !== created.id),
        ],
      }));
      setSyncError(null);
    },
    [],
  );

  const removeItem = useCallback(
    async (
      kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
      id: string,
    ) => {
      await apiDelete(kind, id, roleRef.current);
      setData((prev) => ({
        ...prev,
        [kind]: prev[kind].filter((item) => item.id !== id),
      }));
      setSyncError(null);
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
