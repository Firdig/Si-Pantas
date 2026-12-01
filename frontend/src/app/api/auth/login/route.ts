import { NextResponse } from "next/server";
import {
  authErrorResponse,
  loginOperator,
  operatorCookieOptions,
} from "@/lib/operator-auth";
import {
  OPERATOR_ACCESS_COOKIE,
  OPERATOR_REFRESH_COOKIE,
  OPERATOR_SESSION_COOKIE,
} from "@/lib/operator-session";

/**
 * `POST /api/auth/login`
 *
 * Dipanggil form login operator. Kredensial diteruskan ke backend Express
 * (`POST /api/v1/auth/login`); bila berhasil, token disimpan di cookie httpOnly
 * dan browser diarahkan ke dashboard oleh komponen form.
 */
export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Format permintaan tidak valid.",
        error: { code: "INVALID_JSON" },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const username =
    typeof (body as { username?: unknown })?.username === "string"
      ? (body as { username: string }).username.trim()
      : "";
  const password =
    typeof (body as { password?: unknown })?.password === "string"
      ? (body as { password: string }).password
      : "";

  if (!username || !password) {
    return NextResponse.json(
      {
        success: false,
        message: "Nama pengguna dan kata sandi wajib diisi.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const { user, accessToken, refreshToken } = await loginOperator(
      username,
      password,
    );

    const response = NextResponse.json(
      { success: true, message: "Login berhasil", data: { user } },
      { headers: { "Cache-Control": "no-store" } },
    );

    const cookieOptions = operatorCookieOptions();
    response.cookies.set(OPERATOR_SESSION_COOKIE, "1", cookieOptions);
    response.cookies.set(OPERATOR_ACCESS_COOKIE, accessToken, cookieOptions);
    response.cookies.set(OPERATOR_REFRESH_COOKIE, refreshToken, cookieOptions);

    return response;
  } catch (error) {
    return authErrorResponse(error);
  }
}
