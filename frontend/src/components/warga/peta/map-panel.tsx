import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { SampahMap } from "@/components/warga/peta/sampah-map";
import type { PetaPointView } from "@/lib/peta";
import { pointConditionDisplay } from "@/lib/status";

type MapPanelProps = {
  points: PetaPointView[];
  activeId: string | null;
  selectedPoint: PetaPointView | null;
  onSelect: (id: string) => void;
  onCloseSelected: () => void;
};

export function MapPanel({
  points,
  activeId,
  selectedPoint,
  onSelect,
  onCloseSelected,
}: MapPanelProps) {
  const selectedStatus = selectedPoint
    ? pointConditionDisplay[selectedPoint.condition]
    : null;

  return (
    <section
      aria-labelledby="peta-rw-judul"
      className="rounded-card bg-brand-soft p-4 sm:p-5"
    >
      <div className="px-1 py-1">
        <h2
          id="peta-rw-judul"
          className="text-section-title font-semibold text-brand-dark"
        >
          Peta RW XI
        </h2>
        <p className="mt-1 text-caption text-ink-muted">
          Klik penanda besar untuk melihat ringkasan dan tautan detail titik.
        </p>
      </div>

      <div className="relative isolate z-0 mt-3 h-[300px] overflow-hidden rounded-xl border border-[#d8e7db] bg-brand-tint sm:h-[420px] lg:h-[500px]">
        <SampahMap points={points} activeId={activeId} onSelect={onSelect} />
      </div>

      <div aria-live="polite">
        {selectedPoint && selectedStatus ? (
          <article className="mt-3 rounded-xl border border-[#d8e7db] bg-surface p-4 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-item-title font-semibold leading-snug text-ink">
                    {selectedPoint.rt
                      ? `${selectedPoint.name} · ${selectedPoint.rt}`
                      : selectedPoint.name}
                  </h3>
                  <Badge tone={selectedStatus.tone}>
                    {selectedStatus.label}
                  </Badge>
                </div>

                <p className="mt-1.5 text-caption text-ink">
                  {selectedStatus.description}
                </p>

                <p className="mt-1 text-meta text-ink-muted">
                  {selectedPoint.address} · {selectedPoint.lastUpdatedLabel}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/peta/${selectedPoint.id}`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[10px] bg-brand px-4 text-caption font-semibold text-white transition-colors hover:bg-brand-dark sm:flex-none"
                >
                  Lihat Detail
                </Link>

                <button
                  type="button"
                  onClick={onCloseSelected}
                  aria-label="Tutup informasi titik"
                  className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-ink-muted transition-colors hover:bg-brand-tint hover:text-ink"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                    className="h-5 w-5"
                  >
                    <path
                      d="M5 5l10 10M15 5L5 15"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </article>
        ) : null}
      </div>
    </section>
  );
}
