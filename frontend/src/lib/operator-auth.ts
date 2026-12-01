import { NextResponse } from "next/server";
import { API_BASE_URL, ApiError } from "@/lib/api";
import {
  OPERATOR_REFRESH_COOKIE,
  OPERATOR_SESSION_MAX_AGE_SECONDS,
  type OperatorUser,
} from "@/lib/operator-session";

/**
 * Jembatan server-side ke `POST /api/v1/auth/*` milik backend Express.
 *
 * Browser tidak memanggil backend langsung; ia memanggil Route Handler
 * `/api/auth/*` di origin yang sama. Dengan begitu token tetap berada di cookie
 * httpOnly dan tidak pernah menyentuh JavaScript di browser.
 */

type BackendUser = {
  id: string;
  name: string;
  username: string;
  role: string;
};

type AuthPayload = {
  accessToken: string;
  user: BackendUser;
};

type BackendEnvelope = {
  success: boolean;
  message?: string;
  data?: unknown;
  error?: { code?: string };
};

const REQUEST_TIMEOUT_MS = 10_000;

async function requestBackend(
  path: string,
  init: RequestInit,
): Promise<{ payload: BackendEnvelope; response: Response }> {
  const url = `${API_BASE_URL}${path}`;

  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "tidak diketahui";
    throw new ApiError(
      `Tidak bisa menghubungi server autentikasi. Pastikan backend berjalan. (${reason})`,
      0,
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | BackendEnvelope
    | null;

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? `Autentikasi gagal dengan status ${response.status}`,
      response.status,
      payload?.error?.code,
    );
  }

  return { payload, response };
}

/** Ambil satu nilai cookie dari header `Set-Cookie` response backend. */
function readSetCookie(headers: Headers, name: string): string | null {
  const withGetSetCookie = headers as Headers & {
    getSetCookie?: () => string[];
  };

  const rawHeaders =
    typeof withGetSetCookie.getSetCookie === "function"
      ? withGetSetCookie.getSetCookie()
      : [headers.get("set-cookie")].filter((value): value is string =>
          Boolean(value),
        );

  for (const raw of rawHeaders) {
    const pair = raw.split(";")[0];
    const separator = pair.indexOf("=");
    if (separator === -1) continue;

    if (pair.slice(0, separator).trim() === name) {
      return pair.slice(separator + 1).trim();
    }
  }

  return null;
}

function toOperatorUser(user: BackendUser): OperatorUser {
  if (user.role !== "OPERATOR") {
    throw new ApiError(
      "Akun ini bukan akun Operator. Gunakan akun Operator RW XI.",
      403,
      "FORBIDDEN",
    );
  }

  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: "OPERATOR",
  };
}

export async function loginOperator(username: string, password: string) {
  const { payload, response } = await requestBackend("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = payload.data as AuthPayload | undefined;
  if (!data?.accessToken || !data.user) {
    throw new ApiError(
      "Respons login dari backend tidak lengkap",
      502,
      "INVALID_BACKEND_RESPONSE",
    );
  }

  const refreshToken = readSetCookie(response.headers, OPERATOR_REFRESH_COOKIE);
  if (!refreshToken) {
    throw new ApiError(
      "Backend tidak mengirim refresh token",
      502,
      "INVALID_BACKEND_RESPONSE",
    );
  }

  // Login backend berlaku untuk KADER maupun OPERATOR. Halaman ini khusus
  // operator, jadi role lain ditolak dan sesi yang terlanjur dibuat dicabut.
  if (data.user.role !== "OPERATOR") {
    await logoutOperator(refreshToken).catch(() => {});
    throw new ApiError(
      "Akun ini bukan akun Operator. Gunakan akun Operator RW XI.",
      403,
      "FORBIDDEN",
    );
  }

  return {
    accessToken: data.accessToken,
    refreshToken,
    user: toOperatorUser(data.user),
  };
}

export async function refreshOperatorSession(refreshToken: string) {
  const { payload, response } = await requestBackend("/auth/refresh", {
    method: "POST",
    headers: { Cookie: `${OPERATOR_REFRESH_COOKIE}=${refreshToken}` },
  });

  const data = payload.data as AuthPayload | undefined;
  if (!data?.accessToken || !data.user) {
    throw new ApiError(
      "Respons refresh dari backend tidak lengkap",
      502,
      "INVALID_BACKEND_RESPONSE",
    );
  }

  // Backend merotasi refresh token pada setiap refresh.
  const newRefreshToken =
    readSetCookie(response.headers, OPERATOR_REFRESH_COOKIE) ?? refreshToken;

  return {
    accessToken: data.accessToken,
    refreshToken: newRefreshToken,
    user: toOperatorUser(data.user),
  };
}

export async function getOperatorMe(accessToken: string): Promise<OperatorUser> {
  const { payload } = await requestBackend("/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const data = payload.data as { user?: BackendUser } | undefined;
  if (!data?.user) {
    throw new ApiError(
      "Respons sesi dari backend tidak lengkap",
      502,
      "INVALID_BACKEND_RESPONSE",
    );
  }

  return toOperatorUser(data.user);
}

/** Cabut refresh token di backend. Tidak melempar error ke pemanggil. */
export async function logoutOperator(refreshToken: string): Promise<void> {
  await requestBackend("/auth/logout", {
    method: "POST",
    headers: { Cookie: `${OPERATOR_REFRESH_COOKIE}=${refreshToken}` },
  });
}

/** Opsi cookie sesi operator (httpOnly, same-origin). */
export function operatorCookieOptions(maxAge = OPERATOR_SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/** Ubah error autentikasi menjadi response JSON yang seragam untuk client. */
export function authErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        error: { code: error.code ?? "AUTH_ERROR" },
      },
      {
        // Status 0 = backend tidak terjangkau.
        status: error.status === 0 ? 502 : error.status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  console.error("[OperatorAuth]", error);
  return NextResponse.json(
    {
      success: false,
      message: "Terjadi kesalahan pada server autentikasi.",
      error: { code: "INTERNAL_ERROR" },
    },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );
}
