import type {
  OperatorEducationItem,
  OperatorEducationStatus,
} from "@/lib/operator-education";

/**
 * Bagian khusus edukasi dari BFF operator. Helper request/response generik
 * berada di `operator-api-server.ts`; di-re-export di sini agar pemanggil lama
 * (Route Handler edukasi) tidak perlu berubah.
 */
export {
  operatorApiErrorResponse,
  operatorApiResponse,
  operatorBackendRequest,
  type OperatorSessionTokens,
} from "@/lib/operator-api-server";

/** Bentuk record `EducationContent` dari backend (termasuk relasi createdBy). */
export type BackendEducationRecord = {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string | null;
  imageUrl: string | null;
  status: OperatorEducationStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
  createdBy?: { id: string; name: string; username: string } | null;
};

export type OperatorSessionTokens = {
  accessToken: string;
  refreshToken: string;
};

type OperatorBackendResult<T> = {
  data: T;
  meta?: PaginationMeta;
  message?: string;
  refreshed: OperatorSessionTokens | null;
};

/**
 * Request ke API operator backend dengan access token dari cookie httpOnly.
 *
 * Bila access token kedaluwarsa, refresh token dipakai (sekali saja per token,
 * lihat `refreshOperatorSessionOnce`) lalu request diulang. Token hasil rotasi
 * dikembalikan lewat `refreshed` agar Route Handler bisa memasang cookie baru.
 */
export async function operatorBackendRequest<T>(
  path: string,
  init: RequestInit | (() => RequestInit) = {},
): Promise<OperatorBackendResult<T>> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(OPERATOR_ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(OPERATOR_REFRESH_COOKIE)?.value;

  if (!accessToken) {
    throw new ApiError(
      "Sesi tidak ditemukan. Silakan login kembali.",
      401,
      "UNAUTHORIZED",
    );
  }

  async function send(token: string) {
    const resolvedInit = typeof init === "function" ? init() : init;
    const headers = new Headers(resolvedInit.headers);
    headers.set("Authorization", `Bearer ${token}`);

    const { payload } = await requestBackendApi(path, {
      ...resolvedInit,
      headers,
    });

    return {
      data: payload.data as T,
      meta: payload.meta as PaginationMeta | undefined,
      message: payload.message,
    };
  }

  try {
    return { ...(await send(accessToken)), refreshed: null };
  } catch (error) {
    if (
      !(error instanceof ApiError) ||
      error.status !== 401 ||
      !refreshToken
    ) {
      throw error;
    }

    const session = await refreshOperatorSessionOnce(refreshToken);
    const tokens: OperatorSessionTokens = {
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    };

    return { ...(await send(tokens.accessToken)), refreshed: tokens };
  }
}

export function toOperatorEducationItem(
  record: BackendEducationRecord,
): OperatorEducationItem {
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    content: record.content,
    category: record.category,
    imageUrl: record.imageUrl,
    status: record.status,
    createdAt: new Date(record.createdAt).toISOString(),
    updatedAt: new Date(record.updatedAt).toISOString(),
    authorName: record.createdBy?.name ?? "Operator RW XI",
  };
}
