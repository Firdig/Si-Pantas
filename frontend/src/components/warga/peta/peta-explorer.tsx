"use client";

import { useState } from "react";
import { MapPanel } from "@/components/warga/peta/map-panel";
import { PointCard } from "@/components/warga/peta/point-card";
import type { PetaPointView } from "@/lib/peta";

type PetaExplorerProps = {
  points: PetaPointView[];
};

/**
 * Satu-satunya pulau client pada halaman ini: menyinkronkan penanda peta
 * dengan kartu daftar titik di bawahnya.
 */
export function PetaExplorer({ points }: PetaExplorerProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);

  const selectedPoint =
    points.find((point) => point.id === selectedPointId) ?? null;

  function handleMapSelect(id: string) {
    setActiveId(id);
    setSelectedPointId(id);
  }

  function handleCloseSelected() {
    setSelectedPointId(null);
  }

  return (
    <div className="mt-8 space-y-8">
      <MapPanel
        points={points}
        activeId={activeId}
        selectedPoint={selectedPoint}
        onSelect={handleMapSelect}
        onCloseSelected={handleCloseSelected}
      />

      <section aria-labelledby="daftar-titik-judul">
        <h2
          id="daftar-titik-judul"
          className="text-section-title font-semibold text-ink"
        >
          Daftar titik
        </h2>

        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {points.map((point) => (
            <PointCard
              key={point.id}
              point={point}
              lastUpdatedLabel={point.lastUpdatedLabel}
              active={point.id === activeId}
              onSelect={() => setActiveId(point.id)}
            />
          ))}
        </ul>
      </section>
    </div>
  );
}
