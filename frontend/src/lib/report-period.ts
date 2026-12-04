import { formatDateShort } from "@/lib/format";

/** Pilihan periode pada halaman daftar laporan operator. */
export const REPORT_PERIODS = [
  "Harian",
  "Mingguan",
  "Bulanan",
  "Tahunan",
] as const;

export type ReportPeriod = (typeof REPORT_PERIODS)[number];

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export type ReportPeriodRange = {
  /** Awal periode inklusif, ISO 8601 UTC. */
  from: string;
  /** Akhir periode inklusif, ISO 8601 UTC. */
  to: string;
  /** Label ramah dibaca, mis. "minggu ini (30 Nov – 6 Des 2026)". */
  label: string;
};

/**
 * Awal hari kalender WIB dalam milidetik UTC.
 *
 * WIB tidak memakai DST, jadi offset tetap +07.00. Perhitungan dilakukan pada
 * komponen UTC dari waktu yang sudah digeser agar hasilnya tidak bergantung
 * zona waktu server/browser.
 */
function startOfWibDay(year: number, month: number, day: number): number {
  return Date.UTC(year, month, day) - WIB_OFFSET_MS;
}

/**
 * Rentang tanggal berjalan untuk filter periode laporan.
 *
 * - Harian: hari ini (00.00–23.59.59.999 WIB)
 * - Mingguan: Senin–Minggu minggu ini
 * - Bulanan: tanggal 1 sampai akhir bulan ini
 * - Tahunan: 1 Januari sampai 31 Desember tahun ini
 *
 * `now` eksplisit agar fungsi mudah diuji; pemanggilan dari komponen dilakukan
 * di dalam effect/event handler, bukan saat render (aturan Cache Components).
 */
export function getReportPeriodRange(
  period: ReportPeriod,
  now: Date = new Date(),
): ReportPeriodRange {
  const shifted = new Date(now.getTime() + WIB_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth();
  const day = shifted.getUTCDate();
  const weekday = shifted.getUTCDay();

  let start: number;
  let end: number;
  let label: string;

  if (period === "Harian") {
    start = startOfWibDay(year, month, day);
    end = start + DAY_MS - 1;
    label = `hari ini (${formatDateShort(new Date(start).toISOString())})`;
  } else if (period === "Mingguan") {
    const daysSinceMonday = (weekday + 6) % 7;
    start = startOfWibDay(year, month, day - daysSinceMonday);
    end = start + 7 * DAY_MS - 1;
    label = `minggu ini (${formatDateShort(
      new Date(start).toISOString(),
    )} – ${formatDateShort(new Date(end).toISOString())})`;
  } else if (period === "Bulanan") {
    start = startOfWibDay(year, month, 1);
    end = startOfWibDay(year, month + 1, 1) - 1;
    label = monthFormatter.format(new Date(start));
  } else {
    start = startOfWibDay(year, 0, 1);
    end = startOfWibDay(year + 1, 0, 1) - 1;
    label = `tahun ${year}`;
  }

  return {
    from: new Date(start).toISOString(),
    to: new Date(end).toISOString(),
    label,
  };
}
