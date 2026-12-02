import type { Metadata } from "next";
import { EdukasiEditLoader } from "@/components/operator/edukasi/edukasi-edit-loader";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";

export const metadata: Metadata = {
  title: "Edit Materi Edukasi — Operator SI-PANTAS",
  description:
    "Perbarui judul, kategori, isi, gambar, dan status materi edukasi.",
};

/** Halaman membaca `params`; biarkan server menunggu sebelum mengirim shell. */
export const instant = false;

export default async function EditEdukasiPage({
  params,
}: PageProps<"/operator/edukasi/[id]">) {
  const { id } = await params;

  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Materi Edukasi"
      />

      <EdukasiEditLoader id={id} />
    </div>
  );
}
