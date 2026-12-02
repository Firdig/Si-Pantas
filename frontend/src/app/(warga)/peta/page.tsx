import type { Metadata } from "next";
import { Suspense } from "react";
import { PetaExplorer } from "@/components/warga/peta/peta-explorer";
import { PageHeader } from "@/components/ui/page-header";
import { formatRelativeDay } from "@/lib/format";
import { getDaftarTitikSampah, type PetaPointView } from "@/lib/peta";

export const metadata: Metadata = {
  title: "Peta Titik Sampah — SI-PANTAS",
  description:
    "Lihat titik pengumpulan sampah prioritas di RW XI Kelurahan Temas beserta kondisi terakhirnya.",
};

async function PetaContent() {
  const { points: data, now } = await getDaftarTitikSampah();

  const points: PetaPointView[] = data.map((point) => ({
    ...point,
    lastUpdatedLabel: `Terakhir diperbarui ${formatRelativeDay(
      point.lastUpdatedAt,
      now,
    )}.`,
  }));

  if (points.length === 0) {
    return (
      <p className="mt-8 rounded-lg border border-line bg-surface px-4 py-6 text-center text-caption text-ink-muted">
        Belum ada titik sampah aktif yang dapat ditampilkan. Silakan cek
        kembali nanti.
      </p>
    );
  }

  return <PetaExplorer points={points} />;
}

function PetaFallback() {
  return (
    <div aria-busy="true" className="mt-8 space-y-8">
      <div className="rounded-card bg-brand-soft p-4 sm:p-5">
        <div className="h-[300px] animate-pulse rounded-xl border border-[#d8e7db] bg-brand-tint sm:h-[420px] lg:h-[500px]" />
      </div>
    </div>
  );
}

export default function PetaPage() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-10 lg:px-14 lg:pb-20 lg:pt-12">
      <PageHeader
        title="Peta Titik Sampah"
        description="Lihat titik pengumpulan sampah prioritas dan kondisi terakhirnya."
      />

      <Suspense fallback={<PetaFallback />}>
        <PetaContent />
      </Suspense>
    </div>
  );
}
