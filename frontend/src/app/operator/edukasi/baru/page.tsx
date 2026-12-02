import type { Metadata } from "next";
import { EdukasiForm } from "@/components/operator/edukasi/edukasi-form";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";

export const metadata: Metadata = {
  title: "Tambah Materi Edukasi — Operator SI-PANTAS",
};

export default function TambahEdukasiPage() {
  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Materi Edukasi"
      />

      <EdukasiForm />
    </div>
  );
}
