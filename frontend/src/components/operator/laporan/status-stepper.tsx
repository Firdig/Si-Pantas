import { Fragment } from "react";
import { cn } from "@/lib/cn";
import type { OperatorReportStatus } from "@/lib/mock/operator/laporan";
import { operatorReportSteps } from "@/lib/status";

/** Warna lingkaran langkah aktif, mengikuti status laporan. */
const stepTone: Record<OperatorReportStatus, string> = {
  PENDING: "bg-[#c0392b] text-white",
  IN_PROGRESS: "bg-operator-amber text-white",
  COMPLETED: "bg-brand text-white",
};

/**
 * Tiga langkah perkembangan laporan.
 *
 * Memakai grid `1fr auto 1fr auto 1fr` supaya ketiga langkah selalu mendapat
 * lebar sama dan titik tengahnya benar-benar simetris. Panah berada di kolom
 * `auto` tersendiri, jadi tidak menggeser posisi lingkaran.
 */
export function StatusStepper({ currentIndex }: { currentIndex: number }) {
  return (
    <ol className="mt-4 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-start gap-x-1 sm:gap-x-2">
      {operatorReportSteps.map((step, index) => {
        const reached = index < currentIndex;
        const active = index === currentIndex;

        return (
          <Fragment key={step.status}>
            {index > 0 ? (
              <li aria-hidden="true" className="flex justify-center">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  // Lingkaran setinggi 32px (size-8), panah 18px, jadi 7px
                  // membuat panah sejajar dengan pusat lingkaran.
                  className="mt-[7px] shrink-0 text-ink-subtle"
                >
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </li>
            ) : null}

            <li className="flex min-w-0 flex-col items-center gap-1.5">
              <span
                aria-current={active ? "step" : undefined}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-full text-[13px] font-bold leading-none",
                  active
                    ? stepTone[step.status as OperatorReportStatus]
                    : reached
                      ? "bg-brand-soft text-brand"
                      : "bg-[#eef1ec] text-ink-subtle",
                )}
              >
                {index + 1}
              </span>

              <span
                className={cn(
                  "whitespace-nowrap text-[11px] font-semibold leading-none",
                  active || reached ? "text-ink" : "text-ink-subtle",
                )}
              >
                {step.label}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
