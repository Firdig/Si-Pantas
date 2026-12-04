"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  GroupBadge,
  ReportStatusBadge,
} from "@/components/operator/laporan/report-status-badge";
import { StatusStepper } from "@/components/operator/laporan/status-stepper";
import { cn } from "@/lib/cn";
import { formatRelativeDayTimeWib, formatTimeWib } from "@/lib/format";
import type { OperatorReportDetail } from "@/lib/operator-reports";
import {
  operatorReportStatusDisplay,
  operatorReportStatusOrder,
  wastePointLabel,
} from "@/lib/status";

const noticeTone: Record<string, string> = {
  PENDING: "bg-[#fdeceb] text-[#b93b32]",
  IN_PROGRESS: "bg-operator-amber-soft text-operator-amber",
  COMPLETED: "bg-brand-soft text-brand",
};

type DetailResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorReportDetail;
};

/**
 * Memuat detail laporan dari BFF.
 *
 * Pengambilan data dilakukan di browser karena Route Handler
 * `/api/operator/reports/[id]` yang memegang logika refresh token dan penulisan
 * ulang cookie sesi.
 */
export function LaporanDetailLoader({ id }: { id: string }) {
  const router = useRouter();
  const [report, setReport] = useState<OperatorReportDetail | null>(null);
  const [createdLabel, setCreatedLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/operator/reports/${encodeURIComponent(id)}`, {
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
          | DetailResponse
          | null;

        if (!response.ok || !payload?.success || !payload.data) {
          throw new Error(
            payload?.message ?? "Gagal mengambil detail laporan.",
          );
        }

        // Label relatif dibentuk dari waktu fetch, bukan saat render, agar
        // `new Date()` tidak dievaluasi pada prerender Client Component.
        setCreatedLabel(
          formatRelativeDayTimeWib(payload.data.createdAt, new Date()),
        );
        setReport(payload.data);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Gagal mengambil detail laporan.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, router]);

  if (loading) {
    return (
      <div className="mt-4 max-w-[900px] rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
        <p className="text-[13px] font-semibold text-ink">
          Memuat detail laporan…
        </p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="mt-4 max-w-[900px] rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
        <p className="text-[15px] font-semibold text-ink">
          Laporan tidak dapat ditampilkan
        </p>
        <p className="mx-auto mt-1 max-w-[360px] text-[13px] leading-relaxed text-ink-muted">
          {error ?? "Laporan tidak ditemukan."}
        </p>
        <Link
          href="/operator/laporan"
          className="mt-4 inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          Kembali ke daftar laporan
        </Link>
      </div>
    );
  }

  const statusInfo = operatorReportStatusDisplay[report.status];
  const stepIndex = operatorReportStatusOrder.indexOf(report.status);
  const { completed, total } = report.groupProgress;

  return (
    <div className="mt-4 max-w-[900px] space-y-3">
      <section className="rounded-[14px] border border-line-strong bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-semibold leading-none text-ink">
            {report.reportCode}
          </span>
          {report.groupLabel ? <GroupBadge label={report.groupLabel} /> : null}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)]">
          <div className="min-w-0">
            <p className="text-[11px] text-ink-subtle">Lokasi Titik</p>
            <p className="mt-0.5 text-[16px] font-bold leading-snug text-ink">
              {wastePointLabel(report.wastePoint)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] text-ink-subtle">Waktu Pelaporan</p>
            <p className="mt-0.5 text-[16px] font-bold leading-snug text-ink">
              {createdLabel}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] text-ink-subtle">Status Laporan</p>
            <div className="mt-1">
              <ReportStatusBadge status={report.status} />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[14px] border border-line-strong bg-surface p-4 sm:p-5">
        <h2 className="text-[15px] font-bold leading-tight text-ink">
          Perkembangan Laporan
        </h2>
        <StatusStepper currentIndex={stepIndex} />
      </section>

      <section
        className={cn("rounded-[14px] px-4 py-3", noticeTone[report.status])}
      >
        <p className="text-[13px] font-semibold leading-snug">
          {statusInfo.description}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed opacity-80">
          Grup pengangkutan tetap menggunakan satu tautan WhatsApp untuk
          seluruh titik.
        </p>
      </section>

      {report.photos.length > 0 ? (
        <section className="rounded-[14px] border border-line-strong bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold leading-tight text-ink">
              Foto Laporan
            </h2>
            <span className="rounded-full bg-[#eef2fb] px-2.5 py-1 text-[11px] font-semibold leading-none text-[#2d4f8f]">
              {report.photos.length} foto
            </span>
          </div>

          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {report.photos.map((photo) => (
              <li key={photo.id}>
                <a
                  href={photo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group block overflow-hidden rounded-lg border border-line bg-[#f7f8f6]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Foto bisa berupa path /uploads (direwrite ke backend) atau URL seed eksternal */}
                  <img
                    src={photo.url}
                    alt={`Foto laporan ${report.reportCode}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-[14px] border border-line-strong bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold leading-tight text-ink">
            Riwayat Perkembangan
          </h2>

          <span className="rounded-full bg-[#eef2fb] px-2.5 py-1 text-[11px] font-semibold leading-none text-[#2d4f8f]">
            {completed} dari {total} titik selesai
          </span>
        </div>

        {report.activities.length > 0 ? (
          <ul className="mt-3 divide-y divide-line">
            {report.activities.map((activity) => (
              <li
                key={activity.id}
                className="grid gap-0.5 py-2.5 sm:grid-cols-[52px_minmax(0,190px)_minmax(0,1fr)] sm:items-baseline sm:gap-4"
              >
                <span className="text-[11px] tabular-nums text-ink-subtle">
                  {formatTimeWib(activity.at)}
                </span>
                <span className="text-[12px] font-semibold leading-snug text-ink">
                  {activity.title}
                </span>
                <span className="text-[11px] leading-relaxed text-ink-muted">
                  {activity.detail}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[12px] text-ink-muted">
            Belum ada riwayat untuk laporan ini.
          </p>
        )}
      </section>
    </div>
  );
}
