import { API_BASE_URL, ApiError } from "@/lib/api";

/** Envelope response seragam dari `sendSuccess` / `sendError` backend. */
export type BackendEnvelope = {
  success: boolean;
  message?: string;
  data?: unknown;
  meta?: unknown;
  error?: { code?: string; details?: unknown };
};

const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Request server-to-server ke backend Express.
 *
 * Hanya dipakai dari Route Handler / kode server. Melempar `ApiError` bila
 * backend tidak terjangkau, status bukan 2xx, atau `success` bernilai false.
 */
export async function requestBackendApi(
  path: string,
  init: RequestInit = {},
): Promise<{ payload: BackendEnvelope; response: Response }> {
  const url = `${API_BASE_URL}${path}`;

  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "tidak diketahui";
    throw new ApiError(
      `Tidak bisa menghubungi API. Pastikan backend berjalan. (${reason})`,
      0,
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | BackendEnvelope
    | null;

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? `Permintaan gagal dengan status ${response.status}`,
      response.status,
      payload?.error?.code,
    );
  }

  return { payload, response };
}

/** Ambil satu nilai cookie dari header `Set-Cookie` response backend. */
export function readSetCookie(headers: Headers, name: string): string | null {
  const withGetSetCookie = headers as Headers & {
    getSetCookie?: () => string[];
  };

  const rawHeaders =
    typeof withGetSetCookie.getSetCookie === "function"
      ? withGetSetCookie.getSetCookie()
      : [headers.get("set-cookie")].filter((value): value is string =>
          Boolean(value),
        );

  for (const raw of rawHeaders) {
    const pair = raw.split(";")[0];
    const separator = pair.indexOf("=");
    if (separator === -1) continue;

    if (pair.slice(0, separator).trim() === name) {
      return pair.slice(separator + 1).trim();
    }
  }

  return null;
}
