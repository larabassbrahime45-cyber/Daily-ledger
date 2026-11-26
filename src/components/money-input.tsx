"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MoneyInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function MoneyInput({
  id,
  label,
  value,
  onChange,
  placeholder = "0",
}: MoneyInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          inputMode="numeric"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ""))}
          placeholder={placeholder}
          className="pe-14 text-lg"
        />
        <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm text-muted-foreground">
          د.ع
        </span>
      </div>
    </div>
  );
}
