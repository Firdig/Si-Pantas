"use cache";

import { cacheLife, cacheTag } from "next/cache";
import { ApiError, apiGet } from "@/lib/api";
import { PETA_TITIK_CACHE_TAG } from "@/lib/cache-tags";
import { wastePointRt } from "@/lib/status";
import type { PointCondition, PublicWastePoint } from "@/types/api";

/**
 * Data halaman Peta Titik Sampah warga.
 *
 * Memakai endpoint publik backend (tanpa login):
 * - GET /api/v1/public/waste-points
 * - GET /api/v1/public/waste-points/:id
 *
 * Backend sudah menghitung `condition` dan `lastUpdatedAt` dari laporan pada
 * titik tersebut, jadi halaman tinggal menampilkannya.
 *
 * Cache disegarkan paling lambat setiap ±1 menit supaya perubahan kondisi
 * titik dari petugas tidak tertinggal terlalu lama.
 */

const CACHE_TAG = PETA_TITIK_CACHE_TAG;

/**
 * Cache server 60 detik (dan langsung dibersihkan oleh `revalidateTag` saat
 * operator mengubah/menonaktifkan titik), dengan `stale: 0` agar Client Router
 * Cache tidak menahan daftar titik lama sampai 5 menit di browser.
 */
const PETA_CACHE_LIFE = {
  stale: 0,
  revalidate: 60,
  expire: 3600,
} as const;

/** Maksimum `limit` yang diizinkan backend. */
const MAKS_TITIK = 100;

/** Titik sampah dalam bentuk yang dipakai komponen peta. */
export type PetaPoint = {
  id: string;
  name: string;
  /** "RT 01" bila terdeteksi dari alamat; backend belum punya kolom `rt`. */
  rt: string | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
  condition: PointCondition;
  lastUpdatedAt: string;
};

/** `PetaPoint` + label waktu siap pakai agar server/browser render identik. */
export type PetaPointView = PetaPoint & {
  lastUpdatedLabel: string;
};

function toPetaPoint(point: PublicWastePoint): PetaPoint {
  return {
    id: point.id,
    name: point.name,
    rt: wastePointRt(point.address),
    address: point.address,
    latitude: point.latitude,
    longitude: point.longitude,
    photoUrl: point.photoUrl,
    condition: point.condition,
    lastUpdatedAt: point.lastUpdatedAt,
  };
}

export async function getDaftarTitikSampah(): Promise<{
  points: PetaPoint[];
  now: Date;
}> {
  cacheLife(PETA_CACHE_LIFE);
  cacheTag(CACHE_TAG);

  try {
    const { data } = await apiGet<PublicWastePoint[]>("/public/waste-points", {
      query: { limit: MAKS_TITIK },
    });

    return { points: data.map(toPetaPoint), now: new Date() };
  } catch (error) {
    // Jangan gagalkan render/build hanya karena backend belum menyala.
    console.error("[peta] Gagal mengambil daftar titik sampah:", error);
    return { points: [], now: new Date() };
  }
}

export async function getTitikSampahById(
  id: string,
): Promise<{ point: PetaPoint; now: Date } | null> {
  cacheLife(PETA_CACHE_LIFE);
  cacheTag(CACHE_TAG);

  try {
    const { data } = await apiGet<PublicWastePoint>(
      `/public/waste-points/${encodeURIComponent(id)}`,
    );

    return { point: toPetaPoint(data), now: new Date() };
  } catch (error) {
    // 404 = titik tidak ada / nonaktif. Kegagalan lain (mis. backend mati)
    // juga dikembalikan null agar halaman menampilkan notFound, bukan crash.
    if (!(error instanceof ApiError) || error.status !== 404) {
      console.error(`[peta] Gagal mengambil titik "${id}":`, error);
    }

    return null;
  }
}
