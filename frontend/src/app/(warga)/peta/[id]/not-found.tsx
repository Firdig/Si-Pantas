import { NotFoundContent } from "@/components/layout/not-found-content";

/**
 * Halaman 404 khusus detail titik sampah (misalnya bila tautan lama dibuka
 * setelah titik dinonaktifkan oleh operator).
 */
export default function DetailTitikNotFound() {
  return (
    <NotFoundContent
      eyebrow="Titik sampah tidak tersedia"
      title="Titik sampah tidak ditemukan atau sudah dinonaktifkan."
      description="Titik pengumpulan yang Anda cari mungkin sudah tidak aktif atau alamatnya berubah. Silakan kembali ke Peta Sampah untuk melihat daftar titik aktif terbaru."
      primaryAction={{ href: "/peta", label: "Lihat Peta Sampah" }}
      secondaryAction={{ href: "/", label: "Kembali ke Beranda" }}
    />
  );
}
