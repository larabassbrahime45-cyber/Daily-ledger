"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createId,
  loadLedger,
  loadRole,
  saveLedger,
  saveRole,
} from "@/lib/storage";
import type {
  AliExpense,
  DailyExpense,
  IncomeEntry,
  LedgerData,
  MonthlyExpense,
  Role,
} from "@/lib/types";
import { todayISO, currentMonthISO } from "@/lib/format";

export function useLedger() {
  const [ready, setReady] = useState(false);
  const [role, setRoleState] = useState<Role | null>(null);
  const [data, setData] = useState<LedgerData>({
    incomes: [],
    dailyExpenses: [],
    monthlyExpenses: [],
    aliExpenses: [],
  });

  useEffect(() => {
    setData(loadLedger());
    setRoleState(loadRole());
    setReady(true);
  }, []);

  const updateLedger = useCallback(
    (updater: (prev: LedgerData) => LedgerData) => {
      setData((prev) => {
        const next = updater(prev);
        saveLedger(next);
        return next;
      });
    },
    [],
  );

  const setRole = useCallback((next: Role | null) => {
    setRoleState(next);
    saveRole(next);
  }, []);

  const addIncome = useCallback(
    (input: Omit<IncomeEntry, "id" | "createdAt" | "date"> & { date?: string }) => {
      const entry: IncomeEntry = {
        id: createId(),
        createdAt: new Date().toISOString(),
        date: input.date ?? todayISO(),
        amount: input.amount,
        kind: input.kind,
        bankName: input.bankName,
        note: input.note,
      };
      updateLedger((prev) => ({
        ...prev,
        incomes: [entry, ...prev.incomes],
      }));
    },
    [updateLedger],
  );

  const addDailyExpense = useCallback(
    (
      input: Omit<DailyExpense, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const entry: DailyExpense = {
        id: createId(),
        createdAt: new Date().toISOString(),
        date: input.date ?? todayISO(),
        amount: input.amount,
        description: input.description,
        location: input.location,
      };
      updateLedger((prev) => ({
        ...prev,
        dailyExpenses: [entry, ...prev.dailyExpenses],
      }));
    },
    [updateLedger],
  );

  const addMonthlyExpense = useCallback(
    (
      input: Omit<MonthlyExpense, "id" | "createdAt" | "month"> & {
        month?: string;
      },
    ) => {
      const entry: MonthlyExpense = {
        id: createId(),
        createdAt: new Date().toISOString(),
        month: input.month ?? currentMonthISO(),
        amount: input.amount,
        description: input.description,
        location: input.location,
      };
      updateLedger((prev) => ({
        ...prev,
        monthlyExpenses: [entry, ...prev.monthlyExpenses],
      }));
    },
    [updateLedger],
  );

  const addAliExpense = useCallback(
    (
      input: Omit<AliExpense, "id" | "createdAt" | "date"> & { date?: string },
    ) => {
      const entry: AliExpense = {
        id: createId(),
        createdAt: new Date().toISOString(),
        date: input.date ?? todayISO(),
        amount: input.amount,
        description: input.description,
        location: input.location,
      };
      updateLedger((prev) => ({
        ...prev,
        aliExpenses: [entry, ...prev.aliExpenses],
      }));
    },
    [updateLedger],
  );

  const removeItem = useCallback(
    (
      kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
      id: string,
    ) => {
      updateLedger((prev) => ({
        ...prev,
        [kind]: prev[kind].filter((item) => item.id !== id),
      }));
    },
    [updateLedger],
  );

  return {
    ready,
    role,
    setRole,
    data,
    addIncome,
    addDailyExpense,
    addMonthlyExpense,
    addAliExpense,
    removeItem,
  };
}
