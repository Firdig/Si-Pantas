import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { EDUKASI_CACHE_TAG } from "@/lib/cache-tags";
import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
  toOperatorEducationItem,
  type BackendEducationRecord,
} from "@/lib/operator-education-server";

const ALLOWED_QUERY = ["page", "limit", "status", "category", "search"] as const;

/**
 * `GET /api/operator/education`
 * Meneruskan daftar materi (beserta filter/paginasi) ke
 * `GET /api/v1/operator/education`.
 */
export async function GET(request: NextRequest) {
  const query = new URLSearchParams();

  for (const key of ALLOWED_QUERY) {
    const value = request.nextUrl.searchParams.get(key);
    if (value !== null && value !== "") query.set(key, value);
  }

  const suffix = query.size > 0 ? `?${query.toString()}` : "";

  try {
    const { data, meta, message, refreshed } =
      await operatorBackendRequest<BackendEducationRecord[]>(
        `/operator/education${suffix}`,
      );

    return operatorApiResponse(
      {
        success: true,
        message,
        data: data.map(toOperatorEducationItem),
        ...(meta ? { meta } : {}),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}

/**
 * `POST /api/operator/education`
 * Membuat materi baru lewat `POST /api/v1/operator/education`.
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
        message: "Data materi tidak valid.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 },
    );
  }

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendEducationRecord>(
        "/operator/education",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );

    revalidateTag(EDUKASI_CACHE_TAG, { expire: 0 });

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toOperatorEducationItem(data),
      },
      { status: 201, refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
