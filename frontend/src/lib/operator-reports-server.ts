import { revalidatePath, revalidateTag } from "next/cache";
import {
  BERANDA_WARGA_CACHE_TAG,
  PETA_TITIK_CACHE_TAG,
  STATUS_LAPORAN_CACHE_TAG,
} from "@/lib/cache-tags";
import type {
  CreateReportGroupResult,
  OperatorReportActivity,
  OperatorReportDetail,
  OperatorReportStatus,
  OperatorReportSummary,
} from "@/lib/operator-reports";
import type { ReportActor } from "@/types/api";

/** Bentuk record laporan pada `GET /api/v1/operator/reports`. */
export type BackendReportRecord = {
  id: string;
  reportCode: string;
  groupId: string;
  wastePointId: string;
  category: string | null;
  description: string | null;
  status: OperatorReportStatus;
  statusLabel?: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  wastePoint?: {
    id: string;
    name: string;
    address: string;
    latitude?: number | null;
    longitude?: number | null;
    photoUrl?: string | null;
  };
  group?: {
    id: string;
    groupCode: string;
    createdAt: string | Date;
    createdBy?: {
      id: string;
      name: string;
      role: string;
    } | null;
  };
};

/** Bentuk record detail laporan pada `GET /api/v1/operator/reports/:id`. */
export type BackendReportDetailRecord = BackendReportRecord & {
  group?: BackendReportRecord["group"] & {
    collectionTask?: {
      id: string;
      status: string;
      openedAt: string | Date | null;
      expiresAt: string | Date;
      completedAt: string | Date | null;
      revokedAt: string | Date | null;
      tpsContact?: {
        id: string;
        name: string;
      } | null;
      whatsappLogs?: Array<{
        id: string;
        status: string;
        sentAt: string | Date | null;
        createdAt: string | Date;
      }>;
    } | null;
  };
  groupProgress?: {
    completed: number;
    total: number;
  };
  histories?: Array<{
    id: string;
    actorType: ReportActor;
    oldStatus: OperatorReportStatus | null;
    newStatus: OperatorReportStatus;
    note: string | null;
    createdAt: string | Date;
    changedBy?: {
      id: string;
      name: string;
      role: string;
    } | null;
  }>;
};

/** Bentuk response `POST /api/v1/operator/report-groups`. */
export type BackendCreateReportGroupRecord = {
  id: string;
  groupCode: string;
  createdAt: string | Date;
  reports: Array<{ id: string }>;
  collectionTask?: {
    tpsContact?: {
      id: string;
      name: string;
    } | null;
  } | null;
  whatsappNotification?: {
    status: string;
    errorMessage?: string | null;
  } | null;
};

function toIso(value: string | Date): string {
  return new Date(value).toISOString();
}

export function formatOperatorPointLabel(
  wastePoint?: { name: string; address: string } | null,
): string {
  if (!wastePoint) return "Titik sampah tidak diketahui";
  const name = wastePoint.name.trim();
  const address = wastePoint.address.trim();
  if (!address || address.toLowerCase() === name.toLowerCase()) return name;
  return `${name} - ${address}`;
}

export function toOperatorReportSummary(
  record: BackendReportRecord,
): OperatorReportSummary {
  const groupCode = record.group?.groupCode ?? "-";
  const wastePoint = record.wastePoint;

  return {
    id: record.id,
    reportCode: record.reportCode,
    groupId: record.group?.id ?? record.groupId,
    groupCode,
    groupLabel: groupCode,
    wastePoint: {
      id: wastePoint?.id ?? record.wastePointId,
      name: wastePoint?.name ?? "Titik sampah",
      address: wastePoint?.address ?? "",
      label: formatOperatorPointLabel(wastePoint),
    },
    category: record.category ?? null,
    description: record.description ?? null,
    status: record.status,
    statusLabel: record.statusLabel ?? record.status,
    createdByName: record.group?.createdBy?.name ?? null,
    createdAt: toIso(record.createdAt),
    updatedAt: toIso(record.updatedAt),
  };
}

function buildReportActivities(
  record: BackendReportDetailRecord,
  summary: OperatorReportSummary,
): OperatorReportActivity[] {
  const activities: OperatorReportActivity[] = [];
  const tpsName = record.group?.collectionTask?.tpsContact?.name ?? "TPS";
  const histories = record.histories ?? [];

  for (const history of histories) {
    const actorName = history.changedBy?.name;
    let title: string;
    let detail: string;

    if (history.newStatus === "PENDING" && history.oldStatus === null) {
      title = "Laporan dibuat";
      detail =
        history.note && history.note !== "Laporan dibuat"
          ? history.note
          : `${summary.reportCode} dibuat untuk ${summary.wastePoint.name}${actorName ? ` oleh ${actorName}` : ""}.`;
    } else if (history.newStatus === "IN_PROGRESS") {
      title =
        history.actorType === "TPS"
          ? "TPS membuka tautan"
          : "Proses tindak lanjut";
      detail =
        history.note ??
        `${tpsName} mulai menindaklanjuti pengangkutan ${summary.groupLabel}.`;
    } else if (history.newStatus === "COMPLETED") {
      title = `${summary.wastePoint.name} selesai`;
      detail =
        history.note ??
        `Sampah di ${summary.wastePoint.label} sudah diangkut ke TPS.`;
    } else {
      title = "Pembaruan status";
      detail = history.note ?? `Status berubah menjadi ${history.newStatus}.`;
    }

    activities.push({
      id: history.id,
      at: toIso(history.createdAt),
      title,
      detail,
      actorType: history.actorType,
    });
  }

  const latestWa = record.group?.collectionTask?.whatsappLogs?.[0];
  if (latestWa) {
    const at = toIso(latestWa.sentAt ?? latestWa.createdAt);
    if (latestWa.status === "SENT" || latestWa.status === "DELIVERED") {
      activities.push({
        id: `wa-${latestWa.id}`,
        at,
        title: "WhatsApp terkirim",
        detail: `Pengangkutan ${summary.groupLabel} dikirim sekali ke ${tpsName}.`,
        actorType: "SYSTEM",
      });
    } else if (latestWa.status === "FAILED") {
      activities.push({
        id: `wa-${latestWa.id}`,
        at,
        title: "Notifikasi WhatsApp gagal",
        detail: `Pengiriman pengangkutan ${summary.groupLabel} ke ${tpsName} belum berhasil.`,
        actorType: "SYSTEM",
      });
    } else {
      activities.push({
        id: `wa-${latestWa.id}`,
        at,
        title: "WhatsApp dalam antrean",
        detail: `Notifikasi pengangkutan ${summary.groupLabel} menunggu dikirim ke ${tpsName}.`,
        actorType: "SYSTEM",
      });
    }
  }

  const openedAt = record.group?.collectionTask?.openedAt;
  const hasInProgressHistory = histories.some(
    (entry) => entry.newStatus === "IN_PROGRESS",
  );
  if (openedAt && !hasInProgressHistory) {
    activities.push({
      id: `task-opened-${record.group?.collectionTask?.id ?? record.id}`,
      at: toIso(openedAt),
      title: "TPS membuka tautan",
      detail: `${tpsName} membuka pengangkutan ${summary.groupLabel}.`,
      actorType: "TPS",
    });
  }

  activities.sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );

  return activities;
}

export function toOperatorReportDetail(
  record: BackendReportDetailRecord,
): OperatorReportDetail {
  const summary = toOperatorReportSummary(record);
  const task = record.group?.collectionTask;

  return {
    ...summary,
    collectionTask: task
      ? {
          id: task.id,
          status: task.status,
          openedAt: task.openedAt ? toIso(task.openedAt) : null,
          expiresAt: toIso(task.expiresAt),
          completedAt: task.completedAt ? toIso(task.completedAt) : null,
          tpsContactName: task.tpsContact?.name ?? null,
        }
      : null,
    groupProgress: record.groupProgress ?? {
      completed: summary.status === "COMPLETED" ? 1 : 0,
      total: 1,
    },
    activities: buildReportActivities(record, summary),
  };
}

export function toCreateReportGroupResult(
  record: BackendCreateReportGroupRecord,
): CreateReportGroupResult {
  return {
    id: record.id,
    groupCode: record.groupCode,
    createdAt: toIso(record.createdAt),
    reportCount: record.reports?.length ?? 0,
    tpsContactName: record.collectionTask?.tpsContact?.name ?? null,
    whatsappNotification: {
      status: record.whatsappNotification?.status ?? "QUEUED",
      errorMessage: record.whatsappNotification?.errorMessage ?? null,
    },
  };
}

/**
 * Segarkan tampilan publik warga yang terdampak setelah laporan baru dibuat:
 * status kondisi titik di peta, ringkasan beranda, dan daftar cek status.
 */
export function revalidateReportViews() {
  for (const tag of [
    PETA_TITIK_CACHE_TAG,
    BERANDA_WARGA_CACHE_TAG,
    STATUS_LAPORAN_CACHE_TAG,
  ]) {
    revalidateTag(tag, { expire: 0 });
  }

  revalidatePath("/peta");
  revalidatePath("/");
  revalidatePath("/status");
}
