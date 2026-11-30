import Link from "next/link";
import type { OperatorReportStatus } from "@/lib/mock/operator/laporan";
import {
  GroupBadge,
  ReportStatusBadge,
} from "@/components/operator/laporan/report-status-badge";

export type ReportCardData = {
  id: string;
  reportCode: string;
  groupLabel: string;
  /** "Hari ini · 08.10" */
  reportedLabel: string;
  /** "Titik 2 - Lapangan RT 02" */
  pointLabel: string;
  status: OperatorReportStatus;
};

/**
 * Satu kartu laporan: kode + pill grup di baris atas, lalu tiga kolom
 * informasi (waktu, lokasi, status) dan tombol "Lihat Detail".
 */
export function ReportCard({ report }: { report: ReportCardData }) {
  return (
    <Link
      href={`/operator/laporan/${report.id}`}
      className="group block rounded-xl border border-line-strong bg-surface p-4 transition-colors hover:border-brand-soft hover:bg-brand-tint/40"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-semibold leading-none text-ink">
          {report.reportCode}
        </span>
        <GroupBadge label={report.groupLabel} />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,0.85fr)_auto] md:items-center md:gap-5">
        <div className="min-w-0">
          <p className="text-[11px] text-ink-subtle">Waktu Pelaporan</p>
          <p className="mt-1 text-[14px] font-semibold leading-snug text-ink">
            {report.reportedLabel}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] text-ink-subtle">Lokasi Titik</p>
          <p className="mt-1 text-[14px] font-semibold leading-snug text-ink">
            {report.pointLabel}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] text-ink-subtle">Status</p>
          <div className="mt-1.5">
            <ReportStatusBadge status={report.status} />
          </div>
        </div>

        <div className="md:justify-self-end">
          <span className="inline-flex min-h-[42px] w-full items-center justify-center rounded-[10px] border border-brand bg-surface px-5 text-[13px] font-semibold text-brand transition-colors group-hover:bg-brand-tint md:w-auto">
            Lihat Detail
          </span>
        </div>
      </div>
    </Link>
  );
}
