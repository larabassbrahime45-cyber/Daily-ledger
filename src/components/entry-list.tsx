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
      <h3 className="font-heading text-base font-semibold text-white">{title}</h3>
      {error ? (
        <p className="rounded-xl border border-[#ff453a]/40 bg-[#2a1515] px-3 py-2 text-sm text-[#ff8a80]">
          {error}
        </p>
      ) : null}
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 bg-[#1c1c1e] px-4 py-6 text-center text-sm text-[#8e8e93]">
          {empty}
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1c1c1e] px-3 py-3"
            >
              <div className="min-w-0">
                <p className="font-semibold text-white">{item.primary}</p>
                <p className="truncate text-sm text-[#8e8e93]">{item.secondary}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busyId === item.id}
                onClick={() => void handleRemove(item.id)}
                className="shrink-0 border-[#ff453a]/40 bg-[#2c2c2e] text-[#ff453a] hover:bg-[#3a2020]"
                aria-label={t("delete")}
              >
                <Trash2 className="h-4 w-4" />
                {t("delete")}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
