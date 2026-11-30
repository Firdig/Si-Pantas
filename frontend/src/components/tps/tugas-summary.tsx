import { cn } from "@/lib/cn";

type TugasSummaryProps = {
  groupLabel: string;
  totalPoints: number;
  completedPoints: number;
  /** Sudah dimulai? Menentukan kalimat penjelas. */
  opened: boolean;
};

/**
 * Kartu ringkasan grup pengangkutan: badge progres + satu baris penjelas.
 * Tiga keadaan mengikuti desain: belum mulai, sebagian selesai, semua selesai.
 */
export function TugasSummary({
  groupLabel,
  totalPoints,
  completedPoints,
  opened,
}: TugasSummaryProps) {
  const selesaiPenuh = completedPoints === totalPoints;

  return (
    <section className="rounded-[14px] border border-line-strong bg-surface px-4 py-3.5 lg:px-5 lg:py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-[16px] font-bold leading-tight text-ink">
          Pengangkutan {groupLabel}
        </h2>

        {!opened ? (
          <span className="inline-flex items-center rounded-full bg-[#e8eefb] px-2.5 py-1 text-[12px] font-semibold leading-none text-[#2d4f8f]">
            {totalPoints} titik
          </span>
        ) : (
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none",
              selesaiPenuh
                ? "bg-brand-soft text-brand"
                : "bg-operator-amber-soft text-operator-amber",
            )}
          >
            {completedPoints} dari {totalPoints} selesai
          </span>
        )}
      </div>

      <p className="mt-2 text-[12px] leading-relaxed text-ink-muted lg:text-[12.5px]">
        {!opened
          ? "Belum ada titik yang ditandai selesai."
          : selesaiPenuh
            ? "Seluruh titik pada grup ini sudah ditandai selesai."
            : "Gunakan halaman yang sama sampai seluruh titik selesai."}
      </p>
    </section>
  );
}
