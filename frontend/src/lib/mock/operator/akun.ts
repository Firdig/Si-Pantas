/**
 * Akun operator versi administrator. Bentuknya mengikuti `select` pada
 * `listUsers` di backend (`name`, `username`, `role`, `isActive`, `updatedAt`).
 *
 * Catatan: backend belum punya `lastLoginAt`, jadi "terakhir aktif" di sini
 * memakai `updatedAt`. `POST /operator/users` juga membuat akun ber-role
 * KADER dan tidak menerima `isActive`.
 */
export type OperatorAccount = {
  id: string;
  name: string;
  username: string;
  isActive: boolean;
  /** ISO 8601 — label relatif dibentuk saat render. */
  updatedAt: string;
};

/** Data contoh 2 akun operator pada desain "Akun Operator" (ITERASI 2). */
export const operatorAccounts: OperatorAccount[] = [
  {
    id: "operator-01",
    name: "Operator RW 01",
    username: "operator01",
    isActive: true,
    updatedAt: "2026-11-30T02:00:00.000Z",
  },
  {
    id: "operator-02",
    name: "Operator RW 02",
    username: "operator02",
    isActive: true,
    updatedAt: "2026-11-29T03:00:00.000Z",
  },
];

export function getOperatorAccountById(
  id: string,
): OperatorAccount | undefined {
  return operatorAccounts.find((account) => account.id === id);
}
