import {
  toOperatorAccount,
  type BackendUserRecord,
} from "@/lib/operator-account";
import {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
  type OperatorSessionTokens,
} from "@/lib/operator-api-server";

type RouteContext = { params: Promise<{ id: string }> };

const EDITABLE_FIELDS = ["name", "password", "isActive"] as const;

/** Ambil hanya field yang didukung `PATCH /operator/users/:id`. */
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
 * Ambil akun dari backend dan pastikan perannya OPERATOR. Halaman ini khusus
 * akun operator; akun Kader tidak boleh terbaca maupun tersunting lewat BFF
 * ini walau ID-nya diketahui.
 */
async function loadOperatorAccount(id: string) {
  const result = await operatorBackendRequest<BackendUserRecord>(
    `/operator/users/${encodeURIComponent(id)}`,
  );

  return {
    ...result,
    isOperator: result.data.role === "OPERATOR",
  };
}

/**
 * `GET /api/operator/users/[id]`
 * Detail satu akun untuk form edit. Hanya akun `OPERATOR` yang dilayani.
 */
export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  try {
    const { data, message, refreshed, isOperator } =
      await loadOperatorAccount(id);

    if (!isOperator) {
      return operatorApiResponse(
        {
          success: false,
          message: "Akun operator tidak ditemukan.",
          error: { code: "NOT_FOUND" },
        },
        { status: 404, refreshed },
      );
    }

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toOperatorAccount(data),
      },
      { refreshed },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}

/**
 * `PATCH /api/operator/users/[id]`
 * Memperbarui nama, kata sandi, dan/atau status aktif akun operator.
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
    const existing = await loadOperatorAccount(id);

    if (!existing.isOperator) {
      return operatorApiResponse(
        {
          success: false,
          message: "Akun operator tidak ditemukan.",
          error: { code: "NOT_FOUND" },
        },
        { status: 404, refreshed: existing.refreshed },
      );
    }

    const { data, message, refreshed } =
      await operatorBackendRequest<BackendUserRecord>(
        `/operator/users/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

    // Pertahankan token hasil rotasi dari pengecekan awal bila PATCH tidak
    // sempat memutar token lagi.
    const rotated: OperatorSessionTokens | null =
      refreshed ?? existing.refreshed;

    return operatorApiResponse(
      {
        success: true,
        message,
        data: toOperatorAccount(data),
      },
      { refreshed: rotated },
    );
  } catch (error) {
    return operatorApiErrorResponse(error);
  }
}
