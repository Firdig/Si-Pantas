import Link from "next/link";
import { cn } from "@/lib/cn";
import type { OperatorWastePoint } from "@/lib/operator-waste-points";
import { wastePointRt } from "@/lib/status";

/** "Pembaruan terakhir: Hari ini, 07.30" */
export type TitikCardData = OperatorWastePoint & {
  updatedLabel: string;
};

/**
 * Satu kartu titik sampah pada halaman daftar: foto, nama + status, lokasi,
 * waktu pembaruan, jumlah laporan aktif, lalu tombol Edit & aktif/nonaktif.
 */
export function TitikCard({
  point,
  pending,
  onToggleActive,
}: {
  point: TitikCardData;
  pending: boolean;
  onToggleActive: (id: string) => void;
}) {
  // Backend tidak menyimpan kolom `rt`; label diturunkan dari alamat bila ada.
  const rt = wastePointRt(point.address);

  return (
    <li className="flex flex-col rounded-xl border border-line-strong bg-surface p-3">
      {point.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- URL foto bebas dari backend
        <img
          src={point.photoUrl}
          alt={`Foto ${point.name}`}
          className="h-[86px] w-full rounded-lg object-cover"
        />
      ) : (
        <div className="flex h-[86px] w-full items-center justify-center rounded-lg bg-[#f1f3f0]">
          <span className="text-[11px] text-ink-subtle">Foto titik</span>
        </div>
      )}

      <div className="mt-2 flex items-start justify-between gap-2">
        <h2 className="min-w-0 truncate text-[14px] font-semibold leading-snug text-ink">
          {point.name}
        </h2>

        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
            point.isActive
              ? "bg-brand-soft text-brand"
              : "bg-[#fdeceb] text-[#b93b32]",
          )}
        >
          {point.isActive ? "Aktif" : "Nonaktif"}
        </span>
      </div>

      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-subtle">
        {rt ? `${rt}, RW XI` : point.address}
      </p>

      <p className="mt-1.5 text-[11px] leading-snug text-ink-subtle">
        Pembaruan terakhir: {point.updatedLabel}
      </p>

      <p className="mt-1 text-[12px] font-semibold leading-snug text-ink">
        {point.activeReports} laporan aktif
      </p>

      <div className="mt-auto grid gap-2 pt-3">
        <Link
          href={`/operator/titik-sampah/${point.id}`}
          className="inline-flex min-h-9 items-center justify-center rounded-[10px] border border-brand bg-surface px-3 text-[12px] font-semibold text-brand transition-colors hover:bg-brand-tint"
        >
          Edit Titik
        </Link>

        <button
          type="button"
          onClick={() => onToggleActive(point.id)}
          disabled={pending}
          aria-pressed={!point.isActive}
          className={cn(
            "inline-flex min-h-9 items-center justify-center rounded-[10px] border bg-surface px-3 text-[12px] font-semibold transition-colors disabled:cursor-wait disabled:opacity-60",
            point.isActive
              ? "border-[#e2b3ae] text-[#b93b32] hover:bg-[#fdeceb]"
              : "border-brand text-brand hover:bg-brand-tint",
          )}
        >
          {pending
            ? "Menyimpan…"
            : point.isActive
              ? "Nonaktifkan"
              : "Aktifkan"}
        </button>
      </div>
    </li>
  );
}
