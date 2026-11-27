"use client";

import { EMPTY_LEDGER, type LedgerData } from "./types";

const LEDGER_KEY = "ledger-v1";

function canUseStorage() {
  return typeof window !== "undefined" && !!window.localStorage;
}

/** Read any pre-Supabase local copy once for one-time migration. */
export function loadLedger(): LedgerData {
  if (!canUseStorage()) return EMPTY_LEDGER;
  try {
    const raw = localStorage.getItem(LEDGER_KEY);
    if (!raw) return EMPTY_LEDGER;
    const parsed = JSON.parse(raw) as Partial<LedgerData>;
    return {
      incomes: parsed.incomes ?? [],
      dailyExpenses: parsed.dailyExpenses ?? [],
      monthlyExpenses: parsed.monthlyExpenses ?? [],
      aliExpenses: parsed.aliExpenses ?? [],
    };
  } catch {
    return EMPTY_LEDGER;
  }
}

export function clearLocalLedger() {
  if (!canUseStorage()) return;
  localStorage.removeItem(LEDGER_KEY);
  localStorage.removeItem("ledger-role");
}

export function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
