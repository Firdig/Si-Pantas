import type { Metadata } from "next";
import { StatusExplorer } from "@/components/warga/status/status-explorer";
import type { ReportView } from "@/components/warga/status/report-card";
import { PageHeader } from "@/components/ui/page-header";
import { formatDayTimeWib } from "@/lib/format";
import { reportTitle, wastePointLabel } from "@/lib/status";
import { getDaftarLaporanStatus } from "@/lib/status-data";

export const metadata: Metadata = {
  title: "Status & Laporan Warga — SI-PANTAS",
  description:
    "Pantau laporan sampah di lingkungan RW XI Kelurahan Temas, dari yang baru masuk hingga yang sudah selesai ditangani.",
};

export default async function StatusPage() {
  const { reports: data, points: pointData, now } =
    await getDaftarLaporanStatus();

  const reports: ReportView[] = data.map((report) => ({
    id: report.reportCode,
    reportCode: report.reportCode,
    title: reportTitle(report),
    pointLabel: wastePointLabel(report.wastePoint),
    wastePoint: report.wastePoint ?? {
      id: "titik-tidak-diketahui",
      name: "Titik tidak diketahui",
    },
    category: report.category,
    description: report.description,
    status: report.status,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
    updatedLabel: formatDayTimeWib(report.updatedAt, now),
  }));

  const points = pointData.map((point) => ({
    id: point.id,
    label: wastePointLabel(point),
  }));

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-10 lg:px-14 lg:pb-20 lg:pt-12">
      <PageHeader
        title="Status & Laporan Warga"
        description="Pantau laporan sampah di lingkungan Anda, dari yang sudah ditindaklanjuti hingga yang masih diproses."
      />

      <StatusExplorer reports={reports} points={points} />
    </div>
  );
}
