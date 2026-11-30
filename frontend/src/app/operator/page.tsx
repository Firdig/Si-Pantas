import type { Metadata } from "next";
import Link from "next/link";
import { DashboardStats } from "@/components/operator/dashboard/dashboard-stats";
import { NotificationPanel } from "@/components/operator/dashboard/notification-panel";
import { NotificationPill } from "@/components/operator/dashboard/notification-pill";
import { OperatorMapPanel } from "@/components/operator/dashboard/operator-map-panel";
import { ReportHistory } from "@/components/operator/dashboard/report-history";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import {
  dashboardStats,
  notifikasiCount,
  notifikasiTerbaru,
  petaTitik,
  riwayatLaporan,
} from "@/lib/mock/operator/dashboard";

export const metadata: Metadata = {
  title: "Dashboard Operator — SI-PANTAS",
  description:
    "Pantau titik sampah, laporan, dan perubahan status terbaru di lingkungan RW XI Kelurahan Temas.",
};

export default function OperatorDashboardPage() {
  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Dashboard"
        description="Pantau titik sampah, laporan, dan perubahan status terbaru."
      >
        <NotificationPill count={notifikasiCount} />
      </OperatorPageHeader>

      <DashboardStats stats={dashboardStats} />

      <section className="mt-4 rounded-[14px] border border-line-strong bg-surface p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[19px] font-semibold leading-tight text-ink">
              Peta &amp; Kinerja Titik Sampah
            </h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              Monitoring lokasi dan kondisi terkini pada setiap titik sampah.
            </p>
          </div>

          <Link
            href="/operator/titik-sampah"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-[10px] border border-brand bg-surface px-[17px] text-[14px] font-semibold text-brand transition-colors hover:bg-brand-tint"
          >
            Kelola Titik
          </Link>
        </div>

        <div className="mt-2.5">
          <OperatorMapPanel points={petaTitik} />
        </div>

        <div className="mt-3.5 grid gap-3.5 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
          <ReportHistory items={riwayatLaporan} />
          <NotificationPanel
            items={notifikasiTerbaru}
            unread={notifikasiCount}
          />
        </div>
      </section>
    </div>
  );
}
