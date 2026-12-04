/**
 * Tipe bersama untuk akun operator di area administrator.
 *
 * Backend (`GET /api/v1/operator/users`) mengirim `role`, `isActive`,
 * `createdAt`, dan `updatedAt` dari `userSelect`. Halaman ini hanya mengelola
 * `role: "OPERATOR"`; akun Kader tetap ditangani alur lain.
 */
export type OperatorAccount = {
  id: string;
  name: string;
  username: string;
  role: "OPERATOR";
  isActive: boolean;
  /** ISO 8601 — label waktu dibentuk saat render. */
  createdAt: string;
  updatedAt: string;
};

/** Bentuk record user dari backend. */
export type BackendUserRecord = {
  id: string;
  name: string;
  username: string;
  role: "KADER" | "OPERATOR";
  isActive: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
};

export function toOperatorAccount(
  record: BackendUserRecord,
): OperatorAccount {
  return {
    id: record.id,
    name: record.name,
    username: record.username,
    role: "OPERATOR",
    isActive: record.isActive,
    createdAt: new Date(record.createdAt).toISOString(),
    updatedAt: new Date(record.updatedAt).toISOString(),
  };
}
