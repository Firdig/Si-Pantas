"use client";

import { useState } from "react";
import {
  TitikCard,
  type TitikCardData,
} from "@/components/operator/titik-sampah/titik-card";

/**
 * Grid kartu titik sampah. Tombol aktif/nonaktif hanya mengubah state di
 * layar — belum memanggil `PATCH /api/v1/operator/waste-points/:id`.
 */
export function TitikGrid({ points }: { points: TitikCardData[] }) {
  const [items, setItems] = useState(points);

  function toggleActive(id: string) {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, isActive: !item.isActive } : item,
      ),
    );
  }

  return (
    <>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((point) => (
          <TitikCard
            key={point.id}
            point={point}
            onToggleActive={toggleActive}
          />
        ))}
      </ul>
    </>
  );
}
