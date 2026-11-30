import type { Metadata } from "next";
import { OperatorPlaceholder } from "@/components/operator/operator-placeholder";

export const metadata: Metadata = {
  title: "Laporan Sampah — Operator SI-PANTAS",
  description:
    "Kelola dan tindak lanjuti laporan sampah warga RW XI Kelurahan Temas.",
};

export default function OperatorLaporanPage() {
  return (
    <OperatorPlaceholder
      title="Laporan Sampah"
      description="Kelola dan tindak lanjuti laporan sampah yang masuk dari warga."
    />
  );
}
