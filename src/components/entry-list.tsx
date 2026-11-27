"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/hooks/use-locale";

export function EntryList({
  title,
  empty,
  items,
  onRemove,
}: {
  title: string;
  empty: string;
  items: { id: string; primary: string; secondary: string }[];
  onRemove: (id: string) => void | Promise<void>;
}) {
  const { t } = useLocale();
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleRemove(id: string) {
    setError(null);
    setBusyId(id);
    try {
      await onRemove(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="font-heading text-base font-semibold text-[#070e46]">
        {title}
      </h3>
      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#cad1d8] bg-[#f7f8f8] px-4 py-6 text-center text-sm text-[#46536d]">
          {empty}
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#e2e6ea] bg-white px-3 py-3"
            >
              <div className="min-w-0">
                <p className="font-num font-semibold text-[#070e46]">
                  {item.primary}
                </p>
                <p className="truncate text-sm text-[#46536d]">
                  {item.secondary}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                disabled={busyId === item.id}
                onClick={() => void handleRemove(item.id)}
                className="shrink-0 border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                aria-label={t("delete")}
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
