import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import { TitikForm } from "@/components/operator/titik-sampah/titik-form";
import {
  getOperatorTitikById,
  operatorTitikSampah,
} from "@/lib/mock/operator/titik";

/** Form memakai `params`, jadi navigasinya boleh menunggu server dulu. */
export const instant = false;

export function generateStaticParams() {
  return operatorTitikSampah.map((point) => ({ id: point.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/operator/titik-sampah/[id]">): Promise<Metadata> {
  const { id } = await params;
  const point = getOperatorTitikById(id);

  return {
    title: point
      ? `Edit ${point.name} — Operator SI-PANTAS`
      : "Titik tidak ditemukan — Operator SI-PANTAS",
  };
}

export default async function EditTitikSampahPage({
  params,
}: PageProps<"/operator/titik-sampah/[id]">) {
  const { id } = await params;
  const point = getOperatorTitikById(id);

  if (!point) notFound();

  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Titik Sampah"
        description="Data berikut menjadi sumber informasi titik pada peta dan halaman warga."
      />

      <TitikForm point={point} />
    </div>
  );
}
