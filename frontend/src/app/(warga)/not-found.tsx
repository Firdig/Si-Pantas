import { NotFoundContent } from "@/components/layout/not-found-content";

/**
 * Halaman 404 di dalam route group `(warga)`.
 * Tidak merender `SiteHeader`/`SiteFooter` karena sudah disediakan oleh
 * `src/app/(warga)/layout.tsx`.
 */
export default function WargaNotFound() {
  return <NotFoundContent />;
}
