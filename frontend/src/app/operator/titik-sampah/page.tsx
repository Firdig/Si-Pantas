import type { Metadata } from "next";
import Link from "next/link";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import { TitikGrid } from "@/components/operator/titik-sampah/titik-grid";

export const metadata: Metadata = {
  title: "Titik Sampah — Operator SI-PANTAS",
  description:
    "Tambah, ubah, atau nonaktifkan titik pengumpulan sampah RW XI Kelurahan Temas.",
};

export default function OperatorTitikSampahPage() {
  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Titik Sampah"
        description="Tambah, ubah, atau nonaktifkan titik pengumpulan sampah."
      >
        <Link
          href="/operator/titik-sampah/baru"
          className="inline-flex min-h-[42px] items-center justify-center rounded-[10px] bg-brand px-4 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
        >
          Tambah Titik
        </Link>
      </OperatorPageHeader>

      <TitikGrid />
    </div>
  );
}
