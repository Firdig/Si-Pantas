import type { CollectionTaskStatus } from "@/types/api";

/** Status satu laporan dalam grup pengangkutan, versi TPS. */
export type TpsReportStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export type TpsReport = {
  id: string;
  /** "LAP-0021-01" */
  reportCode: string;
  /** "Titik 1 - Pos RT 01" */
  pointLabel: string;
  status: TpsReportStatus;
};

/**
 * Satu tugas pengangkutan seperti yang dibuka TPS dari tautan WhatsApp.
 * Bentuknya mengikuti `formatTaskForTps` di backend
 * (`GET /api/v1/collection/tasks/:token`).
 */
export type TpsTask = {
  taskId: string;
  /** "GRP-2026-0021" */
  groupCode: string;
  /** "A-021" */
  groupLabel: string;
  status: CollectionTaskStatus;
  openedAt: string | null;
  totalPoints: number;
  completedPoints: number;
  reports: TpsReport[];
};

type TaskInput = {
  id: string;
  groupLabel: string;
  opened: boolean;
  /** Jumlah titik yang sudah ditandai selesai. */
  done: number;
  points: string[];
};

/**
 * Menyusun contoh tugas: kode laporan berurutan dan status tiap titik
 * diturunkan dari `opened` + `done` agar ketiga layar desain konsisten.
 */
function buildTask({ id, groupLabel, opened, done, points }: TaskInput): TpsTask {
  const sequence = groupLabel.split("-")[1] ?? "021";

  const reports: TpsReport[] = points.map((pointLabel, index) => ({
    id: `${id}-${index + 1}`,
    reportCode: `LAP-${sequence}-${String(index + 1).padStart(2, "0")}`,
    pointLabel,
    status: !opened
      ? "PENDING"
      : index < done
        ? "COMPLETED"
        : "IN_PROGRESS",
  }));

  const completedPoints = reports.filter(
    (report) => report.status === "COMPLETED",
  ).length;

  return {
    taskId: id,
    groupCode: `GRP-2026-${sequence.padStart(4, "0")}`,
    groupLabel,
    status: completedPoints === reports.length ? "COMPLETED" : "ACTIVE",
    openedAt: opened ? "2026-11-30T08:10:00+07:00" : null,
    totalPoints: reports.length,
    completedPoints,
    reports,
  };
}

const TITIK = [
  "Titik 1 - Pos RT 01",
  "Titik 2 - Lapangan RT 02",
  "Titik 3 - Gang IV RT 04",
];

/** Token contoh untuk mendemokan ketiga keadaan layar TPS. */
export const tpsTasks: Record<string, TpsTask> = {
  "demo-mulai": buildTask({
    id: "tugas-mulai",
    groupLabel: "A-021",
    opened: false,
    done: 0,
    points: TITIK,
  }),
  "demo-proses": buildTask({
    id: "tugas-proses",
    groupLabel: "A-021",
    opened: true,
    done: 1,
    points: TITIK,
  }),
  "demo-selesai": buildTask({
    id: "tugas-selesai",
    groupLabel: "A-021",
    opened: true,
    done: 3,
    points: TITIK,
  }),
};

/** `undefined` berarti tautan tidak valid / sudah tidak berlaku. */
export function getTpsTask(token: string): TpsTask | undefined {
  return tpsTasks[token];
}
