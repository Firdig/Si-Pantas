const STATUS_LABELS = {
  PENDING: "Dalam Antrean",
  IN_PROGRESS: "Proses Tindak Lanjut",
  COMPLETED: "Selesai",
};

/**
 * Laporan dengan status ini membuat titik sampah berstatus "perlu perhatian".
 * Dipakai juga oleh `public.service.js` saat menghitung `_count`.
 */
export const ACTIVE_REPORT_STATUSES = ["PENDING", "IN_PROGRESS"];

function latestDate(...dates) {
  return dates.reduce((latest, current) => {
    if (!current) return latest;
    if (!latest) return current;

    return new Date(current) > new Date(latest) ? current : latest;
  }, null);
}

export function toPublicWastePointDto(point) {
  // `reports` hanya berisi laporan terbaru (take: 1) dan `_count.reports`
  // menghitung laporan aktif. Keduanya disiapkan oleh `public.service.js`.
  const latestReportAt = point.reports?.[0]?.updatedAt ?? null;
  const hasActiveReport = (point._count?.reports ?? 0) > 0;

  return {
    id: point.id,
    name: point.name,
    address: point.address,
    latitude: point.latitude !== null ? Number(point.latitude) : null,
    longitude: point.longitude !== null ? Number(point.longitude) : null,
    photoUrl: point.photoUrl,
    // Kondisi tidak disimpan di tabel `waste_points`; nilainya diturunkan
    // dari laporan yang masih PENDING/IN_PROGRESS agar warga melihat kondisi
    // terkini tanpa harus menggabungkan data di sisi frontend.
    condition: hasActiveReport ? "ATTENTION" : "NORMAL",
    lastUpdatedAt: latestDate(point.updatedAt, latestReportAt),
  };
}

export function toPublicReportSummaryDto(report) {
  return {
    reportCode: report.reportCode,
    category: report.category,
    description: report.description,
    status: report.status,
    statusLabel: STATUS_LABELS[report.status] || report.status,
    wastePoint: report.wastePoint
      ? {
          id: report.wastePoint.id,
          name: report.wastePoint.name,
          address: report.wastePoint.address,
        }
      : null,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
  };
}

export function toPublicReportDetailDto(report) {
  return {
    reportCode: report.reportCode,
    category: report.category,
    description: report.description,
    status: report.status,
    statusLabel: STATUS_LABELS[report.status] || report.status,
    wastePoint: report.wastePoint ? toPublicWastePointDto(report.wastePoint) : null,
    photos: (report.photos || []).map((photo) => ({
      id: photo.id,
      storageKey: photo.storageKey,
      createdAt: photo.createdAt,
    })),
    statusHistories: (report.histories || []).map((history) => ({
      oldStatus: history.oldStatus,
      newStatus: history.newStatus,
      newStatusLabel: STATUS_LABELS[history.newStatus] || history.newStatus,
      note: history.note,
      createdAt: history.createdAt,
    })),
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
  };
}

export function toPublicEducationSummaryDto(item) {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    category: item.category,
    imageUrl: item.imageUrl,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export function toPublicEducationDetailDto(item) {
  return {
    ...toPublicEducationSummaryDto(item),
    content: item.content,
  };
}
