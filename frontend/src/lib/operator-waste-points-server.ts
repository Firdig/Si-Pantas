import { revalidatePath, revalidateTag } from "next/cache";
import {
  BERANDA_WARGA_CACHE_TAG,
  PETA_TITIK_CACHE_TAG,
  STATUS_LAPORAN_CACHE_TAG,
} from "@/lib/cache-tags";
import type { OperatorWastePoint } from "@/lib/operator-waste-points";

/** Bentuk record `WastePoint` dari backend. */
export type BackendWastePointRecord = {
  id: string;
  name: string;
  address: string;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
  isActive: boolean;
  activeReports?: number;
  createdAt: string | Date;
  updatedAt: string | Date;
};

export function toOperatorWastePoint(
  record: BackendWastePointRecord,
): OperatorWastePoint {
  return {
    id: record.id,
    name: record.name,
    address: record.address,
    description: record.description,
    latitude: record.latitude !== null ? Number(record.latitude) : null,
    longitude: record.longitude !== null ? Number(record.longitude) : null,
    photoUrl: record.photoUrl,
    isActive: record.isActive,
    activeReports: record.activeReports ?? 0,
    createdAt: new Date(record.createdAt).toISOString(),
    updatedAt: new Date(record.updatedAt).toISOString(),
  };
}

/**
 * Segarkan seluruh tampilan publik yang memakai data titik sampah:
 * peta, ringkasan beranda (jumlah titik aktif), dan halaman cek status
 * (label lokasi laporan).
 */
export function revalidateWastePointViews() {
  for (const tag of [
    PETA_TITIK_CACHE_TAG,
    BERANDA_WARGA_CACHE_TAG,
    STATUS_LAPORAN_CACHE_TAG,
  ]) {
    revalidateTag(tag, { expire: 0 });
  }

  revalidatePath("/peta");
  revalidatePath("/");
}
