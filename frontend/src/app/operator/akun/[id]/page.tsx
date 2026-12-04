import type { Metadata } from "next";
import { AkunEditLoader } from "@/components/operator/akun/akun-edit-loader";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";

export const metadata: Metadata = {
  title: "Edit Akun Operator — Operator SI-PANTAS",
  description:
    "Perbarui nama, kata sandi, dan status akun operator RW XI.",
};

/** Halaman membaca `params`; biarkan server menunggu sebelum mengirim shell. */
export const instant = false;

export default async function EditOperatorPage({
  params,
}: PageProps<"/operator/akun/[id]">) {
  const { id } = await params;

  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Operator"
        description="Khusus Administrator. Peran akun pada halaman ini selalu Operator."
      />

      <AkunEditLoader id={id} />
    </div>
  );
}
