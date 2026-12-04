import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
  type OperatorSessionTokens,
} from "@/lib/operator-api-server";
import {
  toOperatorReportDetail,
  type BackendReportRecord,
} from "@/lib/operator-reports-server";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * `GET /api/operator/reports/[id]`
 *
 * Detail laporan beserta riwayat status dan progres grup. Backend tidak
 * menyertakan jumlah anggota grup pada detail, jadi progres dihitung dari
 * daftar laporan dengan `groupId` yang sama.
 */
export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  try {
    const detail = await operatorBackendRequest<BackendReportRecord>(
      `/operator/reports/${encodeURIComponent(id)}`,
    );

    let groupProgress = {
      completed: detail.data.status === "COMPLETED" ? 1 : 0,
      total: 1,
    };
    let refreshed: OperatorSessionTokens | null = detail.refreshed;

    if (detail.data.group?.id) {
      try {
        const group = await operatorBackendRequest<BackendReportRecord[]>(
          `/operator/reports?groupId=${encodeURIComponent(
            detail.data.group.id,
          )}&limit=100`,
        );

        if (group.data.length > 0) {
          groupProgress = {
            completed: group.data.filter(
              (report) => report.status === "COMPLETED",
            ).length,
            total: group.data.length,
          };
        }

        refreshed = group.refreshed ?? refreshed;
      } catch {
        // Progres bersifat pelengkap: kegagalan mengambil anggota grup tidak
        // boleh menggagalkan tampilan detail laporan.
      }
    }

    return operatorApiResponse(
      {
        success: true,
        message: detail.message,
        data: toOperatorReportDetail(detail.data, groupProgress),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
