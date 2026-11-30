import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { OPERATOR_SESSION_COOKIE } from "@/lib/operator-session";

/**
 * Gerbang tampilan area operator.
 *
 * Hanya memeriksa keberadaan cookie penanda — tidak memvalidasi kredensial.
 * Ini "optimistic check" sesuai anjuran dokumentasi Next.js, bukan solusi
 * otorisasi penuh. Ganti dengan pemeriksaan sesi backend saat sudah tersedia.
 *
 * Catatan Next.js 16: Middleware kini bernama Proxy (`src/proxy.ts`).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sudahMasuk =
    request.cookies.get(OPERATOR_SESSION_COOKIE)?.value === "1";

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
