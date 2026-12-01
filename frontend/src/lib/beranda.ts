"use cache";

import { cacheLife, cacheTag } from "next/cache";
import { apiGet } from "@/lib/api";
import { BERANDA_WARGA_CACHE_TAG } from "@/lib/cache-tags";
import type { PublicWastePoint } from "@/types/api";

/**
 * Data ringkasan halaman Beranda warga.
 *
 * Memakai endpoint publik backend (tanpa login):
 * - GET /api/v1/public/waste-points
 *
 * `limit: 1` dipakai karena halaman hanya butuh `meta.total` (jumlah seluruh
 * titik aktif). Backend tetap menghitung total lewat query `count`, jadi
 * angkanya akurat meskipun hanya satu baris yang diambil.
 *
 * Cache disegarkan paling lambat setiap ±1 menit, sama seperti halaman
 * Peta dan Cek Status.
 */

const CACHE_TAG = BERANDA_WARGA_CACHE_TAG;

export type RingkasanBeranda = {
  /** `null` bila backend tidak bisa dihubungi, agar UI tidak menampilkan 0 palsu. */
  totalTitik: number | null;
};

export async function getRingkasanBeranda(): Promise<RingkasanBeranda> {
  cacheLife("minutes");
  cacheTag(CACHE_TAG);

  try {
    const { meta } = await apiGet<PublicWastePoint[]>("/public/waste-points", {
      query: { limit: 1 },
    });

    return { totalTitik: meta?.total ?? null };
  } catch (error) {
    // Jangan gagalkan render/build hanya karena backend belum menyala.
    console.error("[beranda] Gagal mengambil ringkasan RW:", error);
    return { totalTitik: null };
  }
}
