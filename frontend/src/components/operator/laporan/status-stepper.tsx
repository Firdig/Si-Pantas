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
 * Tiga langkah perkembangan laporan. Langkah yang sudah dilewati berwarna
 * hijau muda, langkah aktif memakai warna statusnya, langkah berikutnya abu-abu.
 */
export function StatusStepper({ currentIndex }: { currentIndex: number }) {
  return (
    <ol className="mt-4 flex items-start justify-between gap-1">
      {operatorReportSteps.map((step, index) => {
        const reached = index < currentIndex;
        const active = index === currentIndex;

        return (
          <li key={step.status} className="flex flex-1 items-start last:flex-none">
            <div className="flex flex-1 flex-col items-center gap-1.5">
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
            </div>

            {index < operatorReportSteps.length - 1 ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mx-1 mt-2 shrink-0 text-ink-subtle sm:mx-3"
              >
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
