/**
 * Nama cookie sesi operator yang dipakai bersama oleh Proxy (edge), Route
 * Handler, dan komponen server.
 *
 * Cookie ini **hanya ditulis oleh Route Handler `/api/auth/*`** setelah backend
 * memverifikasi kredensial. Semuanya httpOnly, jadi JavaScript di browser tidak
 * bisa membacanya — jangan kembali memakai `document.cookie` seperti versi
 * statis sebelumnya.
 */

/** Penanda sesi yang diperiksa `src/proxy.ts` (optimistic check). */
export const OPERATOR_SESSION_COOKIE = "sipantas_operator";

/** Access token JWT dari `POST /api/v1/auth/login` (umur pendek, ~15 menit). */
export const OPERATOR_ACCESS_COOKIE = "sipantas_access_token";

/** Refresh token opaque dari backend (umur panjang, default 7 hari). */
export const OPERATOR_REFRESH_COOKIE = "sipantas_refresh_token";

/**
 * Samakan dengan `JWT_REFRESH_EXPIRES_IN_DAYS` di backend (default 7 hari).
 * Dipakai sebagai `maxAge` ketiga cookie di atas.
 */
export const OPERATOR_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/** Bentuk user yang dikirim backend pada response login/refresh/me. */
export type OperatorUser = {
  id: string;
  name: string;
  username: string;
  role: "OPERATOR";
};
