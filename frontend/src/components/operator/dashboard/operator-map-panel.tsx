"use client";

import { useState } from "react";
import { SampahMap } from "@/components/warga/peta/sampah-map";
import { cn } from "@/lib/cn";
import type { DashboardPoint } from "@/lib/mock/operator/dashboard";
import { pointConditionDisplay } from "@/lib/status";

const badgeToneClass: Record<string, string> = {
  success: "bg-brand-soft text-brand",
  warning: "bg-operator-amber-soft text-operator-amber",
  info: "bg-info-soft text-info-dark",
  danger: "bg-danger-soft text-danger",
};

const dotToneClass: Record<string, string> = {
  success: "text-brand",
  warning: "text-operator-amber",
  info: "text-info",
  danger: "text-danger",
};

/**
 * Peta titik sampah untuk dashboard operator. Penanda peta dan daftar pill
 * saling tersinkron: memilih salah satu menyorot yang lain, supaya operator
 * bisa cepat menemukan titik yang perlu ditindaklanjuti.
 */
export function OperatorMapPanel({ points }: { points: DashboardPoint[] }) {
  const [activeId, setActiveId] = useState<string | null>(
    points[0]?.id ?? null,
  );

  return (
    <div className="rounded-xl bg-operator-map p-4">
      <div className="text-center">
        <h3 className="text-[23px] font-bold leading-tight text-brand">
          PETA RW XI
        </h3>
        <p className="mt-1 text-[12px] text-ink-muted">
          Klik titik pada peta atau daftar untuk melihat ringkasannya.
        </p>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="relative isolate z-0 h-[240px] overflow-hidden rounded-xl border border-[#d8e7db] bg-brand-tint sm:h-[300px] lg:h-[340px]">
          <SampahMap
            points={points}
            activeId={activeId}
            onSelect={setActiveId}
          />
        </div>

        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-2">
            {points.map((point) => {
              const condition = pointConditionDisplay[point.condition];
              const active = point.id === activeId;

              return (
                <li key={point.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(point.id)}
                    aria-pressed={active}
                    className={cn(
                      "w-full rounded-2xl bg-white px-3 py-2.5 text-left transition-shadow",
                      active
                        ? "shadow-sm ring-2 ring-brand"
                        : "hover:shadow-sm",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "text-[16px] font-bold leading-none",
                          dotToneClass[condition.tone],
                        )}
                      >
                        ●
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold leading-tight text-ink">
                        {point.name} · {point.rt}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-1.5 text-[13px] font-semibold leading-none",
                          badgeToneClass[condition.tone],
                        )}
                      >
                        {condition.label}
                      </span>
                    </span>
                    <span className="mt-1 block pl-[26px] text-[11px] leading-none text-ink-muted">
                      {point.activeReports} laporan aktif
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-brand"
              />
              Normal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-operator-amber"
              />
              Perlu perhatian
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
