import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { reportStatusDisplay } from "@/lib/status";
import type { ReportStatus } from "@/types/api";

/**
 * Bentuk data yang benar-benar dipakai kartu laporan.
 *
 * Tidak memakai tipe `Report` (mock) karena response publik backend tidak
 * mengirim `id` internal, `rt`, maupun `title`. Nilai-nilai itu diturunkan
 * di halaman Cek Status dari `reportCode`, `address`, dan `category`.
 */
export type ReportView = {
  id: string;
  reportCode: string;
  title: string;
  /** "TPS Merdeka · Jl. Merdeka No. 10" */
  pointLabel: string;
  wastePoint: { id: string; name: string };
  category: string | null;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  /** "hari ini, 10.05" */
  updatedLabel: string;
};

type ReportCardProps = {
  report: ReportView;
};

export function ReportCard({ report }: ReportCardProps) {
  const status = reportStatusDisplay[report.status];

  return (
    <li>
      <article className="rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-caption text-ink-subtle">{report.pointLabel}</p>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>

        <h3 className="mt-1.5 text-item-title font-semibold leading-snug text-ink">
          {report.title}
        </h3>

        {report.description ? (
          <p className="mt-1 line-clamp-2 text-caption text-ink-muted">
            {report.description}
          </p>
        ) : null}

        <p className="mt-2 text-meta text-ink-subtle">
          {report.reportCode} · Diperbarui {report.updatedLabel}
        </p>

        <div className="mt-3 flex sm:justify-end">
          <ButtonLink
            href={`/status/${report.reportCode}`}
            variant="outline"
            size="md"
            full
            className="sm:w-auto"
            aria-label={`Detail laporan ${report.reportCode}`}
          >
            Detail Laporan
          </ButtonLink>
        </div>
      </article>
    </li>
  );
}
