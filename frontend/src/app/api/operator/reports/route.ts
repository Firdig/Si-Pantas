import type { NextRequest } from "next/server";
import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
} from "@/lib/operator-api-server";
import {
  toIsoString,
  toOperatorReportSummary,
  type BackendReportGroupCreateResult,
  type BackendReportRecord,
} from "@/lib/operator-reports-server";
import { revalidateWastePointViews } from "@/lib/operator-waste-points-server";
import type { CreateReportGroupResult } from "@/lib/operator-reports";

const ALLOWED_QUERY = [
  "page",
  "limit",
  "status",
  "wastePointId",
  "groupId",
  "search",
  "dateFrom",
  "dateTo",
] as const;

/**
 * Ambil hanya field yang dikenal `POST /operator/report-groups`. Backend tetap
 * melakukan validasi UUID, duplikasi titik, dan status titik aktif.
 */
function toCreatePayload(body: unknown) {
  if (typeof body !== "object" || body === null) return null;

  const source = body as Record<string, unknown>;
  if (!Array.isArray(source.items) || source.items.length === 0) return null;

  const items: Array<Record<string, unknown>> = [];

  for (const rawItem of source.items) {
    if (typeof rawItem !== "object" || rawItem === null) return null;

    const row = rawItem as Record<string, unknown>;
    if (typeof row.wastePointId !== "string" || row.wastePointId.length === 0) {
      return null;
    }

    const item: Record<string, unknown> = { wastePointId: row.wastePointId };

    if (typeof row.category === "string" && row.category.trim()) {
      item.category = row.category;
    }
    if (typeof row.description === "string" && row.description.trim()) {
      item.description = row.description;
    }
    if (Array.isArray(row.photoKeys)) {
      const keys = row.photoKeys.filter(
        (key): key is string => typeof key === "string" && key.length > 0,
      );
      if (keys.length > 0) item.photoKeys = keys;
    }

    items.push(item);
  }

  const payload: Record<string, unknown> = { items };

  if (typeof source.tpsContactId === "string" && source.tpsContactId) {
    payload.tpsContactId = source.tpsContactId;
  }

  return payload;
}

/**
 * `GET /api/operator/reports`
 *
 * Daftar laporan untuk halaman operator. Mendukung filter status, titik,
 * grup, pencarian, dan paginasi dari backend.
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
      await operatorBackendRequest<BackendReportRecord[]>(
        `/operator/reports${suffix}`,
      );

    return operatorApiResponse(
      {
        success: true,
        message,
        data: data.map(toOperatorReportSummary),
        ...(meta ? { meta } : {}),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}

/**
 * `POST /api/operator/reports`
 *
 * Membuat satu grup pengangkutan berisi satu atau beberapa laporan. Backend
 * mengirim satu notifikasi WhatsApp untuk seluruh titik dalam grup.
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

  const payload = toCreatePayload(body);
  if (!payload) {
    return operatorApiResponse(
      {
        success: false,
        message: "Pilih minimal satu titik sampah untuk dilaporkan.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 },
    );
  }

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendReportGroupCreateResult>(
        "/operator/report-groups",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

    // Laporan baru mengubah kondisi titik, peta warga, dan halaman cek status.
    revalidateWastePointViews();

    const result: CreateReportGroupResult = {
      groupId: data.id,
      groupCode: data.groupCode,
      createdAt: toIsoString(data.createdAt),
      reportCount: data.reports?.length ?? 0,
      whatsapp: data.whatsappNotification
        ? {
            status: data.whatsappNotification.status,
            sentAt: data.whatsappNotification.sentAt
              ? toIsoString(data.whatsappNotification.sentAt)
              : null,
            errorMessage: data.whatsappNotification.errorMessage,
          }
        : null,
    };

    return operatorApiResponse(
      {
        success: true,
        message,
        data: result,
      },
      { status: 201, refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
