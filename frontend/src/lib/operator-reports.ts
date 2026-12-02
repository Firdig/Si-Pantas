import type { ReportActor, ReportStatus } from "@/types/api";

/** Status laporan yang didukung backend untuk area operator. */
export type OperatorReportStatus = Exclude<ReportStatus, "REJECTED">;

/** Nilai query `period` untuk filter periode di API backend. */
export type OperatorReportPeriodParam =
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly";

/** Ringkasan satu laporan pada daftar `/operator/laporan`. */
export type OperatorReportSummary = {
  id: string;
  reportCode: string;
  groupId: string;
  groupCode: string;
  groupLabel: string;
  wastePoint: {
    id: string;
    name: string;
    address: string;
    label: string;
  };
  category: string | null;
  description: string | null;
  status: OperatorReportStatus;
  statusLabel: string;
  createdByName: string | null;
  /** ISO 8601 — label relatif dibentuk saat render di browser. */
  createdAt: string;
  updatedAt: string;
};

/** Satu baris "Riwayat Perkembangan" pada detail laporan operator. */
export type OperatorReportActivity = {
  id: string;
  /** ISO 8601 — jam WIB dibentuk saat render. */
  at: string;
  title: string;
  detail: string;
  actorType?: ReportActor;
};

/** Detail lengkap satu laporan pada `/operator/laporan/[id]`. */
export type OperatorReportDetail = OperatorReportSummary & {
  collectionTask: {
    id: string;
    status: string;
    openedAt: string | null;
    expiresAt: string;
    completedAt: string | null;
    tpsContactName: string | null;
  } | null;
  groupProgress: {
    completed: number;
    total: number;
  };
  activities: OperatorReportActivity[];
};

/** Ringkasan hasil pembuatan grup laporan (`POST /api/operator/report-groups`). */
export type CreateReportGroupResult = {
  id: string;
  groupCode: string;
  createdAt: string;
  reportCount: number;
  tpsContactName: string | null;
  whatsappNotification: {
    status: string;
    errorMessage: string | null;
  };
};
