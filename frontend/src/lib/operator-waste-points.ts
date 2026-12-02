/**
 * Tipe bersama untuk titik sampah versi operator.
 *
 * `activeReports` dihitung backend (`_count.reports` dengan status
 * PENDING/IN_PROGRESS) sehingga kartu menampilkan angka nyata.
 */
export type OperatorWastePoint = {
  id: string;
  name: string;
  address: string;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
  isActive: boolean;
  /** Jumlah laporan yang belum selesai di titik ini. */
  activeReports: number;
  /** ISO 8601 — label waktu dibentuk saat render. */
  createdAt: string;
  updatedAt: string;
};
