import type { Metadata } from "next";
import Link from "next/link";
import { LaporanExplorer } from "@/components/operator/laporan/laporan-explorer";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";

export const metadata: Metadata = {
  title: "Laporan Sampah — Operator SI-PANTAS",
  description:
    "Setiap titik memiliki ID laporan sendiri. Laporan yang dibuat bersamaan tetap tergabung dalam satu grup pengangkutan.",
};

export default function OperatorLaporanPage() {
  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Laporan Sampah"
        description="Setiap titik memiliki ID laporan sendiri. Laporan yang dibuat bersamaan tetap tergabung dalam satu grup pengangkutan."
      >
        <Link
          href="/operator/laporan/baru"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[10px] bg-brand px-4 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
          Tambah Laporan
        </Link>
      </OperatorPageHeader>

      <LaporanExplorer />
    </div>
  );
}
