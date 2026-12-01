"use client";

import { useCallback, useEffect, useState } from "react";
import { loadLedger, clearLocalLedger } from "@/lib/storage";
import {
  apiDelete,
  apiFetchLedger,
  apiInsertAli,
  apiInsertDaily,
  apiInsertIncome,
  apiInsertMonthly,
  apiMigrateLedger,
} from "@/lib/ledger-api";
import type {
  AliExpense,
  DailyExpense,
  IncomeEntry,
  LedgerData,
  MonthlyExpense,
} from "@/lib/types";
import { todayISO, currentMonthISO } from "@/lib/format";

const EMPTY: LedgerData = {
  incomes: [],
  dailyExpenses: [],
  monthlyExpenses: [],
  aliExpenses: [],
};

const POLL_MS = 8_000;

export function useLedger(enabled = true) {
  const [ready, setReady] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [data, setData] = useState<LedgerData>(EMPTY);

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
    if (!enabled) {
      setReady(false);
      return;
    }

    let cancelled = false;

    async function boot() {
      try {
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
        const next = await apiMigrateLedger(local);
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
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !ready) return;
    const id = window.setInterval(() => {
      void refresh().catch((error) =>
        setSyncError(
          error instanceof Error ? error.message : "Sync refresh failed",
        ),
      );
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [enabled, ready, refresh]);

  const addIncome = useCallback(
    async (
      input: Omit<IncomeEntry, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await apiInsertIncome({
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
      setSyncError(null);
    },
    [],
  );

  const addDailyExpense = useCallback(
    async (
      input: Omit<DailyExpense, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await apiInsertDaily({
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
      setSyncError(null);
    },
    [],
  );

  const addMonthlyExpense = useCallback(
    async (
      input: Omit<MonthlyExpense, "id" | "createdAt" | "month"> & {
        month?: string;
        date?: string;
      },
    ) => {
      const date = input.date;
      const created = await apiInsertMonthly({
        month: date ? date.slice(0, 7) : (input.month ?? currentMonthISO()),
        date,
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
      setSyncError(null);
    },
    [],
  );

  const addAliExpense = useCallback(
    async (
      input: Omit<AliExpense, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const created = await apiInsertAli({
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
      setSyncError(null);
    },
    [],
  );

  const removeItem = useCallback(
    async (
      kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
      id: string,
    ) => {
      await apiDelete(kind, id);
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
    data,
    addIncome,
    addDailyExpense,
    addMonthlyExpense,
    addAliExpense,
    removeItem,
    refresh,
  };
}
