import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api";
import {
  readSetCookie,
  requestBackendApi as requestBackend,
} from "@/lib/backend-api";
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

type RefreshedOperatorSession = Awaited<
  ReturnType<typeof refreshOperatorSession>
>;

let refreshInFlight: {
  token: string;
  promise: Promise<RefreshedOperatorSession>;
} | null = null;

/** Cache token hasil rotasi agar request yang masih membawa token lama tidak
 * memicu deteksi token reuse di backend. */
const rotatedSessions = new Map<string, RefreshedOperatorSession>();

/**
 * Refresh sesi dengan deduplikasi.
 *
 * Beberapa request (mis. sidebar dan daftar edukasi) bisa tiba bersamaan
 * dengan cookie yang sama. Backend merotasi refresh token dan menganggap
 * pemakaian token lama sebagai indikasi pencurian sesi, jadi refresh harus
 * dijalankan sekali saja per token.
 */
export async function refreshOperatorSessionOnce(
  refreshToken: string,
): Promise<RefreshedOperatorSession> {
  const cached = rotatedSessions.get(refreshToken);
  if (cached) return cached;

  if (refreshInFlight?.token === refreshToken) {
    return refreshInFlight.promise;
  }

  const promise = refreshOperatorSession(refreshToken)
    .then((session) => {
      rotatedSessions.set(refreshToken, session);

      if (rotatedSessions.size > 20) {
        const oldest = rotatedSessions.keys().next().value;
        if (oldest) rotatedSessions.delete(oldest);
      }

      return session;
    })
    .finally(() => {
      if (refreshInFlight?.token === refreshToken) {
        refreshInFlight = null;
      }
    });

  refreshInFlight = { token: refreshToken, promise };

  return promise;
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
