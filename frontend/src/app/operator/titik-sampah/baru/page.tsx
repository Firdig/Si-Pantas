import type { Metadata } from "next";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import { TitikForm } from "@/components/operator/titik-sampah/titik-form";

export const metadata: Metadata = {
  title: "Tambah Titik Sampah — Operator SI-PANTAS",
  description:
    "Tambahkan titik pengumpulan sampah baru di lingkungan RW XI Kelurahan Temas.",
};

export default function TambahTitikSampahPage() {
  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Titik Sampah"
        description="Data berikut menjadi sumber informasi titik pada peta dan halaman warga."
      />

      <TitikForm />
    </div>
  );
}
