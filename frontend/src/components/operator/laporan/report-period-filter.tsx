"use client";

import { cn } from "@/lib/cn";
import type { OperatorReportPeriodParam } from "@/lib/operator-reports";

const periods = ["Semua", "Harian", "Mingguan", "Bulanan", "Tahunan"] as const;

export type ReportPeriod = (typeof periods)[number];

/** Pemetaan label UI periode ke parameter query backend. */
export const reportPeriodParam: Record<
  ReportPeriod,
  OperatorReportPeriodParam | undefined
> = {
  Semua: undefined,
  Harian: "daily",
  Mingguan: "weekly",
  Bulanan: "monthly",
  Tahunan: "yearly",
};

/**
 * Pemilih periode laporan. Memilih periode menyaring data laporan langsung
 * dari backend berdasarkan rentang waktu WIB.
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
