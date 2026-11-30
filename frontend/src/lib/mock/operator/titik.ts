import { MOCK_NOW, titikSampah } from "@/lib/mock/warga/titik";

/**
 * Titik sampah versi operator. Bentuknya mengikuti model `WastePoint` di
 * backend, ditambah `description` (belum ada di backend) dan hitungan laporan
 * aktif untuk kebutuhan tampilan.
 */
export type OperatorWastePoint = {
  id: string;
  /** "Titik 1 - RT 01" */
  name: string;
  rt: string;
  address: string;
  latitude: number;
  longitude: number;
  /** Belum ada di model `WastePoint`; perlu ditambahkan di backend. */
  description: string;
  photoUrl: string | null;
  isActive: boolean;
  /** ISO 8601 — label dibentuk saat render. */
  updatedAt: string;
  activeReports: number;
};

const description: Record<string, string> = {
  "titik-1": "Titik pengumpulan prioritas untuk warga RT 01.",
  "titik-2": "Titik pengumpulan prioritas untuk warga RT 02.",
  "titik-3": "Titik pengumpulan prioritas untuk warga RT 04.",
};

const activeReports: Record<string, number> = {
  "titik-1": 1,
  "titik-2": 3,
  "titik-3": 0,
};

/** Data contoh 3 titik pada desain "Titik Sampah" (ITERASI 2). */
export const operatorTitikSampah: OperatorWastePoint[] = titikSampah.map(
  (point) => ({
    id: point.id,
    name: `${point.name} - ${point.rt}`,
    rt: point.rt,
    address: point.address,
    latitude: point.latitude,
    longitude: point.longitude,
    description: description[point.id] ?? "",
    photoUrl: point.photoUrl ?? null,
    isActive: true,
    updatedAt: point.lastUpdatedAt,
    activeReports: activeReports[point.id] ?? 0,
  }),
);

export function getOperatorTitikById(
  id: string,
): OperatorWastePoint | undefined {
  return operatorTitikSampah.find((point) => point.id === id);
}

/** Waktu acuan label relatif ("Hari ini, 07.30"). */
export { MOCK_NOW };
