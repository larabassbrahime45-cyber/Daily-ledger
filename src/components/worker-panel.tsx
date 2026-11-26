"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoneyInput } from "@/components/money-input";
import { RoleSwitchBar } from "@/components/role-gate";
import { formatIQD, formatMonthLabel, todayISO } from "@/lib/format";
import { filterByDate, filterByMonth, sum } from "@/lib/calculations";
import { COMMON_BANKS, type LedgerData, type PaymentKind } from "@/lib/types";

interface WorkerPanelProps {
  data: LedgerData;
  onSwitchRole: () => void;
  onAddIncome: (input: {
    amount: number;
    kind: PaymentKind;
    bankName: string;
    note: string;
  }) => void;
  onAddDailyExpense: (input: {
    amount: number;
    description: string;
    location: string;
  }) => void;
  onAddMonthlyExpense: (input: {
    amount: number;
    description: string;
    location: string;
  }) => void;
  onAddAliExpense: (input: {
    amount: number;
    description: string;
    location: string;
  }) => void;
  onRemove: (
    kind: "incomes" | "dailyExpenses" | "monthlyExpenses" | "aliExpenses",
    id: string,
  ) => void;
}

export function WorkerPanel({
  data,
  onSwitchRole,
  onAddIncome,
  onAddDailyExpense,
  onAddMonthlyExpense,
  onAddAliExpense,
  onRemove,
}: WorkerPanelProps) {
  const today = todayISO();
  const month = today.slice(0, 7);

  const todayIncome = useMemo(
    () => sum(filterByDate(data.incomes, today).map((i) => i.amount)),
    [data.incomes, today],
  );
  const todayDaily = useMemo(
    () => sum(filterByDate(data.dailyExpenses, today).map((e) => e.amount)),
    [data.dailyExpenses, today],
  );

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 pb-10 pt-6">
      <RoleSwitchBar role="worker" onSwitch={onSwitchRole} />

      <section className="animate-fade-up rounded-2xl bg-[#12352c] p-5 text-white shadow-[0_20px_50px_-28px_rgba(18,53,44,0.8)]">
        <p className="text-sm text-white/70">ملخص اليوم</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-white/60">المدخول</p>
            <p className="font-heading text-xl font-semibold">
              {formatIQD(todayIncome)}
            </p>
          </div>
          <div>
            <p className="text-xs text-white/60">المصاريف اليومية</p>
            <p className="font-heading text-xl font-semibold">
              {formatIQD(todayDaily)}
            </p>
          </div>
        </div>
      </section>

      <Tabs defaultValue="income" className="animate-fade-up-delay w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-[#e7f0ea] p-1 sm:grid-cols-4">
          <TabsTrigger value="income" className="text-xs sm:text-sm">
            المدخول
          </TabsTrigger>
          <TabsTrigger value="daily" className="text-xs sm:text-sm">
            يومي
          </TabsTrigger>
          <TabsTrigger value="monthly" className="text-xs sm:text-sm">
            شهري
          </TabsTrigger>
          <TabsTrigger value="ali" className="text-xs sm:text-sm">
            أستاذ عالي
          </TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="mt-4 space-y-4">
          <IncomeForm onSubmit={onAddIncome} />
          <EntryList
            title="معاملات اليوم"
            empty="لا توجد معاملات بعد"
            items={filterByDate(data.incomes, today).map((item) => ({
              id: item.id,
              primary: formatIQD(item.amount),
              secondary:
                item.kind === "cash"
                  ? "كاش"
                  : `بنك: ${item.bankName}${item.note ? ` — ${item.note}` : ""}`,
            }))}
            onRemove={(id) => onRemove("incomes", id)}
          />
        </TabsContent>

        <TabsContent value="daily" className="mt-4 space-y-4">
          <ExpenseForm
            submitLabel="إضافة مصروف يومي"
            onSubmit={onAddDailyExpense}
          />
          <EntryList
            title="مصاريف اليوم"
            empty="لا توجد مصاريف يومية"
            items={filterByDate(data.dailyExpenses, today).map((item) => ({
              id: item.id,
              primary: formatIQD(item.amount),
              secondary: `${item.description} — ${item.location}`,
            }))}
            onRemove={(id) => onRemove("dailyExpenses", id)}
          />
        </TabsContent>

        <TabsContent value="monthly" className="mt-4 space-y-4">
          <p className="rounded-xl bg-[#fff7e6] px-3 py-2 text-sm text-[#7a5a12]">
            مصاريف {formatMonthLabel(month)} للتسجيل فقط — لا تدخل في حساب الربح
          </p>
          <ExpenseForm
            submitLabel="إضافة مصروف شهري"
            onSubmit={onAddMonthlyExpense}
          />
          <EntryList
            title="مصاريف هذا الشهر"
            empty="لا توجد مصاريف شهرية"
            items={filterByMonth(data.monthlyExpenses, month).map((item) => ({
              id: item.id,
              primary: formatIQD(item.amount),
              secondary: `${item.description} — ${item.location}`,
            }))}
            onRemove={(id) => onRemove("monthlyExpenses", id)}
          />
        </TabsContent>

        <TabsContent value="ali" className="mt-4 space-y-4">
          <ExpenseForm
            submitLabel="إضافة مصروف أستاذ عالي"
            descriptionPlaceholder="في ماذا دفع أستاذ عالي؟"
            onSubmit={onAddAliExpense}
          />
          <EntryList
            title="مصاريف أستاذ عالي اليوم"
            empty="لا توجد مصاريف مسجّلة"
            items={filterByDate(data.aliExpenses, today).map((item) => ({
              id: item.id,
              primary: formatIQD(item.amount),
              secondary: `${item.description} — ${item.location}`,
            }))}
            onRemove={(id) => onRemove("aliExpenses", id)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function IncomeForm({
  onSubmit,
}: {
  onSubmit: (input: {
    amount: number;
    kind: PaymentKind;
    bankName: string;
    note: string;
  }) => void;
}) {
  const [amount, setAmount] = useState("");
  const [kind, setKind] = useState<PaymentKind>("cash");
  const [bankName, setBankName] = useState("");
  const [customBank, setCustomBank] = useState("");
  const [note, setNote] = useState("");

  const resolvedBank =
    bankName === "__other__" ? customBank.trim() : bankName;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) return;
    if (kind === "bank" && !resolvedBank) return;

    onSubmit({
      amount: value,
      kind,
      bankName: kind === "bank" ? resolvedBank : "",
      note: note.trim(),
    });
    setAmount("");
    setNote("");
    setCustomBank("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#1f6b57]/15 bg-white/80 p-4 shadow-sm"
    >
      <h2 className="font-heading text-lg font-semibold text-[#12352c]">
        تسجيل مدخول اليوم
      </h2>
      <MoneyInput
        id="income-amount"
        label="المبلغ"
        value={amount}
        onChange={setAmount}
      />
      <div className="space-y-2">
        <Label>طريقة الدفع</Label>
        <Select
          value={kind}
          onValueChange={(v) => setKind(v as PaymentKind)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="اختر" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cash">كاش</SelectItem>
            <SelectItem value="bank">بنك / محفظة</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {kind === "bank" && (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>اسم البنك أو المحفظة</Label>
            <Select value={bankName} onValueChange={setBankName}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="اختر البنك" />
              </SelectTrigger>
              <SelectContent>
                {COMMON_BANKS.map((bank) => (
                  <SelectItem key={bank} value={bank}>
                    {bank}
                  </SelectItem>
                ))}
                <SelectItem value="__other__">آخر...</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {bankName === "__other__" && (
            <Input
              value={customBank}
              onChange={(e) => setCustomBank(e.target.value)}
              placeholder="اكتب اسم البنك"
            />
          )}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="income-note">ملاحظة (اختياري)</Label>
        <Input
          id="income-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="مثال: معاملة زبون"
        />
      </div>
      <Button
        type="submit"
        className="w-full bg-[#1f6b57] text-white hover:bg-[#185445]"
      >
        <Plus className="ms-1 h-4 w-4" />
        إضافة المعاملة
      </Button>
    </form>
  );
}

function ExpenseForm({
  submitLabel,
  descriptionPlaceholder = "في ماذا؟",
  onSubmit,
}: {
  submitLabel: string;
  descriptionPlaceholder?: string;
  onSubmit: (input: {
    amount: number;
    description: string;
    location: string;
  }) => void;
}) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0 || !description.trim() || !location.trim()) return;
    onSubmit({
      amount: value,
      description: description.trim(),
      location: location.trim(),
    });
    setAmount("");
    setDescription("");
    setLocation("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#1f6b57]/15 bg-white/80 p-4 shadow-sm"
    >
      <MoneyInput
        id="expense-amount"
        label="مبلغ المصروف"
        value={amount}
        onChange={setAmount}
      />
      <div className="space-y-2">
        <Label htmlFor="expense-desc">في ماذا</Label>
        <Input
          id="expense-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={descriptionPlaceholder}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="expense-loc">مكان المصروف</Label>
        <Input
          id="expense-loc"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="أين صُرف؟"
        />
      </div>
      <Button
        type="submit"
        className="w-full bg-[#1f6b57] text-white hover:bg-[#185445]"
      >
        <Plus className="ms-1 h-4 w-4" />
        {submitLabel}
      </Button>
    </form>
  );
}

function EntryList({
  title,
  empty,
  items,
  onRemove,
}: {
  title: string;
  empty: string;
  items: { id: string; primary: string; secondary: string }[];
  onRemove: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      <h3 className="font-heading text-base font-semibold text-[#12352c]">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#1f6b57]/25 bg-white/50 px-4 py-6 text-center text-sm text-[#5f7a70]">
          {empty}
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-[#1f6b57]/10 bg-white/85 px-3 py-3"
            >
              <div className="min-w-0">
                <p className="font-semibold text-[#12352c]">{item.primary}</p>
                <p className="truncate text-sm text-[#5f7a70]">
                  {item.secondary}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => onRemove(item.id)}
                className="shrink-0 text-destructive"
                aria-label="حذف"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
