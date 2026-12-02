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

type RouteContext = { params: Promise<{ id: string }> };

const EDITABLE_FIELDS = [
  "name",
  "address",
  "description",
  "latitude",
  "longitude",
  "photoUrl",
  "isActive",
] as const;

/** Ambil hanya field yang boleh diedit agar body tidak meneruskan kolom lain. */
function pickEditableFields(body: unknown) {
  if (typeof body !== "object" || body === null) return null;

  const source = body as Record<string, unknown>;
  const picked: Record<string, unknown> = {};

  for (const field of EDITABLE_FIELDS) {
    if (field in source) picked[field] = source[field];
  }

  return Object.keys(picked).length > 0 ? picked : null;
}

/**
 * `GET /api/operator/waste-points/[id]`
 * Detail satu titik untuk form edit.
 */
export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendWastePointRecord>(
        `/operator/waste-points/${encodeURIComponent(id)}`,
      );

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toOperatorWastePoint(data),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}

/**
 * `PATCH /api/operator/waste-points/[id]`
 * Memperbarui titik (termasuk aktivasi/nonaktivasi).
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

  const payload = pickEditableFields(body);
  if (!payload) {
    return operatorApiResponse(
      {
        success: false,
        message: "Tidak ada field yang bisa diperbarui.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 },
    );
  }

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendWastePointRecord>(
        `/operator/waste-points/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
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
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
