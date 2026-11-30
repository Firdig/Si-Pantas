import type { Metadata } from "next";
import { OperatorPlaceholder } from "@/components/operator/operator-placeholder";

export const metadata: Metadata = {
  title: "Titik Sampah — Operator SI-PANTAS",
  description:
    "Kelola titik sampah dan pantau kondisinya di lingkungan RW XI Kelurahan Temas.",
};

export default function OperatorTitikSampahPage() {
  return (
    <OperatorPlaceholder
      title="Titik Sampah"
      description="Kelola titik sampah dan pantau kondisi terkini di setiap lokasi."
    />
  );
}
