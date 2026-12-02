import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
} from "@/lib/operator-api-server";
import {
  revalidateReportViews,
  toCreateReportGroupResult,
  type BackendCreateReportGroupRecord,
} from "@/lib/operator-reports-server";

function toCreateGroupBody(body: unknown) {
  if (typeof body !== "object" || body === null) return null;

  const data = body as Record<string, unknown>;
  if (!Array.isArray(data.items) || data.items.length === 0) return null;

  const items = data.items
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    )
    .map((item) => ({
      wastePointId: item.wastePointId,
      ...(item.category !== undefined ? { category: item.category } : {}),
      ...(item.description !== undefined
        ? { description: item.description }
        : {}),
      ...(item.photoKeys !== undefined ? { photoKeys: item.photoKeys } : {}),
    }));

  if (items.length === 0) return null;

  return {
    ...(typeof data.tpsContactId === "string" && data.tpsContactId.trim() !== ""
      ? { tpsContactId: data.tpsContactId.trim() }
      : {}),
    items,
  };
}

/**
 * `POST /api/operator/report-groups`
 * Membuat 1 grup pengangkutan berisi 1..50 titik sampah lewat
 * `POST /api/v1/operator/report-groups`.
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

  const payload = toCreateGroupBody(body);
  if (!payload) {
    return operatorApiResponse(
      {
        success: false,
        message: "Pilih minimal satu titik sampah untuk membuat laporan.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 },
    );
  }

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendCreateReportGroupRecord>(
        "/operator/report-groups",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

    revalidateReportViews();

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toCreateReportGroupResult(data),
      },
      { status: 201, refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
