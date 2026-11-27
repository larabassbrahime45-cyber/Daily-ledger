"use client";

import { useCallback, useEffect, useState } from "react";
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

function readCodeFromUrl() {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  return (params.get("code") ?? params.get("access") ?? "").trim();
}

function stripCodeFromUrl() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("code") && !url.searchParams.has("access")) return;
  url.searchParams.delete("code");
  url.searchParams.delete("access");
  window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
}

export function useLedger() {
  const [ready, setReady] = useState(false);
  const [needsAccess, setNeedsAccess] = useState(false);
  const [urlCode, setUrlCode] = useState("");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [role, setRoleState] = useState<Role | null>(null);
  const [data, setData] = useState<LedgerData>(EMPTY);

  const loadRemote = useCallback(async () => {
    const savedRole = loadRole();
    setRoleState(savedRole);
    if (savedRole) {
      await apiSetRole(savedRole).catch(() => null);
    }

    const remote = await apiFetchLedger();
    if (remote.configured === false) {
      setData(EMPTY);
      setSyncError(
        "Supabase is not configured on the server yet. Add SUPABASE_URL and the secret key, then reload.",
      );
      setNeedsAccess(false);
      return;
    }

    const local = loadLedger();
    const next = await apiMigrateLedger(local);
    setData(next);
    clearLocalLedger();
    setSyncError(null);
    setNeedsAccess(false);
  }, []);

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
      const code = readCodeFromUrl();
      setUrlCode(code);

      try {
        if (code) {
          const res = await fetch("/api/access", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code }),
          });
          if (res.ok) {
            stripCodeFromUrl();
          }
        }

        await loadRemote();
      } catch (error) {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : "Could not load ledger";
        if (
          message.toLowerCase().includes("unauthorized") ||
          message.includes("401")
        ) {
          setNeedsAccess(true);
          setSyncError(null);
          setData(EMPTY);
        } else {
          setSyncError(message);
          setData(EMPTY);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, [loadRemote]);

  useEffect(() => {
    if (!ready || needsAccess) return;
    const id = window.setInterval(() => {
      void refresh().catch((error) => {
        const message =
          error instanceof Error ? error.message : "Sync refresh failed";
        if (
          message.toLowerCase().includes("unauthorized") ||
          message.includes("401")
        ) {
          setNeedsAccess(true);
        } else {
          setSyncError(message);
        }
      });
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [ready, needsAccess, refresh]);

  const unlock = useCallback(async () => {
    stripCodeFromUrl();
    setUrlCode("");
    await loadRemote();
    setReady(true);
  }, [loadRemote]);

  const setRole = useCallback(async (next: Role | null) => {
    setRoleState(next);
    saveRole(next);
    await apiSetRole(next);
  }, []);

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
      },
    ) => {
      const created = await apiInsertMonthly({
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
    refresh,
  };
}
