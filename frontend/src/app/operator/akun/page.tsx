import type { Metadata } from "next";
import { OperatorPlaceholder } from "@/components/operator/operator-placeholder";

export const metadata: Metadata = {
  title: "Akun Operator — SI-PANTAS",
  description:
    "Kelola akun operator dan hak akses pengurus RW XI Kelurahan Temas.",
};

export default function OperatorAkunPage() {
  return (
    <OperatorPlaceholder
      title="Operator (Admin)"
      description="Kelola akun operator dan hak akses pengurus RW XI."
    />
  );
}
