import type { Metadata } from "next";
import Link from "next/link";
import {
  EdukasiTable,
  type EducationRow,
} from "@/components/operator/edukasi/edukasi-table";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import { formatRelativeDay, formatTimeWib } from "@/lib/format";
import { operatorEducation } from "@/lib/mock/operator/edukasi";
import { MOCK_NOW } from "@/lib/mock/warga/titik";

export const metadata: Metadata = {
  title: "Pusat Edukasi — Operator SI-PANTAS",
  description:
    "Kelola materi pemilahan dan pengurangan sampah untuk warga dan kader RW XI.",
};

export default function OperatorEdukasiPage() {
  const rows: EducationRow[] = operatorEducation.map((item) => {
    // "Hari ini, 09.15" · "Kemarin, 15.20" · "2 hari lalu"
    const day = formatRelativeDay(item.updatedAt, MOCK_NOW);
    const pakaiJam = day === "hari ini" || day === "kemarin";

    return {
      id: item.id,
      title: item.title,
      category: item.category,
      status: item.status,
      updatedLabel: `${day.charAt(0).toUpperCase()}${day.slice(1)}${
        pakaiJam ? `, ${formatTimeWib(item.updatedAt)}` : ""
      }`,
    };
  });

  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Pusat Edukasi"
        description="Kelola materi pemilahan dan pengurangan sampah untuk warga dan kader."
      >
        <Link
          href="/operator/edukasi/baru"
          className="inline-flex min-h-[42px] items-center justify-center rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
        >
          Tambah Materi
        </Link>
      </OperatorPageHeader>

      <EdukasiTable rows={rows} />
    </div>
  );
}
