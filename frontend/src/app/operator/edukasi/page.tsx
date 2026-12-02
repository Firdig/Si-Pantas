import type { Metadata } from "next";
import Link from "next/link";
import { EdukasiTable } from "@/components/operator/edukasi/edukasi-table";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";

export const metadata: Metadata = {
  title: "Pusat Edukasi — Operator SI-PANTAS",
  description:
    "Kelola materi pemilahan dan pengurangan sampah untuk warga dan kader RW XI.",
};

export default function OperatorEdukasiPage() {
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

      <EdukasiTable />
    </div>
  );
}
