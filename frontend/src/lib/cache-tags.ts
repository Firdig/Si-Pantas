/**
 * Tag cache data publik. Dipakai oleh modul pembaca data (`src/lib/*.ts`)
 * dan oleh Route Handler operator setelah create/update agar perubahan
 * langsung terlihat di halaman warga.
 */

/** Halaman Edukasi warga. */
export const EDUKASI_CACHE_TAG = "edukasi";

/** Halaman Peta Titik Sampah warga (daftar + detail). */
export const PETA_TITIK_CACHE_TAG = "peta-titik-sampah";

/** Ringkasan Beranda warga (jumlah titik aktif). */
export const BERANDA_WARGA_CACHE_TAG = "beranda-warga";

/** Halaman Cek Status warga (memuat daftar titik untuk label lokasi). */
export const STATUS_LAPORAN_CACHE_TAG = "status-laporan";
