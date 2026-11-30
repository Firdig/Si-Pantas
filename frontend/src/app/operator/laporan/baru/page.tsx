import type { Metadata } from "next";
import Link from "next/link";
import { TambahLaporanForm } from "@/components/operator/laporan/tambah-laporan-form";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import { operatorPoints } from "@/lib/mock/operator/laporan";

export const metadata: Metadata = {
  title: "Tambah Laporan — Operator SI-PANTAS",
  description:
    "Pilih satu atau beberapa titik yang sampahnya penuh. Setiap titik akan menjadi laporan terpisah.",
};

export default function OperatorTambahLaporanPage() {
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
        <OperatorPageHeader
          title="Tambah Laporan"
          description="Pilih satu atau beberapa titik yang sampahnya penuh. Setiap titik akan menjadi laporan terpisah."
        />
      </div>

      <TambahLaporanForm points={operatorPoints} />
    </div>
  );
}
