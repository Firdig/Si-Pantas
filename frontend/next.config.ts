import type { NextConfig } from "next";

const backendApiBaseUrl = (
  process.env.API_BASE_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");
const backendOrigin = new URL(backendApiBaseUrl).origin;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Izinkan akses dev lewat terowongan ngrok (dipakai untuk cek dari HP).
  // Domain ngrok gratis berubah setiap sesi, jadi pakai wildcard.
  allowedDevOrigins: ["*.ngrok-free.dev", "*.ngrok-free.app", "*.ngrok.io"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // /kontak isinya sama dengan /bantuan, jadi disatukan. 307 (sementara)
  // dipakai agar mudah diubah lagi tanpa terlanjur tersimpan di cache browser.
  async redirects() {
    return [
      {
        source: "/kontak",
        destination: "/bantuan",
        permanent: false,
      },
    ];
  },
  // Teruskan aset unggahan (/uploads/*) ke backend agar gambar tetap tampil
  // baik lewat localhost maupun terowongan ngrok tanpa membocorkan host internal.
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${backendOrigin}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
