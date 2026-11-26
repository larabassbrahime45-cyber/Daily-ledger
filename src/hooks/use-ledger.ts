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

  const persist = useCallback((next: LedgerData) => {
    setData(next);
    saveLedger(next);
  }, []);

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
      persist({ ...data, incomes: [entry, ...data.incomes] });
    },
    [data, persist],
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
      persist({ ...data, dailyExpenses: [entry, ...data.dailyExpenses] });
    },
    [data, persist],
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
      persist({ ...data, monthlyExpenses: [entry, ...data.monthlyExpenses] });
    },
    [data, persist],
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
      persist({ ...data, aliExpenses: [entry, ...data.aliExpenses] });
    },
    [data, persist],
  );

  const removeItem = useCallback(
    (
      kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
      id: string,
    ) => {
      persist({
        ...data,
        [kind]: data[kind].filter((item) => item.id !== id),
      });
    },
    [data, persist],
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
