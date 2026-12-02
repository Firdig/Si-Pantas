import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api";
import { requestBackendApi } from "@/lib/backend-api";
import {
  operatorCookieOptions,
  refreshOperatorSessionOnce,
} from "@/lib/operator-auth";
import {
  OPERATOR_ACCESS_COOKIE,
  OPERATOR_REFRESH_COOKIE,
  OPERATOR_SESSION_COOKIE,
} from "@/lib/operator-session";
import type { PaginationMeta } from "@/types/api";

/**
 * Helper bersama untuk Route Handler operator (BFF).
 *
 * Browser memanggil Route Handler di origin yang sama; access token tetap
 * berada di cookie httpOnly dan diteruskan server-ke-server ke Express.
 */

export type OperatorSessionTokens = {
  accessToken: string;
  refreshToken: string;
};

export type OperatorBackendResult<T> = {
  data: T;
  meta?: PaginationMeta;
  message?: string;
  refreshed: OperatorSessionTokens | null;
};

/**
 * Request ke API operator backend dengan access token dari cookie httpOnly.
 *
 * Bila access token kedaluwarsa, refresh token dipakai (sekali saja per token,
 * lihat `refreshOperatorSessionOnce`) lalu request diulang. Token hasil rotasi
 * dikembalikan lewat `refreshed` agar Route Handler bisa memasang cookie baru.
 */
export async function operatorBackendRequest<T>(
  path: string,
  init: RequestInit | (() => RequestInit) = {},
): Promise<OperatorBackendResult<T>> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(OPERATOR_ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(OPERATOR_REFRESH_COOKIE)?.value;

  if (!accessToken) {
    throw new ApiError(
      "Sesi tidak ditemukan. Silakan login kembali.",
      401,
      "UNAUTHORIZED",
    );
  }

  async function send(token: string) {
    const resolvedInit = typeof init === "function" ? init() : init;
    const headers = new Headers(resolvedInit.headers);
    headers.set("Authorization", `Bearer ${token}`);

    const { payload } = await requestBackendApi(path, {
      ...resolvedInit,
      headers,
    });

    return {
      data: payload.data as T,
      meta: payload.meta as PaginationMeta | undefined,
      message: payload.message,
    };
  }

  try {
    return { ...(await send(accessToken)), refreshed: null };
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || !refreshToken) {
      throw error;
    }

    const session = await refreshOperatorSessionOnce(refreshToken);
    const tokens: OperatorSessionTokens = {
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    };

    return { ...(await send(tokens.accessToken)), refreshed: tokens };
  }
}

/** Response JSON + cookie sesi baru bila terjadi rotasi token. */
export function operatorApiResponse(
  body: unknown,
  {
    status = 200,
    refreshed = null,
  }: { status?: number; refreshed?: OperatorSessionTokens | null } = {},
) {
  const response = NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

  if (refreshed) {
    const options = operatorCookieOptions();
    response.cookies.set(OPERATOR_SESSION_COOKIE, "1", options);
    response.cookies.set(OPERATOR_ACCESS_COOKIE, refreshed.accessToken, options);
    response.cookies.set(
      OPERATOR_REFRESH_COOKIE,
      refreshed.refreshToken,
      options,
    );
  }

  return response;
}

export function operatorApiErrorResponse(error: unknown) {
  const isApiError = error instanceof ApiError;
  const status = isApiError ? (error.status === 0 ? 502 : error.status) : 500;

  if (!isApiError) {
    console.error("[OperatorAPI]", error);
  }

  const response = NextResponse.json(
    {
      success: false,
      message: isApiError
        ? error.message
        : "Terjadi kesalahan pada server.",
      error: {
        code: isApiError ? (error.code ?? "API_ERROR") : "INTERNAL_ERROR",
      },
    },
    { status, headers: { "Cache-Control": "no-store" } },
  );

  // Refresh token sudah tidak berlaku: bersihkan sesi agar proxy mengarahkan
  // pengguna kembali ke halaman masuk.
  if (isApiError && error.status === 401) {
    const expiredOptions = operatorCookieOptions(0);
    response.cookies.set(OPERATOR_SESSION_COOKIE, "", expiredOptions);
    response.cookies.set(OPERATOR_ACCESS_COOKIE, "", expiredOptions);
    response.cookies.set(OPERATOR_REFRESH_COOKIE, "", expiredOptions);
  }

  return response;
}
