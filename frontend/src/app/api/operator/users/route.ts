import type { NextRequest } from "next/server";
import {
  toOperatorAccount,
  type BackendUserRecord,
} from "@/lib/operator-account";
import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
} from "@/lib/operator-api-server";

const ALLOWED_QUERY = ["page", "limit", "isActive", "search"] as const;

/**
 * `GET /api/operator/users`
 *
 * Daftar akun operator untuk halaman administrator. `role` selalu dipatok
 * `OPERATOR`; akun Kader dikelola lewat alur lain dan tidak ditampilkan di
 * sini agar ringkasan aktif/nonaktif tetap bermakna.
 */
export async function GET(request: NextRequest) {
  const query = new URLSearchParams({ role: "OPERATOR" });

  for (const key of ALLOWED_QUERY) {
    const value = request.nextUrl.searchParams.get(key);
    if (value !== null && value !== "") query.set(key, value);
  }

  try {
    const { data, meta, message, refreshed } =
      await operatorBackendRequest<BackendUserRecord[]>(
        `/operator/users?${query.toString()}`,
      );

    return operatorApiResponse(
      {
        success: true,
        message,
        data: data.map(toOperatorAccount),
        ...(meta ? { meta } : {}),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}

/**
 * `POST /api/operator/users`
 *
 * Membuat akun Operator baru lewat `POST /api/v1/operator/users`. Backend
 * menerima `role`; nilainya dipatok di sini agar halaman ini tidak bisa
 * dipakai membuat akun Kader.
 */
export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return operatorApiResponse(
      {
        success: false,
        message: "Format permintaan tidak valid.",
        error: { code: "INVALID_JSON" },
      },
      { status: 400 },
    );
  }

  if (typeof body !== "object" || body === null) {
    return operatorApiResponse(
      {
        success: false,
        message: "Data akun tidak valid.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 },
    );
  }

  const input = body as Record<string, unknown>;
  const payload: Record<string, unknown> = {
    name: input.name,
    username: input.username,
    password: input.password,
    role: "OPERATOR",
  };

  if (typeof input.isActive === "boolean") payload.isActive = input.isActive;

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendUserRecord>("/operator/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toOperatorAccount(data),
      },
      { status: 201, refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
