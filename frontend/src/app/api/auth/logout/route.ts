import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { logoutOperator, operatorCookieOptions } from "@/lib/operator-auth";
import {
  OPERATOR_ACCESS_COOKIE,
  OPERATOR_REFRESH_COOKIE,
  OPERATOR_SESSION_COOKIE,
} from "@/lib/operator-session";

/**
 * `POST /api/auth/logout`
 *
 * Mencabut refresh token di backend lalu menghapus semua cookie sesi operator.
 * Pencabutan di backend bersifat best-effort: bila backend sedang tidak bisa
 * dihubungi, cookie lokal tetap dibersihkan supaya pengguna bisa keluar.
 */
export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(OPERATOR_REFRESH_COOKIE)?.value;

  if (refreshToken) {
    try {
      await logoutOperator(refreshToken);
    } catch (error) {
      console.warn("[OperatorAuth] Gagal mencabut refresh token di backend:", error);
    }
  }

  const response = NextResponse.json(
    { success: true, message: "Logout berhasil", data: null },
    { headers: { "Cache-Control": "no-store" } },
  );

  const expiredOptions = operatorCookieOptions(0);
  response.cookies.set(OPERATOR_SESSION_COOKIE, "", expiredOptions);
  response.cookies.set(OPERATOR_ACCESS_COOKIE, "", expiredOptions);
  response.cookies.set(OPERATOR_REFRESH_COOKIE, "", expiredOptions);

  return response;
}
