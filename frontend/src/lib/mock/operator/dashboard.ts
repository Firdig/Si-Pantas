import { titikSampah } from "@/lib/mock/warga/titik";
import type { PointCondition } from "@/types/api";

/** Profil pengurus yang sedang masuk. Sementara data contoh. */
export const operatorProfile = {
  name: "Operator RW",
  username: "operator.rw11",
};

export type DashboardStatTone = "brand" | "info" | "warning";

export type DashboardStat = {
  label: string;
  value: number;
  tone: DashboardStatTone;
};

/**
 * Ringkasan dashboard — mengikuti 5 kartu pada desain ITERASI 2.
 * Nanti diisi dari `summary` pada `GET /api/v1/operator/dashboard`.
 */
export const dashboardStats: DashboardStat[] = [
  { label: "Titik aktif", value: 3, tone: "brand" },
  { label: "Total laporan", value: 24, tone: "info" },
  { label: "Laporan baru", value: 7, tone: "info" },
  { label: "Proses Tindak Lanjut", value: 3, tone: "warning" },
  { label: "Selesai", value: 12, tone: "brand" },
];

export type DashboardPoint = {
  id: string;
  name: string;
  rt: string;
  latitude: number;
  longitude: number;
  condition: PointCondition;
  activeReports: number;
};

/**
 * Jumlah laporan aktif per titik masih ditulis eksplisit agar cocok dengan
 * desain. Saat API siap, hitung dari laporan berstatus PENDING/IN_PROGRESS.
 */
const activeReportsByPoint: Record<string, number> = {
  "titik-1": 1,
  "titik-2": 3,
  "titik-3": 0,
};

export const petaTitik: DashboardPoint[] = titikSampah.map((point) => ({
  id: point.id,
  name: point.name,
  rt: point.rt,
  latitude: point.latitude,
  longitude: point.longitude,
  condition: point.condition,
  activeReports: activeReportsByPoint[point.id] ?? 0,
}));

export type RiwayatLaporanItem = {
  label: string;
  value: string;
};

/** Angka sudah berbentuk teks agar titik ribuan konsisten saat render. */
export const riwayatLaporan: RiwayatLaporanItem[] = [
  { label: "Harian", value: "8" },
  { label: "Mingguan", value: "32" },
  { label: "Bulanan", value: "124" },
  { label: "Tahunan", value: "1.240" },
];

export type DashboardNotification = {
  id: string;
  tone: "danger" | "warning";
  title: string;
  detail: string;
  time: string;
};

export const notifikasiTerbaru: DashboardNotification[] = [
  {
    id: "notif-1",
    tone: "danger",
    title: "Laporan baru masuk",
    detail: "LAP-2026-0022-01 · Titik 1 - Pos RT 01",
    time: "10.20",
  },
  {
    id: "notif-2",
    tone: "warning",
    title: "Status laporan berubah",
    detail: "LAP-2026-0021-02 · Dalam Antrean → Proses",
    time: "09.35",
  },
];

/** Jumlah notifikasi belum dibaca pada pill header. */
export const notifikasiCount = 2;
