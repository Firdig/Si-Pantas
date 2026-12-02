"use cache";

import { cacheLife, cacheTag } from "next/cache";
import { ApiError, apiGet } from "@/lib/api";
import { STATUS_LAPORAN_CACHE_TAG } from "@/lib/cache-tags";
import type {
  PublicReportDetail,
  PublicReportSummary,
  PublicWastePoint,
} from "@/types/api";

/**
 * Data halaman Cek Status warga.
 *
 * Memakai endpoint publik backend (tanpa login):
 * - GET /api/v1/public/reports
 * - GET /api/v1/public/reports/:code
 * - GET /api/v1/public/waste-points
 *
 * Endpoint `/kader/reports` dan `/operator/reports` tidak dipakai karena
 * membutuhkan JWT dan memakai ID internal, sedangkan warga mencari laporan
 * lewat `reportCode`.
 *
 * Cache disegarkan paling lambat setiap ±1 menit supaya status laporan yang
 * diubah petugas tidak tertinggal terlalu lama, tanpa membebani backend pada
 * setiap kunjungan.
 */

const CACHE_TAG = STATUS_LAPORAN_CACHE_TAG;

/** Maksimum `limit` yang diizinkan backend. */
const MAKS_DATA = 100;

export type DaftarLaporanStatus = {
  reports: PublicReportSummary[];
  points: PublicWastePoint[];
  /** Waktu acuan label relatif ("hari ini", "kemarin"). */
  now: Date;
};

export async function getDaftarLaporanStatus(): Promise<DaftarLaporanStatus> {
  cacheLife("minutes");
  cacheTag(CACHE_TAG);

  const [reportsResult, pointsResult] = await Promise.allSettled([
    apiGet<PublicReportSummary[]>("/public/reports", {
      query: { limit: MAKS_DATA },
    }),
    apiGet<PublicWastePoint[]>("/public/waste-points", {
      query: { limit: MAKS_DATA },
    }),
  ]);

  if (reportsResult.status === "rejected") {
    console.error(
      "[status] Gagal mengambil daftar laporan publik:",
      reportsResult.reason,
    );
  }

  if (pointsResult.status === "rejected") {
    console.error(
      "[status] Gagal mengambil daftar titik sampah publik:",
      pointsResult.reason,
    );
  }

  return {
    reports:
      reportsResult.status === "fulfilled" ? reportsResult.value.data : [],
    points: pointsResult.status === "fulfilled" ? pointsResult.value.data : [],
    now: new Date(),
  };
}

export async function getLaporanStatusByKode(
  kode: string,
): Promise<{ report: PublicReportDetail; now: Date } | null> {
  cacheLife("minutes");
  cacheTag(CACHE_TAG);

  try {
    const { data } = await apiGet<PublicReportDetail>(
      `/public/reports/${encodeURIComponent(kode)}`,
    );

    return { report: data, now: new Date() };
  } catch (error) {
    // 404 = kode tidak ada. Kegagalan lain (mis. backend mati) juga
    // dikembalikan null agar halaman menampilkan notFound, bukan crash.
    if (error instanceof ApiError && error.status !== 404) {
      console.error(`[status] Gagal mengambil laporan "${kode}":`, error);
    }

    return null;
  }
}
