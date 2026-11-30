"use client";

import { cn } from "@/lib/cn";

const periods = ["Harian", "Mingguan", "Bulanan", "Tahunan"] as const;

export type ReportPeriod = (typeof periods)[number];

/**
 * Pemilih periode laporan. Sesuai keputusan awal, ini masih **tampilan saja**:
 * memilih periode hanya mengubah tampilan, belum menyaring data.
 */
export function ReportPeriodFilter({
  value,
  onChange,
}: {
  value: ReportPeriod;
  onChange: (value: ReportPeriod) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="text-[12px] font-semibold leading-none text-ink">
        Periode laporan
      </span>

      <div
        role="group"
        aria-label="Periode laporan"
        className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-1"
      >
        {periods.map((period) => (
          <button
            key={period}
            type="button"
            onClick={() => onChange(period)}
            aria-pressed={value === period}
            className={cn(
              "min-h-9 rounded-full border px-3 text-[12px] font-semibold transition-colors sm:flex-1",
              value === period
                ? "border-[#cddccf] bg-brand-soft text-brand-dark"
                : "border-line-strong bg-surface text-ink-muted hover:border-brand-soft hover:bg-brand-tint hover:text-brand-dark",
            )}
          >
            {period}
          </button>
        ))}
      </div>
    </div>
  );
}
