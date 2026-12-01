import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  OPERATOR_REFRESH_COOKIE,
  OPERATOR_SESSION_COOKIE,
} from "@/lib/operator-session";

/**
 * Gerbang tampilan area operator.
 *
 * Cookie `sipantas_operator` baru dipasang oleh `POST /api/auth/login` setelah
 * backend memverifikasi kredensial, dan selalu disertai refresh token. Proxy
 * hanya memeriksa keberadaan keduanya (optimistic check) karena tidak
 * memverifikasi JWT — validasi sesungguhnya tetap dilakukan backend pada setiap
 * request API. Sesi kedaluwarsa dibersihkan oleh `GET /api/auth/session`.
 *
 * Catatan Next.js 16: Middleware kini bernama Proxy (`src/proxy.ts`).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sudahMasuk =
    request.cookies.get(OPERATOR_SESSION_COOKIE)?.value === "1" &&
    request.cookies.has(OPERATOR_REFRESH_COOKIE);

  // Sudah login tapi membuka /masuk → langsung ke dashboard.
  if (pathname === "/masuk") {
    if (sudahMasuk) {
      return NextResponse.redirect(new URL("/operator", request.url));
    }

    return NextResponse.next();
  }

  // Belum login tapi membuka area operator → ke halaman masuk.
  if (!sudahMasuk) {
    const masuk = new URL("/masuk", request.url);

    return NextResponse.redirect(masuk);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/operator", "/operator/:path*", "/masuk"],
};
