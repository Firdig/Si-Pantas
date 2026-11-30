import type { OperatorReportStatus } from "@/lib/mock/operator/laporan";
import { cn } from "@/lib/cn";
import { operatorReportStatusDisplay } from "@/lib/status";

/**
 * Pill status pada kartu laporan. Warnanya sengaja berbeda dari halaman
 * warga: "Dalam Antrean" memakai merah muda agar langsung terlihat sebagai
 * laporan yang belum ditangani.
 */
const toneClass: Record<OperatorReportStatus, string> = {
  PENDING: "bg-[#fdeceb] text-[#b93b32]",
  IN_PROGRESS: "bg-operator-amber-soft text-operator-amber",
  COMPLETED: "bg-brand-soft text-brand",
};

export function ReportStatusBadge({
  status,
  className,
}: {
  status: OperatorReportStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-semibold leading-none",
        toneClass[status],
        className,
      )}
    >
      {operatorReportStatusDisplay[status].label}
    </span>
  );
}

/** Pill nama grup pengangkutan, mis. "Pengangkutan A-021". */
export function GroupBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#e8eefb] px-3 py-1.5 text-[12px] font-medium leading-none text-[#2d4f8f]">
      Pengangkutan {label}
    </span>
  );
}
