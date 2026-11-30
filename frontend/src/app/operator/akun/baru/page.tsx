import type { Metadata } from "next";
import { AkunForm } from "@/components/operator/akun/akun-form";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";

export const metadata: Metadata = {
  title: "Tambah Operator — Operator SI-PANTAS",
  description:
    "Khusus Administrator. Peran akun pada halaman ini selalu Operator.",
};

export default function TambahOperatorPage() {
  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Operator"
        description="Khusus Administrator. Peran akun pada halaman ini selalu Operator."
      />

      <AkunForm />
    </div>
  );
}
