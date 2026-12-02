import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
} from "@/lib/operator-api-server";
import {
  toOperatorReportDetail,
  type BackendReportDetailRecord,
} from "@/lib/operator-reports-server";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * `GET /api/operator/reports/[id]`
 * Mengambil detail satu laporan (beserta progres grup & riwayat) dari
 * `GET /api/v1/operator/reports/:id`.
 */
export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  try {
    const { data, message, refreshed } =
      await operatorBackendRequest<BackendReportDetailRecord>(
        `/operator/reports/${encodeURIComponent(id)}`,
      );

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toOperatorReportDetail(data),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
