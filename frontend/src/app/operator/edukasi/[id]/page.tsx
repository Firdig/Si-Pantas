import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EdukasiForm } from "@/components/operator/edukasi/edukasi-form";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import {
  getOperatorEducationById,
  operatorEducation,
} from "@/lib/mock/operator/edukasi";

/** Form memakai `params`, jadi navigasinya boleh menunggu server dulu. */
export const instant = false;

export function generateStaticParams() {
  return operatorEducation.map((item) => ({ id: item.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/operator/edukasi/[id]">): Promise<Metadata> {
  const { id } = await params;
  const item = getOperatorEducationById(id);

  return {
    title: item
      ? `${item.title} — Operator SI-PANTAS`
      : "Materi tidak ditemukan — Operator SI-PANTAS",
  };
}

export default async function EditEdukasiPage({
  params,
}: PageProps<"/operator/edukasi/[id]">) {
  const { id } = await params;
  const item = getOperatorEducationById(id);

  if (!item) notFound();

  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Materi Edukasi"
        description="Form mengikuti atribut minimal EducationContent pada PRD."
      />

      <EdukasiForm item={item} />
    </div>
  );
}
