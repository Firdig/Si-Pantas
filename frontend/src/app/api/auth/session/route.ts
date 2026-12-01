import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api";
import {
  authErrorResponse,
  getOperatorMe,
  operatorCookieOptions,
  refreshOperatorSessionOnce,
} from "@/lib/operator-auth";
import {
  OPERATOR_ACCESS_COOKIE,
  OPERATOR_REFRESH_COOKIE,
  OPERATOR_SESSION_COOKIE,
} from "@/lib/operator-session";

/**
 * `GET /api/auth/session`
 *
 * Mengembalikan user operator yang sedang masuk. Access token divalidasi ke
 * backend (`GET /api/v1/auth/me`); bila sudah kedaluwarsa, sesi diperbarui
 * memakai refresh token dan cookie baru dipasang pada response ini.
 */
export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(OPERATOR_ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(OPERATOR_REFRESH_COOKIE)?.value;

  if (accessToken) {
    try {
      const user = await getOperatorMe(accessToken);
      return NextResponse.json(
        { success: true, data: { user } },
        { headers: { "Cache-Control": "no-store" } },
      );
    } catch (error) {
      // Selain access token kedaluwarsa/tidak valid, jangan coba refresh.
      if (!(error instanceof ApiError) || error.status !== 401) {
        return authErrorResponse(error);
      }
    }
  }

  if (!refreshToken) {
    return unauthorized("Sesi tidak ditemukan. Silakan login kembali.");
  }

  try {
    const session = await refreshOperatorSessionOnce(refreshToken);
    const response = NextResponse.json(
      { success: true, data: { user: session.user } },
      { headers: { "Cache-Control": "no-store" } },
    );

    const cookieOptions = operatorCookieOptions();
    response.cookies.set(OPERATOR_SESSION_COOKIE, "1", cookieOptions);
    response.cookies.set(
      OPERATOR_ACCESS_COOKIE,
      session.accessToken,
      cookieOptions,
    );
    response.cookies.set(
      OPERATOR_REFRESH_COOKIE,
      session.refreshToken,
      cookieOptions,
    );

    return response;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return unauthorized(error.message);
    }

    return authErrorResponse(error);
  }
}

function unauthorized(message: string) {
  const response = NextResponse.json(
    {
      success: false,
      message,
      error: { code: "UNAUTHORIZED" },
    },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );

  const expiredOptions = operatorCookieOptions(0);
  response.cookies.set(OPERATOR_SESSION_COOKIE, "", expiredOptions);
  response.cookies.set(OPERATOR_ACCESS_COOKIE, "", expiredOptions);
  response.cookies.set(OPERATOR_REFRESH_COOKIE, "", expiredOptions);

  return response;
}
