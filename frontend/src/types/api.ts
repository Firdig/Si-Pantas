/**
 * Draf kontrak API antara frontend (Next.js) dan backend (Express).
 * File ini sengaja berdiri sendiri supaya bisa dikirim ke bagian backend
 * sebagai acuan bentuk response. Sesuaikan dengan hasil kesepakatan.
 */

/**
 * Kondisi titik sampah.
 *
 * Catatan: model `WastePoint` di Prisma belum punya field kondisi, jadi nilai
 * ini sebaiknya **dihitung oleh backend** dari laporan terakhir titik tersebut:
 * - tidak ada laporan aktif  -> NORMAL
 * - ada laporan PENDING      -> ATTENTION
 * - ada laporan IN_PROGRESS  -> ATTENTION (label bisa dipisah nanti)
 */
export type PointCondition = "NORMAL" | "ATTENTION";

export type WastePoint = {
  id: string;
  /** Nama titik, mis. "Titik 1". */
  name: string;
  /** Wilayah RT, mis. "RT 01". */
  rt: string;
  address: string;
  latitude: number;
  longitude: number;
  photoUrl?: string | null;
  condition: PointCondition;
  /** ISO 8601, dipakai untuk teks "Terakhir diperbarui …". */
  lastUpdatedAt: string;
};

/**
 * Enum `ReportStatus` di Prisma **belum punya `REJECTED`**.
 * Desain menampilkan empat status (Menunggu, Diproses, Selesai, Ditolak),
 * jadi `REJECTED` perlu ditambahkan di backend.
 */
export type ReportStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED";

/** Enum `ActorType` di Prisma. */
export type ReportActor = "KADER" | "OPERATOR" | "TPS" | "SYSTEM";

/** Enum `CollectionTaskStatus` di Prisma. */
export type CollectionTaskStatus =
  | "ACTIVE"
  | "COMPLETED"
  | "EXPIRED"
  | "REVOKED";

/** Satu baris `ReportStatusHistory` — bahan timeline detail laporan. */
export type ReportStatusHistoryEntry = {
  id: string;
  newStatus: ReportStatus;
  actorType: ReportActor;
  note: string | null;
  createdAt: string;
};

export type Report = {
  id: string;
  /** Format desain: SPT-2026-00021 */
  reportCode: string;
  /**
   * Judul singkat yang tampil di daftar ("Sampah menumpuk").
   * `Report` di Prisma belum punya field ini — usulan: tambahkan `title`,
   * atau backend mengirim ringkasan dari `category`/`description`.
   */
  title: string;
  wastePoint: Pick<WastePoint, "id" | "name" | "rt">;
  /** `Report.category` masih String? di Prisma — perlu daftar nilai resmi. */
  category: string | null;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  /** Hanya diisi pada endpoint detail laporan. */
  histories?: ReportStatusHistoryEntry[];
};

/**
 * Status laporan yang saat ini benar-benar dikirim endpoint publik.
 * `REJECTED` sudah ada di UI, tetapi belum ada di enum Prisma backend.
 */
export type PublicReportStatus = Extract<
  ReportStatus,
  "PENDING" | "IN_PROGRESS" | "COMPLETED"
>;

/**
 * Satu item dari `GET /api/v1/public/waste-points` dan
 * `GET /api/v1/public/waste-points/:id` (`toPublicWastePointDto`).
 *
 * `condition` dan `lastUpdatedAt` dihitung backend dari laporan pada titik
 * tersebut (`PENDING`/`IN_PROGRESS` → `ATTENTION`), jadi frontend tidak perlu
 * menggabungkan data laporan sendiri.
 *
 * Catatan: backend belum menyimpan kolom `rt`, jadi label wilayah harus
 * diturunkan dari `address` (lihat `wastePointRt` di `src/lib/status.ts`).
 */
export type PublicWastePoint = {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
  condition: PointCondition;
  /** ISO 8601 — pembaruan titik atau laporan terbaru di titik tersebut. */
  lastUpdatedAt: string;
};

/**
 * Satu item dari `GET /api/v1/public/reports`
 * (`toPublicReportSummaryDto`).
 */
export type PublicReportSummary = {
  reportCode: string;
  category: string | null;
  description: string | null;
  status: PublicReportStatus;
  statusLabel: string;
  wastePoint: Pick<PublicWastePoint, "id" | "name" | "address"> | null;
  createdAt: string;
  updatedAt: string;
};

/** Satu baris `statusHistories` pada detail laporan publik. */
export type PublicReportStatusHistory = {
  oldStatus: PublicReportStatus | null;
  newStatus: PublicReportStatus;
  newStatusLabel: string;
  note: string | null;
  createdAt: string;
};

/**
 * Response `GET /api/v1/public/reports/:code`
 * (`toPublicReportDetailDto`).
 */
export type PublicReportDetail = {
  reportCode: string;
  category: string | null;
  description: string | null;
  status: PublicReportStatus;
  statusLabel: string;
  wastePoint: PublicWastePoint | null;
  photos: Array<{
    id: string;
    storageKey: string;
    createdAt: string;
  }>;
  statusHistories: PublicReportStatusHistory[];
  createdAt: string;
  updatedAt: string;
};

/** Metadata paginasi dari `buildPaginationMeta` di backend. */
export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

/** Bentuk response seragam dari `sendSuccess` di backend. */
export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  meta?: PaginationMeta;
  error?: {
    code: string;
    details?: unknown;
  };
};

/** Enum `EducationStatus` di Prisma. */
export type EducationStatus = "DRAFT" | "PUBLISHED";

/**
 * `EducationContent` di Prisma: title, slug, content, category, imageUrl,
 * status, createdBy. Frontend hanya menampilkan yang berstatus PUBLISHED.
 *
 * `content` masih String bebas — disepakati dulu sebagai **teks biasa**
 * dengan paragraf dipisah baris kosong.
 *
 * Catatan: tipe ini hanya dipakai oleh data mock. Data asli dari backend
 * memakai `EducationSummary` / `EducationDetail` di bawah.
 */
export type EducationContent = {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string | null;
  imageUrl: string | null;
  status: EducationStatus;
  /** Nama pembuat artikel (`createdBy.name`). */
  authorName: string;
  createdAt: string;
  updatedAt: string;
};

/**
 * Satu item dari `GET /api/v1/public/education`
 * (`toPublicEducationSummaryDto`). Hanya konten PUBLISHED yang dikirim.
 */
export type EducationSummary = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

/**
 * Satu item dari `GET /api/v1/public/education/:slug`
 * (`toPublicEducationDetailDto`).
 */
export type EducationDetail = EducationSummary & {
  /** Teks biasa; paragraf dipisah baris kosong. */
  content: string;
};
