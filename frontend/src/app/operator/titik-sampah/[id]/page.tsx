import type { Metadata } from "next";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import { TitikEditLoader } from "@/components/operator/titik-sampah/titik-edit-loader";

export const metadata: Metadata = {
  title: "Edit Titik Sampah — Operator SI-PANTAS",
  description:
    "Perbarui nama, lokasi, koordinat, foto, deskripsi, dan status titik sampah.",
};

/** Halaman membaca `params`; biarkan server menunggu sebelum mengirim shell. */
export const instant = false;

export default async function EditTitikSampahPage({
  params,
}: PageProps<"/operator/titik-sampah/[id]">) {
  const { id } = await params;

  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Titik Sampah"
        description="Data berikut menjadi sumber informasi titik pada peta dan halaman warga."
      />

      <TitikEditLoader id={id} />
    </div>
  );
}
