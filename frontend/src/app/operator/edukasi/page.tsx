import type { Metadata } from "next";
import { OperatorPlaceholder } from "@/components/operator/operator-placeholder";

export const metadata: Metadata = {
  title: "Edukasi — Operator SI-PANTAS",
  description:
    "Kelola artikel dan materi edukasi pengelolaan sampah untuk warga RW XI.",
};

export default function OperatorEdukasiPage() {
  return (
    <OperatorPlaceholder
      title="Edukasi"
      description="Kelola artikel dan materi edukasi pengelolaan sampah untuk warga."
    />
  );
}
