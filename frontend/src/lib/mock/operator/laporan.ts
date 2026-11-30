import type { ReportStatus } from "@/types/api";
import { MOCK_NOW, titikSampah } from "@/lib/mock/warga/titik";

/** Area operator belum punya status "Ditolak" (enum backend juga belum). */
export type OperatorReportStatus = Exclude<ReportStatus, "REJECTED">;

/**
 * Satu baris "Riwayat Perkembangan" pada detail laporan. Aktivitas ini milik
 * grup pengangkutan, jadi satu laporan bisa menampilkan riwayat yang sama
 * dengan laporan lain di grupnya.
 */
export type ReportActivity = {
  id: string;
  /** ISO 8601. Label jam dibentuk saat render. */
  at: string;
  title: string;
  detail: string;
};

export type OperatorReport = {
  id: string;
  reportCode: string;
  /** GRP-2026-0021 */
  groupCode: string;
  /** A-021 — label grup yang tampil di pill kartu laporan. */
  groupLabel: string;
  wastePoint: {
    id: string;
    name: string;
    /** "Titik 2 - Lapangan RT 02", sesuai desain. */
    label: string;
  };
  status: OperatorReportStatus;
  createdAt: string;
  activities: ReportActivity[];
};

/**
 * Nama lokasi tiap titik, dipakai pada label "Titik 2 - Lapangan RT 02".
 * Sementara ditulis di sini; nanti bisa diambil dari `wastePoint.address`
 * atau field khusus di backend.
 */
const pointLandmark: Record<string, string> = {
  "titik-1": "Pos",
  "titik-2": "Lapangan",
  "titik-3": "Gang IV",
};

function pointRef(index: 0 | 1 | 2) {
  const point = titikSampah[index]!;
  const landmark = pointLandmark[point.id] ?? point.name;

  return {
    id: point.id,
    name: point.name,
    label: `${point.name} - ${landmark} ${point.rt}`,
  };
}

/**
 * Titik yang bisa dipilih pada form "Tambah Laporan". Labelnya sama dengan
 * yang tampil di daftar dan detail laporan.
 */
export const operatorPoints = titikSampah.map((point, index) =>
  pointRef(index as 0 | 1 | 2),
);

function atTime(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

/** "GRP-2026-0021" → "A-021" */
function groupLabelFrom(groupCode: string): string {
  return `A-${groupCode.slice(-3)}`;
}

type GroupInput = {
  /** Urutan grup, mis. 21 untuk GRP-2026-0021. */
  sequence: number;
  /** Waktu grup dibuat (laporan pertama). */
  createdAt: string;
  tpsName: string;
  items: {
    pointIndex: 0 | 1 | 2;
    status: OperatorReportStatus;
    reportedAt: string;
  }[];
};

/**
 * Menyusun satu grup pengangkutan: kode laporan berurutan (…-01, …-02, …-03)
 * dan riwayat perkembangan yang mengikuti status anggotanya.
 */
function buildGroup({ sequence, createdAt, tpsName, items }: GroupInput) {
  const groupCode = `GRP-2026-${String(sequence).padStart(4, "0")}`;
  const groupLabel = groupLabelFrom(groupCode);

  const reports: OperatorReport[] = items.map((item, index) => {
    const point = pointRef(item.pointIndex);
    const reportCode = `LAP-2026-${String(sequence).padStart(4, "0")}-${String(
      index + 1,
    ).padStart(2, "0")}`;

    return {
      id: `laporan-${String(sequence).padStart(4, "0")}-${String(
        index + 1,
      ).padStart(2, "0")}`,
      reportCode,
      groupCode,
      groupLabel,
      wastePoint: point,
      status: item.status,
      createdAt: item.reportedAt,
      activities: [],
    };
  });

  // Riwayat tingkat grup: satu WhatsApp untuk seluruh titik, lalu kejadian TPS.
  const groupActivities: ReportActivity[] = [
    {
      id: `${groupCode}-whatsapp`,
      at: atTime(createdAt, 1),
      title: "WhatsApp terkirim",
      detail: `Pengangkutan ${groupLabel} dikirim sekali ke ${tpsName}.`,
    },
  ];

  const hasProgress = reports.some((report) => report.status !== "PENDING");

  if (hasProgress) {
    groupActivities.push({
      id: `${groupCode}-dibuka`,
      at: atTime(createdAt, 12),
      title: "TPS membuka tautan",
      detail: `${tpsName} membuka pengangkutan ${groupLabel}.`,
    });
  }

  const completed = reports.filter((report) => report.status === "COMPLETED");

  for (const report of completed) {
    groupActivities.push({
      id: `${groupCode}-${report.wastePoint.id}-selesai`,
      at: atTime(report.createdAt, 95),
      title: `${report.wastePoint.name} selesai`,
      detail: `Sampah di ${report.wastePoint.label} sudah diangkut ke TPS.`,
    });
  }

  groupActivities.sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );

  // Detail laporan hanya menampilkan pembuatan laporan itu sendiri, lalu
  // kejadian tingkat grup — sama seperti riwayat pada desain.
  return reports.map((report) => ({
    ...report,
    activities: [
      {
        id: `${report.id}-dibuat`,
        at: report.createdAt,
        title: "Laporan dibuat",
        detail: `${report.reportCode} dibuat untuk ${report.wastePoint.name}.`,
      },
      ...groupActivities,
    ],
  }));
}

/**
 * Urutan grup pada daftar laporan, mengikuti desain: tiga grup dengan laporan
 * terbaru tampil lebih dulu, sisanya menyusul dari yang terbaru.
 */
const displayOrder = [21, 22, 23, 20, 19, 18, 17, 16, 15, 14, 13];

/**
 * 8 grup pengangkutan = 24 laporan. Angka dan waktu mengikuti layar
 * "Laporan Sampah" pada desain ITERASI 2.
 */
export const operatorReports: OperatorReport[] = [
  ...buildGroup({
    sequence: 21,
    createdAt: "2026-11-30T08:10:00+07:00",
    tpsName: "TPS Temas",
    items: [
      { pointIndex: 0, status: "COMPLETED", reportedAt: "2026-11-30T08:10:00+07:00" },
      { pointIndex: 1, status: "IN_PROGRESS", reportedAt: "2026-11-30T08:10:00+07:00" },
      { pointIndex: 2, status: "IN_PROGRESS", reportedAt: "2026-11-30T08:10:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 22,
    createdAt: "2026-11-30T10:20:00+07:00",
    tpsName: "TPS Temas",
    items: [
      { pointIndex: 0, status: "PENDING", reportedAt: "2026-11-30T10:20:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 23,
    createdAt: "2026-11-29T16:45:00+07:00",
    tpsName: "TPS Batu",
    items: [
      { pointIndex: 2, status: "PENDING", reportedAt: "2026-11-29T16:45:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 20,
    createdAt: "2026-11-30T07:30:00+07:00",
    tpsName: "TPS Temas",
    items: [
      { pointIndex: 0, status: "COMPLETED", reportedAt: "2026-11-30T07:30:00+07:00" },
      { pointIndex: 1, status: "COMPLETED", reportedAt: "2026-11-30T07:30:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 19,
    createdAt: "2026-11-29T09:15:00+07:00",
    tpsName: "TPS Ngaglik",
    items: [
      { pointIndex: 0, status: "COMPLETED", reportedAt: "2026-11-29T09:15:00+07:00" },
      { pointIndex: 2, status: "COMPLETED", reportedAt: "2026-11-29T09:15:00+07:00" },
      { pointIndex: 1, status: "IN_PROGRESS", reportedAt: "2026-11-29T09:15:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 18,
    createdAt: "2026-11-29T07:20:00+07:00",
    tpsName: "TPS Temas",
    items: [
      { pointIndex: 1, status: "COMPLETED", reportedAt: "2026-11-29T07:20:00+07:00" },
      { pointIndex: 2, status: "COMPLETED", reportedAt: "2026-11-29T07:20:00+07:00" },
      { pointIndex: 0, status: "COMPLETED", reportedAt: "2026-11-29T07:20:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 17,
    createdAt: "2026-11-28T15:40:00+07:00",
    tpsName: "TPS Batu",
    items: [
      { pointIndex: 1, status: "COMPLETED", reportedAt: "2026-11-28T15:40:00+07:00" },
      { pointIndex: 2, status: "COMPLETED", reportedAt: "2026-11-28T15:40:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 16,
    createdAt: "2026-11-28T11:05:00+07:00",
    tpsName: "TPS Temas",
    items: [
      { pointIndex: 0, status: "COMPLETED", reportedAt: "2026-11-28T11:05:00+07:00" },
      { pointIndex: 1, status: "COMPLETED", reportedAt: "2026-11-28T11:05:00+07:00" },
      { pointIndex: 2, status: "COMPLETED", reportedAt: "2026-11-28T11:05:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 15,
    createdAt: "2026-11-27T16:20:00+07:00",
    tpsName: "TPS Ngaglik",
    items: [
      { pointIndex: 2, status: "COMPLETED", reportedAt: "2026-11-27T16:20:00+07:00" },
      { pointIndex: 0, status: "COMPLETED", reportedAt: "2026-11-27T16:20:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 14,
    createdAt: "2026-11-27T08:30:00+07:00",
    tpsName: "TPS Batu",
    items: [
      { pointIndex: 1, status: "COMPLETED", reportedAt: "2026-11-27T08:30:00+07:00" },
      { pointIndex: 2, status: "COMPLETED", reportedAt: "2026-11-27T08:30:00+07:00" },
    ],
  }),
  ...buildGroup({
    sequence: 13,
    createdAt: "2026-11-26T13:10:00+07:00",
    tpsName: "TPS Temas",
    items: [
      { pointIndex: 0, status: "COMPLETED", reportedAt: "2026-11-26T13:10:00+07:00" },
      { pointIndex: 1, status: "COMPLETED", reportedAt: "2026-11-26T13:10:00+07:00" },
    ],
  }),
  // Urutan tampil mengikuti desain: grup 0021 → 0022 → 0023 lebih dulu,
  // lalu grup lama sesudahnya (terbaru ke terlama).
].sort((a, b) => {
  const groupA = Number(a.groupCode.slice(-4));
  const groupB = Number(b.groupCode.slice(-4));

  const orderA = displayOrder.indexOf(groupA);
  const orderB = displayOrder.indexOf(groupB);

  if (orderA !== orderB) return orderA - orderB;

  return a.reportCode.localeCompare(b.reportCode);
});

/** Jumlah titik selesai dibanding seluruh titik dalam satu grup. */
export function getGroupProgress(groupCode: string): {
  completed: number;
  total: number;
} {
  const members = operatorReports.filter(
    (report) => report.groupCode === groupCode,
  );

  return {
    completed: members.filter((report) => report.status === "COMPLETED")
      .length,
    total: members.length,
  };
}

export function getOperatorReportById(
  id: string,
): OperatorReport | undefined {
  return operatorReports.find((report) => report.id === id);
}

/** Waktu acuan label relatif ("Hari ini · 08.10"). */
export { MOCK_NOW };
