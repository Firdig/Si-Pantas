import type { Metadata } from "next";
import Link from "next/link";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import { TitikGrid } from "@/components/operator/titik-sampah/titik-grid";
import type { TitikCardData } from "@/components/operator/titik-sampah/titik-card";
import { formatRelativeDay, formatTimeWib } from "@/lib/format";
import { MOCK_NOW, operatorTitikSampah } from "@/lib/mock/operator/titik";

export const metadata: Metadata = {
  title: "Titik Sampah — Operator SI-PANTAS",
  description:
    "Tambah, ubah, atau nonaktifkan titik pengumpulan sampah RW XI Kelurahan Temas.",
};

export default function OperatorTitikSampahPage() {
  const points: TitikCardData[] = operatorTitikSampah.map((point) => {
    // "Hari ini, 07.30" — huruf awal kapital, sesuai desain.
    const day = formatRelativeDay(point.updatedAt, MOCK_NOW);

    return {
      ...point,
      updatedLabel: `${day.charAt(0).toUpperCase()}${day.slice(1)}, ${formatTimeWib(
        point.updatedAt,
      )}`,
    };
  });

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

      <TitikGrid points={points} />
    </div>
  );
}
