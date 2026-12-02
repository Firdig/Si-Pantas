import type { NextRequest } from "next/server";
import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
} from "@/lib/operator-api-server";
import {
  toOperatorReportSummary,
  type BackendReportRecord,
} from "@/lib/operator-reports-server";

const ALLOWED_QUERY = [
  "page",
  "limit",
  "status",
  "period",
  "wastePointId",
  "groupId",
  "search",
] as const;

/**
 * `GET /api/operator/reports`
 * Meneruskan daftar laporan (beserta paginasi & filter status/periode) ke
 * `GET /api/v1/operator/reports`.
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
