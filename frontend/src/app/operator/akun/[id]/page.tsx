import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AkunForm } from "@/components/operator/akun/akun-form";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";
import {
  getOperatorAccountById,
  operatorAccounts,
} from "@/lib/mock/operator/akun";

/** Form memakai `params`, jadi navigasinya boleh menunggu server dulu. */
export const instant = false;

export function generateStaticParams() {
  return operatorAccounts.map((account) => ({ id: account.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/operator/akun/[id]">): Promise<Metadata> {
  const { id } = await params;
  const account = getOperatorAccountById(id);

  return {
    title: account
      ? `Edit ${account.name} — Operator SI-PANTAS`
      : "Akun tidak ditemukan — Operator SI-PANTAS",
  };
}

export default async function EditOperatorPage({
  params,
}: PageProps<"/operator/akun/[id]">) {
  const { id } = await params;
  const account = getOperatorAccountById(id);

  if (!account) notFound();

  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Tambah / Edit Operator"
        description="Khusus Administrator. Peran akun pada halaman ini selalu Operator."
      />

      <AkunForm account={account} />
    </div>
  );
}
