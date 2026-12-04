import type {
  CollectionTaskStatus,
  ReportActor,
  ReportStatus,
} from "@/types/api";
import type {
  OperatorReportActivity,
  OperatorReportDetail,
  OperatorReportStatus,
  OperatorReportSummary,
} from "@/lib/operator-reports";

/**
 * Bentuk record laporan dari backend dan pemetaannya ke tipe frontend.
 *
 * Backend mengirim `createdAt`/`updatedAt` sebagai Date (JSON string setelah
 * serialisasi), sedangkan komponen mengharapkan ISO string. Grup hanya
 * dikirim pada list/detail; response create berisi `reports` tanpa `group`.
 */

type BackendUserRef = {
  id: string;
  name: string;
  role: "KADER" | "OPERATOR";
};

export type BackendReportWastePoint = {
  id: string;
  name: string;
  address: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  photoUrl?: string | null;
};

export type BackendReportHistory = {
  id: string;
  actorType: ReportActor;
  oldStatus: ReportStatus | null;
  newStatus: ReportStatus;
  note: string | null;
  createdAt: string | Date;
  changedBy?: BackendUserRef | null;
};

export type BackendReportRecord = {
  id: string;
  reportCode: string;
  groupId?: string;
  wastePointId?: string;
  category: string | null;
  description: string | null;
  status: OperatorReportStatus;
  statusLabel?: string;
  createdAt: string | Date;
  updatedAt?: string | Date;
  wastePoint?: BackendReportWastePoint | null;
  group?: {
    id: string;
    groupCode: string;
    createdAt: string | Date;
    createdBy?: BackendUserRef | null;
    collectionTask?: {
      id: string;
      status: CollectionTaskStatus;
      openedAt: string | Date | null;
      expiresAt: string | Date;
      completedAt: string | Date | null;
      revokedAt: string | Date | null;
      tpsContact?: { id: string; name: string } | null;
      whatsappLogs?: Array<{
        id: string;
        status: string;
        sentAt: string | Date | null;
        createdAt: string | Date;
        errorMessage: string | null;
      }>;
    } | null;
  } | null;
  photos?: Array<{
    id: string;
    storageKey: string;
    createdAt: string | Date;
  }>;
  histories?: BackendReportHistory[];
};

export type BackendReportGroupCreateResult = {
  id: string;
  groupCode: string;
  createdAt: string | Date;
  reports: BackendReportRecord[];
  collectionTask: {
    id: string;
    status: CollectionTaskStatus;
    expiresAt: string | Date;
  };
  whatsappNotification: {
    id: string;
    status: string;
    provider: string;
    sentAt: string | Date | null;
    errorMessage: string | null;
  } | null;
};

export function toIsoString(value: string | Date): string {
  return new Date(value).toISOString();
}

/** "GRP-2026-001" / "GRP-SEED-001" → "A-001". */
export function reportGroupLabel(
  groupCode: string | null | undefined,
): string | null {
  if (!groupCode) return null;

  const suffix = groupCode.split("-").at(-1);
  const digits = suffix?.replace(/\D/g, "");

  if (!digits) return null;

  return `A-${digits.slice(-3).padStart(3, "0")}`;
}

function toNullableNumber(
  value: number | string | null | undefined,
): number | null {
  if (value === null || value === undefined) return null;

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

export function toOperatorReportSummary(
  record: BackendReportRecord,
): OperatorReportSummary {
  const groupCode = record.group?.groupCode ?? null;

  return {
    id: record.id,
    reportCode: record.reportCode,
    groupId: record.group?.id ?? null,
    groupCode,
    groupLabel: reportGroupLabel(groupCode),
    status: record.status,
    category: record.category,
    description: record.description,
    createdAt: toIsoString(record.createdAt),
    wastePoint: record.wastePoint
      ? {
          id: record.wastePoint.id,
          name: record.wastePoint.name,
          address: record.wastePoint.address,
        }
      : null,
  };
}

/** Judul + detail ramah dibaca untuk satu baris riwayat status. */
function toActivity(
  record: BackendReportRecord,
  history: BackendReportHistory,
): OperatorReportActivity {
  const pointName = record.wastePoint?.name ?? "titik sampah";
  const at = toIsoString(history.createdAt);

  if (history.newStatus === "PENDING" && history.oldStatus === null) {
    return {
      id: history.id,
      at,
      title: "Laporan dibuat",
      detail: `${record.reportCode} dibuat untuk ${pointName}.`,
    };
  }

  if (history.newStatus === "IN_PROGRESS") {
    return {
      id: history.id,
      at,
      title: "TPS membuka tautan",
      detail: history.note ?? `${pointName} mulai ditangani TPS.`,
    };
  }

  if (history.newStatus === "COMPLETED") {
    return {
      id: history.id,
      at,
      title: `${pointName} selesai`,
      detail: history.note ?? `Sampah di ${pointName} sudah diangkut ke TPS.`,
    };
  }

  return {
    id: history.id,
    at,
    title: "Pembaruan status",
    detail: history.note ?? `Status laporan menjadi ${history.newStatus}.`,
  };
}

export function toOperatorReportDetail(
  record: BackendReportRecord,
  groupProgress: { completed: number; total: number },
): OperatorReportDetail {
  const summary = toOperatorReportSummary(record);
  const point = record.wastePoint;
  const task = record.group?.collectionTask ?? null;
  const activities = (record.histories ?? []).map((history) =>
    toActivity(record, history),
  );

  // Riwayat laporan hanya mencatat perubahan status. Kejadian pengiriman
  // WhatsApp ada di log tugas pengangkutan, jadi digabung di sini agar
  // "Riwayat Perkembangan" menampilkan alur lengkap seperti desain.
  const whatsappLog = task?.whatsappLogs?.[0];
  if (whatsappLog) {
    const tpsName = task?.tpsContact?.name ?? "TPS";
    const groupLabel = summary.groupLabel ?? "pengangkutan";

    activities.push({
      id: whatsappLog.id,
      at: toIsoString(whatsappLog.sentAt ?? whatsappLog.createdAt),
      title:
        whatsappLog.status === "FAILED"
          ? "WhatsApp gagal dikirim"
          : whatsappLog.status === "SENT" || whatsappLog.status === "DELIVERED"
            ? "WhatsApp terkirim"
            : "WhatsApp sedang dikirim",
      detail:
        whatsappLog.status === "FAILED"
          ? (whatsappLog.errorMessage ??
            `Notifikasi pengangkutan ${groupLabel} gagal dikirim ke ${tpsName}.`)
          : whatsappLog.status === "SENT" || whatsappLog.status === "DELIVERED"
            ? `Pengangkutan ${groupLabel} dikirim sekali ke ${tpsName}.`
            : `Notifikasi pengangkutan ${groupLabel} sedang dikirim ke ${tpsName}.`,
    });
  }

  activities.sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );

  return {
    ...summary,
    updatedAt: toIsoString(record.updatedAt ?? record.createdAt),
    wastePoint: point
      ? {
          id: point.id,
          name: point.name,
          address: point.address,
          latitude: toNullableNumber(point.latitude),
          longitude: toNullableNumber(point.longitude),
          photoUrl: point.photoUrl ?? null,
        }
      : null,
    photos: (record.photos ?? []).map((photo) => ({
      id: photo.id,
      url: photo.storageKey,
      createdAt: toIsoString(photo.createdAt),
    })),
    activities,
    groupProgress,
    group: record.group
      ? {
          id: record.group.id,
          groupCode: record.group.groupCode,
          groupLabel: reportGroupLabel(record.group.groupCode),
          createdAt: toIsoString(record.group.createdAt),
          createdBy: record.group.createdBy
            ? {
                id: record.group.createdBy.id,
                name: record.group.createdBy.name,
                role: record.group.createdBy.role,
              }
            : null,
          tpsName: record.group.collectionTask?.tpsContact?.name ?? null,
          collectionTaskStatus:
            record.group.collectionTask?.status ?? null,
        }
      : null,
  };
}
