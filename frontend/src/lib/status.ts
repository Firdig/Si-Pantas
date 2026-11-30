import type {
  CollectionTaskStatus,
  PointCondition,
  ReportStatus,
} from "@/types/api";

/**
 * Warna status mengikuti halaman Foundations:
 * hijau = selesai/normal · biru = informasi/baru ·
 * kuning = proses/perlu perhatian · merah = peringatan/penolakan.
 *
 * Label teks selalu ditampilkan, tidak pernah warna saja.
 */
export type StatusTone = "success" | "info" | "warning" | "danger";

export type StatusDisplay = {
  label: string;
  tone: StatusTone;
  /** Keterangan singkat, dipakai di panel legenda status. */
  description: string;
};

export const pointConditionDisplay: Record<PointCondition, StatusDisplay> = {
  NORMAL: {
    label: "Normal",
    tone: "success",
    description: "Tidak ada laporan aktif di titik ini.",
  },
  ATTENTION: {
    label: "Perlu perhatian",
    tone: "warning",
    description: "Ada laporan yang belum selesai ditangani.",
  },
};

export const reportStatusDisplay: Record<ReportStatus, StatusDisplay> = {
  PENDING: {
    label: "Menunggu",
    tone: "info",
    description: "Laporan diterima, belum ditangani petugas.",
  },
  IN_PROGRESS: {
    label: "Diproses",
    tone: "warning",
    description: "Sedang ditangani petugas.",
  },
  COMPLETED: {
    label: "Selesai",
    tone: "success",
    description: "Sudah dibersihkan dan ditindaklanjuti.",
  },
  REJECTED: {
    label: "Ditolak",
    tone: "danger",
    description: "Belum dapat ditindaklanjuti.",
  },
};

/** Judul langkah pada timeline detail laporan. */
export const reportTimelineLabel: Record<ReportStatus, string> = {
  PENDING: "Dilaporkan",
  IN_PROGRESS: "Diproses",
  COMPLETED: "Selesai",
  REJECTED: "Ditolak",
};

/** Teks bantuan pada panel "Informasi untuk Anda" di detail laporan. */
export const reportStatusAdvice: Record<ReportStatus, string> = {
  PENDING:
    "Laporan Anda sudah diterima dan menunggu ditangani petugas. Mohon cek kembali halaman ini beberapa hari ke depan.",
  IN_PROGRESS:
    "Laporan Anda sedang ditangani petugas. Pembaruan berikutnya akan muncul di halaman ini.",
  COMPLETED:
    "Laporan sudah selesai ditindaklanjuti. Terima kasih telah ikut menjaga kebersihan lingkungan RW XI.",
  REJECTED:
    "Laporan ini belum dapat ditindaklanjuti. Silakan hubungi pengurus RW XI bila membutuhkan penjelasan lebih lanjut.",
};

/**
 * Label status versi area operator — mengikuti istilah pada desain
 * ITERASI 2 dan `STATUS_LABELS` di backend. Halaman warga tetap memakai
 * `reportStatusDisplay` yang lebih sederhana.
 *
 * `REJECTED` tidak dipakai di area operator: enum `ReportStatus` di backend
 * belum punya nilai itu, jadi tombol Ditolak pada desain tidak ditampilkan.
 */
export const operatorReportStatusDisplay: Record<
  Exclude<ReportStatus, "REJECTED">,
  StatusDisplay
> = {
  PENDING: {
    label: "Dalam Antrean",
    tone: "danger",
    description: "Menunggu TPS memulai pengangkutan.",
  },
  IN_PROGRESS: {
    label: "Proses Tindak Lanjut",
    tone: "warning",
    description: "TPS sedang mengangkut sampah di titik ini.",
  },
  COMPLETED: {
    label: "Selesai",
    tone: "success",
    description: "Sampah di titik ini sudah diangkut ke TPS.",
  },
};

/** Status yang bisa dipilih pada filter daftar laporan operator. */
export const operatorReportStatusOrder = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
] as const;

/** Tiga langkah stepper "Perkembangan Laporan" pada detail laporan. */
export const operatorReportSteps = [
  { status: "PENDING", label: "Dalam Antrean" },
  { status: "IN_PROGRESS", label: "Proses" },
  { status: "COMPLETED", label: "Selesai" },
] as const;

/** Status tugas pengangkutan yang dikirim ke TPS. */
export const collectionTaskStatusDisplay: Record<
  CollectionTaskStatus,
  StatusDisplay
> = {
  ACTIVE: {
    label: "Aktif",
    tone: "info",
    description: "Tugas masih berjalan dan menunggu diselesaikan TPS.",
  },
  COMPLETED: {
    label: "Selesai",
    tone: "success",
    description: "TPS sudah menyelesaikan pengangkutan.",
  },
  EXPIRED: {
    label: "Kedaluwarsa",
    tone: "warning",
    description: "Batas waktu tugas sudah lewat.",
  },
  REVOKED: {
    label: "Dicabut",
    tone: "danger",
    description: "Tugas dibatalkan oleh operator.",
  },
};

/**
 * Status materi edukasi di area operator. `INACTIVE` belum ada di enum
 * `EducationStatus` backend, jadi perlu ditambahkan agar tombol
 * "Nonaktifkan" bisa tersimpan.
 */
export const operatorEducationStatusDisplay: Record<
  "DRAFT" | "PUBLISHED" | "INACTIVE",
  StatusDisplay
> = {
  PUBLISHED: {
    label: "Dipublikasikan",
    tone: "success",
    description: "Dapat dibaca warga di halaman edukasi.",
  },
  DRAFT: {
    label: "Draft",
    tone: "warning",
    description: "Belum terlihat oleh warga.",
  },
  INACTIVE: {
    label: "Nonaktif",
    tone: "danger",
    description: "Tidak lagi ditampilkan di area publik.",
  },
};
