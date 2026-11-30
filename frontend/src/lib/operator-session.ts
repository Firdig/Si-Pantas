/**
 * Penanda sesi operator — **frontend saja**, bukan keamanan sungguhan.
 *
 * Cookie ini hanya gerbang tampilan: tidak ada validasi kredensial dan tidak
 * ada token dari backend. Saat backend auth siap, ganti dengan JWT httpOnly
 * dari `POST /api/v1/auth/login`.
 */
export const OPERATOR_SESSION_COOKIE = "sipantas_operator";

/** Satu hari, cukup untuk sesi demo. */
const MAX_AGE_SECONDS = 60 * 60 * 24;

/** Dipanggil dari komponen client setelah login berhasil. */
export function setOperatorSession(): void {
  document.cookie = `${OPERATOR_SESSION_COOKIE}=1; path=/; max-age=${MAX_AGE_SECONDS}; samesite=lax`;
}

/** Dipanggil dari tombol "Keluar". */
export function clearOperatorSession(): void {
  document.cookie = `${OPERATOR_SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
