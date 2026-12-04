import type { Metadata } from "next";
import Link from "next/link";
import { AkunTable } from "@/components/operator/akun/akun-table";
import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";

export const metadata: Metadata = {
  title: "Akun Operator — Operator SI-PANTAS",
  description:
    "Khusus Administrator: membuat, mengaktifkan, menonaktifkan, dan mengelola akun operator RW XI.",
};

export default function OperatorAkunPage() {
  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader
        title="Akun Operator"
        description="Khusus Administrator: membuat, mengaktifkan, menonaktifkan, dan mengelola akun operator."
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-[6px] bg-[#e8eefb] px-2 py-1 text-[10px] font-semibold leading-none text-[#2d4f8f]">
            Admin only
          </span>

          <Link
            href="/operator/akun/baru"
            className="inline-flex min-h-[38px] items-center justify-center rounded-[8px] bg-brand px-3.5 text-[12px] font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
          >
            Tambah Operator
          </Link>
        </div>
      </OperatorPageHeader>

      <AkunTable />
    </div>
  );
}
