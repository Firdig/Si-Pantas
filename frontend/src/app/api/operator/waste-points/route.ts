import type { NextRequest } from "next/server";
import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
} from "@/lib/operator-api-server";
import {
  revalidateWastePointViews,
  toOperatorWastePoint,
  type BackendWastePointRecord,
} from "@/lib/operator-waste-points-server";

const ALLOWED_QUERY = ["page", "limit", "isActive", "search"] as const;

function toNewPointBody(body: unknown) {
  if (typeof body !== "object" || body === null) return null;

  const data = body as Record<string, unknown>;
  return {
    name: data.name,
    address: data.address,
    description: data.description,
    latitude: data.latitude,
    longitude: data.longitude,
    photoUrl: data.photoUrl,
    isActive: data.isActive,
  };
}

/**
 * `GET /api/operator/waste-points`
 * Meneruskan daftar titik (beserta paginasi/filter) ke
 * `GET /api/v1/operator/waste-points`.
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
      await operatorBackendRequest<BackendWastePointRecord[]>(
        `/operator/waste-points${suffix}`,
      );

    return operatorApiResponse(
      {
        success: true,
        message,
        data: data.map(toOperatorWastePoint),
        ...(meta ? { meta } : {}),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}

/**
 * `POST /api/operator/waste-points`
 * Membuat titik sampah baru lewat `POST /api/v1/operator/waste-points`.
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

  const payload = toNewPointBody(body);
  if (!payload) {
    return operatorApiResponse(
      {
        success: false,
        message: "Data titik sampah tidak valid.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 },
    );
  }

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendWastePointRecord>(
        "/operator/waste-points",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

    revalidateWastePointViews();

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toOperatorWastePoint(data),
      },
      { status: 201, refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
