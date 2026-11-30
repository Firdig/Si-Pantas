import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  GroupBadge,
  ReportStatusBadge,
} from "@/components/operator/laporan/report-status-badge";
import { StatusStepper } from "@/components/operator/laporan/status-stepper";
import { cn } from "@/lib/cn";
import { formatRelativeDayTimeWib, formatTimeWib } from "@/lib/format";
import {
  getGroupProgress,
  getOperatorReportById,
  operatorReports,
} from "@/lib/mock/operator/laporan";
import { MOCK_NOW } from "@/lib/mock/warga/titik";
import {
  operatorReportStatusDisplay,
  operatorReportStatusOrder,
} from "@/lib/status";

const noticeTone: Record<string, string> = {
  PENDING: "bg-[#fdeceb] text-[#b93b32]",
  IN_PROGRESS: "bg-operator-amber-soft text-operator-amber",
  COMPLETED: "bg-brand-soft text-brand",
};

/**
 * Detail memakai `params`, jadi navigasinya boleh menunggu server dulu.
 * Sama seperti halaman detail warga (`/status/[kode]`, `/peta/[id]`).
 */
export const instant = false;

export function generateStaticParams() {
  return operatorReports.map((report) => ({ id: report.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/operator/laporan/[id]">): Promise<Metadata> {
  const { id } = await params;
  const report = getOperatorReportById(id);

  return {
    title: report
      ? `${report.reportCode} — Operator SI-PANTAS`
      : "Laporan tidak ditemukan — Operator SI-PANTAS",
  };
}

export default async function OperatorLaporanDetailPage({
  params,
}: PageProps<"/operator/laporan/[id]">) {
  const { id } = await params;
  const report = getOperatorReportById(id);

  if (!report) notFound();

  const statusInfo = operatorReportStatusDisplay[report.status];
  const stepIndex = operatorReportStatusOrder.indexOf(report.status);
  const progress = getGroupProgress(report.groupCode);

  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <Link
        href="/operator/laporan"
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand hover:underline"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Kembali ke Laporan
      </Link>

      <div className="mt-3">
        <h1 className="text-[24px] font-bold leading-tight tracking-tight text-ink sm:text-[27px]">
          Detail Laporan
        </h1>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
          Satu ID laporan untuk satu titik. Status diperbarui otomatis dari
          halaman TPS.
        </p>
      </div>

      <div className="mt-4 max-w-[900px] space-y-3">
        <section className="rounded-[14px] border border-line-strong bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold leading-none text-ink">
              {report.reportCode}
            </span>
            <GroupBadge label={report.groupLabel} />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)]">
            <div className="min-w-0">
              <p className="text-[11px] text-ink-subtle">Lokasi Titik</p>
              <p className="mt-0.5 text-[16px] font-bold leading-snug text-ink">
                {report.wastePoint.label}
              </p>
            </div>

            <div className="min-w-0">
              <p className="text-[11px] text-ink-subtle">Waktu Pelaporan</p>
              <p className="mt-0.5 text-[16px] font-bold leading-snug text-ink">
                {formatRelativeDayTimeWib(report.createdAt, MOCK_NOW)}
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

        <section className="rounded-[14px] border border-line-strong bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold leading-tight text-ink">
              Riwayat Perkembangan
            </h2>

            <span className="rounded-full bg-[#eef2fb] px-2.5 py-1 text-[11px] font-semibold leading-none text-[#2d4f8f]">
              {progress.completed} dari {progress.total} titik selesai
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
    </div>
  );
}
