"use client";

import { useMemo, useState } from "react";
import {
  ReportCard,
  type ReportCardData,
} from "@/components/operator/laporan/report-card";
import {
  ReportPeriodFilter,
  type ReportPeriod,
} from "@/components/operator/laporan/report-period-filter";
import { ReportPagination } from "@/components/operator/laporan/report-pagination";
import { cn } from "@/lib/cn";
import type { OperatorReportStatus } from "@/lib/mock/operator/laporan";
import { operatorReportStatusOrder } from "@/lib/status";

const PAGE_SIZE = 5;

type StatusFilter = "ALL" | OperatorReportStatus;

const statusLabel: Record<StatusFilter, string> = {
  ALL: "Semua Status",
  PENDING: "Dalam Antrean",
  IN_PROGRESS: "Proses Tindak Lanjut",
  COMPLETED: "Selesai",
};

/**
 * Warna pill filter status, mengikuti pill pada kartu laporan: antrean
 * merah muda, proses amber, selesai hijau.
 */
const statusPillClass: Record<StatusFilter, string> = {
  ALL: "bg-brand-soft text-brand-dark",
  PENDING: "bg-[#fdeceb] text-[#b93b32]",
  IN_PROGRESS: "bg-operator-amber-soft text-operator-amber",
  COMPLETED: "bg-brand-soft text-brand",
};

/**
 * Pulau client pada halaman laporan: filter periode (tampilan saja), filter
 * status, dan paginasi.
 */
export function LaporanExplorer({ reports }: { reports: ReportCardData[] }) {
  const [period, setPeriod] = useState<ReportPeriod>("Harian");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      status === "ALL"
        ? reports
        : reports.filter((report) => report.status === status),
    [reports, status],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  // Filter bisa menyusutkan hasil; halaman aktif dijepit agar tidak kosong.
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  function changeStatus(next: StatusFilter) {
    setStatus(next);
    setPage(1);
  }

  return (
    <>
      <div className="mt-4 rounded-[14px] border border-line-strong bg-surface px-4 py-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <ReportPeriodFilter value={period} onChange={setPeriod} />

          <div className="hidden h-8 w-px shrink-0 bg-line lg:block" />

          <p className="max-w-[300px] text-[11px] leading-relaxed text-ink-subtle">
            Pilih periode untuk melihat laporan pada rentang waktu tertentu.
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[12px] font-semibold leading-none text-ink">
            Status:
          </span>

          {(["ALL", ...operatorReportStatusOrder] as StatusFilter[]).map(
            (value) => {
              const active = status === value;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => changeStatus(value)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex min-h-8 items-center whitespace-nowrap rounded-full px-3 text-[12px] font-semibold transition-all",
                    statusPillClass[value],
                    active
                      ? "ring-2 ring-brand ring-offset-1"
                      : "opacity-90 hover:opacity-100",
                  )}
                >
                  {statusLabel[value]}
                </button>
              );
            },
          )}
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {visible.map((report) => (
            <li key={report.id}>
              <ReportCard report={report} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-ink">Belum ada laporan</p>
          <p className="mx-auto mt-1 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">
            Tidak ada laporan dengan status ini. Pilih status lain untuk melihat
            daftar laporan.
          </p>
        </div>
      )}

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-ink-muted">
          {filtered.length > 0
            ? `Menampilkan ${start + 1}–${start + visible.length} dari ${filtered.length} laporan`
            : "Tidak ada laporan yang ditampilkan"}
        </p>

        <ReportPagination
          page={currentPage}
          totalPages={totalPages}
          onChange={setPage}
        />
      </div>
    </>
  );
}
