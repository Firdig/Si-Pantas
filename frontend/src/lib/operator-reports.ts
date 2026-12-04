import type { CollectionTaskStatus, ReportStatus } from "@/types/api";

/**
 * Status laporan yang dikenal area operator.
 *
 * Enum `ReportStatus` di Prisma belum punya `REJECTED`, jadi tipe ini
 * mengikuti nilai yang benar-benar dikirim backend.
 */
export type OperatorReportStatus = Exclude<ReportStatus, "REJECTED">;

/** Satu laporan pada daftar laporan operator. */
export type OperatorReportSummary = {
  id: string;
  reportCode: string;
  groupId: string | null;
  groupCode: string | null;
  /** Label pendek grup, mis. "A-001". */
  groupLabel: string | null;
  status: OperatorReportStatus;
  category: string | null;
  description: string | null;
  /** ISO 8601. */
  createdAt: string;
  wastePoint: {
    id: string;
    name: string;
    address: string;
  } | null;
};

/** Satu baris "Riwayat Perkembangan" pada detail laporan. */
export type OperatorReportActivity = {
  id: string;
  /** ISO 8601. */
  at: string;
  title: string;
  detail: string;
};

/** Detail satu laporan, termasuk progres grup dan riwayat status. */
export type OperatorReportDetail = OperatorReportSummary & {
  /** ISO 8601. */
  updatedAt: string;
  wastePoint: {
    id: string;
    name: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    photoUrl: string | null;
  } | null;
  photos: Array<{
    id: string;
    /** URL absolut (seed) atau path `/uploads/...` (unggahan). */
    url: string;
    /** ISO 8601. */
    createdAt: string;
  }>;
  activities: OperatorReportActivity[];
  groupProgress: {
    completed: number;
    total: number;
  };
  group: {
    id: string;
    groupCode: string;
    groupLabel: string | null;
    /** ISO 8601. */
    createdAt: string;
    createdBy: {
      id: string;
      name: string;
      role: "KADER" | "OPERATOR";
    } | null;
    tpsName: string | null;
    collectionTaskStatus: CollectionTaskStatus | null;
  } | null;
};

/** Hasil `POST /api/operator/reports` (pembuatan satu grup pengangkutan). */
export type CreateReportGroupResult = {
  groupId: string;
  groupCode: string;
  /** ISO 8601. */
  createdAt: string;
  reportCount: number;
  whatsapp: {
    status: string;
    sentAt: string | null;
    errorMessage: string | null;
  } | null;
};

