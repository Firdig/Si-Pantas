import { revalidateTag } from "next/cache";
import { EDUKASI_CACHE_TAG } from "@/lib/cache-tags";
import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
  toOperatorEducationItem,
  type BackendEducationRecord,
} from "@/lib/operator-education-server";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * `GET /api/operator/education/[id]`
 * Detail satu materi untuk form edit.
 */
export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendEducationRecord>(
        `/operator/education/${encodeURIComponent(id)}`,
      );

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toOperatorEducationItem(data),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}

/**
 * `PATCH /api/operator/education/[id]`
 * Memperbarui materi (termasuk perubahan status).
 */
export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;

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
        message: "Data pembaruan tidak valid.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 },
    );
  }

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendEducationRecord>(
        `/operator/education/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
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
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
