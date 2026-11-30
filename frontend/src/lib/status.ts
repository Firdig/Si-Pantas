import type { PointCondition, ReportStatus } from "@/types/api";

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

type ReportTitleSource = {
  category: string | null;
  description: string | null;
  wastePoint: { name: string } | null;
};

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function firstSentence(text: string | null): string | null {
  const value = text?.trim();

  if (!value) return null;

  const [sentence] = value.split(/(?<=[.!?])\s+/);
  const trimmed = sentence?.trim() || value;

  return trimmed.length > 90 ? `${trimmed.slice(0, 87).trimEnd()}…` : trimmed;
}

/**
 * Backend belum punya kolom `title`. Judul kartu disusun dari kategori,
 * lalu kalimat pertama deskripsi, lalu nama titik sampah.
 */
export function reportTitle(report: ReportTitleSource): string {
  const category = report.category?.trim();

  if (category) return capitalize(category);

  const summary = firstSentence(report.description);

  if (summary) return capitalize(summary);

  if (report.wastePoint?.name) {
    return `Laporan sampah di ${report.wastePoint.name}`;
  }

  return "Laporan sampah";
}

const RT_PATTERN = /\bRT\s*\.?\s*0?(\d{1,2})\b/i;

/**
 * Backend belum punya kolom `rt`. Bila alamat memuat "RT 01", bagian itu
 * dipakai sebagai label wilayah; jika tidak, `null` dikembalikan agar
 * pemanggil bisa memilih tampilan lain.
 */
export function wastePointRt(address: string): string | null {
  const match = address.match(RT_PATTERN);

  return match ? `RT ${match[1].padStart(2, "0")}` : null;
}

/**
 * Bila alamat memuat "RT 01", bagian itu dipakai agar label tetap mengikuti
 * desain; jika tidak, alamat lengkap ditampilkan sebagai pengganti.
 */
export function wastePointLabel(
  point: { name: string; address: string } | null,
): string {
  if (!point) return "Titik sampah tidak diketahui";

  const rt = wastePointRt(point.address);

  if (rt) return `${point.name} · ${rt}`;

  return `${point.name} · ${point.address}`;
}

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

/**
 * Status laporan di halaman TPS. Istilahnya lebih pendek daripada area
 * operator ("Proses", bukan "Proses Tindak Lanjut") mengikuti desain TPS.
 */
export const tpsReportStatusDisplay: Record<
  "PENDING" | "IN_PROGRESS" | "COMPLETED",
  { label: string; tone: StatusTone }
> = {
  PENDING: { label: "Dalam Antrean", tone: "danger" },
  IN_PROGRESS: { label: "Proses", tone: "warning" },
  COMPLETED: { label: "Selesai", tone: "success" },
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
