"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ReportCard,
  type ReportCardData,
} from "@/components/operator/laporan/report-card";
import {
  ReportPeriodFilter,
  reportPeriodParam,
  type ReportPeriod,
} from "@/components/operator/laporan/report-period-filter";
import { ReportPagination } from "@/components/operator/laporan/report-pagination";
import { cn } from "@/lib/cn";
import { formatRelativeDayTimeWib } from "@/lib/format";
import type {
  OperatorReportStatus,
  OperatorReportSummary,
} from "@/lib/operator-reports";
import { operatorReportStatusOrder } from "@/lib/status";
import type { PaginationMeta } from "@/types/api";

const PAGE_SIZE = 5;

type StatusFilter = "ALL" | OperatorReportStatus;

type ReportsListResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorReportSummary[];
  meta?: PaginationMeta;
};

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
 * Pulau client pada halaman laporan: filter periode, filter status, dan
 * paginasi berbasis server via `GET /api/operator/reports`.
 */
export function LaporanExplorer() {
  const router = useRouter();
  const [period, setPeriod] = useState<ReportPeriod>("Semua");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [items, setItems] = useState<OperatorReportSummary[]>([]);
  const [renderedAt, setRenderedAt] = useState<Date | null>(null);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });

    if (status !== "ALL") query.set("status", status);
    const periodParam = reportPeriodParam[period];
    if (periodParam) query.set("period", periodParam);

    fetch(`/api/operator/reports?${query.toString()}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/masuk");
          router.refresh();
          return;
        }

        const payload = (await response.json().catch(() => null)) as
          | ReportsListResponse
          | null;

        if (!response.ok || !payload?.success) {
          throw new Error(payload?.message ?? "Gagal mengambil daftar laporan.");
        }

        setItems(payload.data ?? []);
        setRenderedAt(new Date());
        setMeta(
          payload.meta ?? {
            page,
            limit: PAGE_SIZE,
            total: payload.data?.length ?? 0,
            totalPages: 1,
          },
        );
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Gagal mengambil daftar laporan.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, period, reloadKey, router, status]);

  const cards = useMemo<ReportCardData[]>(() => {
    if (items.length === 0 || !renderedAt) return [];
    return items.map((report) => ({
      id: report.id,
      reportCode: report.reportCode,
      groupLabel: report.groupLabel,
      reportedLabel: formatRelativeDayTimeWib(report.createdAt, renderedAt),
      pointLabel: report.wastePoint.label,
      status: report.status,
    }));
  }, [items, renderedAt]);

  const start = meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const end = meta.total > 0 ? start + cards.length - 1 : 0;

  function changePeriod(next: ReportPeriod) {
    if (next === period) return;
    setLoading(true);
    setError(null);
    setPeriod(next);
    setPage(1);
  }

  function changeStatus(next: StatusFilter) {
    if (next === status) return;
    setLoading(true);
    setError(null);
    setStatus(next);
    setPage(1);
  }

  function changePage(next: number) {
    if (next === page) return;
    setLoading(true);
    setError(null);
    setPage(next);
  }

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  return (
    <>
      <div className="mt-4 rounded-[14px] border border-line-strong bg-surface px-4 py-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <ReportPeriodFilter value={period} onChange={changePeriod} />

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

      {error ? (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fdeceb] px-4 py-3"
        >
          <p className="text-[12px] leading-relaxed text-[#b93b32]">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb]"
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="mt-3 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[13px] font-semibold text-ink">
            Memuat daftar laporan…
          </p>
        </div>
      ) : cards.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {cards.map((report) => (
            <li key={report.id}>
              <ReportCard report={report} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-ink">Belum ada laporan</p>
          <p className="mx-auto mt-1 max-w-[360px] text-[13px] leading-relaxed text-ink-muted">
            Tidak ada laporan untuk periode dan status ini. Pilih filter lain
            atau buat laporan baru.
          </p>
        </div>
      )}

      {!loading ? (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-ink-muted">
            {meta.total > 0
              ? `Menampilkan ${start}–${end} dari ${meta.total} laporan`
              : "Tidak ada laporan yang ditampilkan"}
          </p>

          <ReportPagination
            page={meta.page}
            totalPages={meta.totalPages}
            onChange={changePage}
          />
        </div>
      ) : null}
    </>
  );
}
