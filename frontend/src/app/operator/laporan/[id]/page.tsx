import type { Metadata } from "next";
import Link from "next/link";
import { LaporanDetailLoader } from "@/components/operator/laporan/laporan-detail-loader";

export const metadata: Metadata = {
  title: "Detail Laporan — Operator SI-PANTAS",
  description:
    "Satu ID laporan untuk satu titik. Status diperbarui otomatis dari halaman TPS.",
};

/** Halaman membaca `params`; biarkan server menunggu sebelum mengirim shell. */
export const instant = false;

export default async function OperatorLaporanDetailPage({
  params,
}: PageProps<"/operator/laporan/[id]">) {
  const { id } = await params;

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

      <LaporanDetailLoader id={id} />
    </div>
  );
}
