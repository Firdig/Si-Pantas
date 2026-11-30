import { cn } from "@/lib/cn";
import type { TpsReport, TpsReportStatus } from "@/lib/mock/tps/tugas";
import { tpsReportStatusDisplay } from "@/lib/status";

/** Warna badge status: antrean pink, proses amber, selesai hijau. */
const badgeTone: Record<TpsReportStatus, string> = {
  PENDING: "bg-[#fdeceb] text-[#b93b32]",
  IN_PROGRESS: "bg-operator-amber-soft text-operator-amber",
  COMPLETED: "bg-brand-soft text-brand",
};

type LaporanCardProps = {
  report: TpsReport;
  /** Bila ada, tombol "Sudah Diangkut" tampil untuk kartu berstatus proses. */
  onComplete?: () => void;
};

/**
 * Satu kartu laporan pada halaman TPS: kode laporan, badge status, area foto,
 * lalu nama titik. Tombol aksi hanya muncul saat pengangkutan berjalan.
 *
 * Kartu memakai `h-full` + flex kolom agar tombol di beberapa kartu sejajar
 * saat barisnya sama tinggi.
 */
export function LaporanCard({ report, onComplete }: LaporanCardProps) {
  const status = tpsReportStatusDisplay[report.status];
  const bisaDitandai =
    onComplete !== undefined && report.status === "IN_PROGRESS";

  return (
    <li className="flex h-full flex-col rounded-[14px] border border-line-strong bg-surface px-4 py-3.5 md:px-4 lg:px-5 lg:py-4">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-semibold leading-none text-[#1b5e9a]">
          {report.reportCode}
        </span>

        <span
          className={cn(
            "inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-semibold leading-none",
            badgeTone[report.status],
          )}
        >
          {status.label}
        </span>
      </div>

      {/* Area foto — gambar dari TPS belum tersedia, jadi placeholder dulu.
          Tingginya mengikuti desain di HP (120px) dan dilonggarkan di layar
          lebar agar kartu tidak terlihat gepeng. */}
      <div className="mt-3 flex h-[120px] items-center justify-center rounded-[10px] bg-[#f4f6f3] md:h-[150px] lg:h-[180px] xl:h-[200px]">
        <span className="text-[11px] text-ink-subtle">Foto lokasi</span>
      </div>

      <p className="mt-3 text-[15px] font-semibold leading-snug text-ink lg:text-[16px]">
        {report.pointLabel}
      </p>

      {bisaDitandai ? (
        <div className="mt-auto pt-3">
          <button
            type="button"
            onClick={onComplete}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[8px] bg-brand px-4 text-[12px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-dark"
          >
            Sudah Diangkut
          </button>
        </div>
      ) : null}
    </li>
  );
}
