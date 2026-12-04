"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Tombol "Keluar" pada sidebar operator.
 *
 * Memanggil `POST /api/auth/logout`: Route Handler mencabut refresh token di
 * backend lalu menghapus cookie sesi httpOnly. Cookie tidak lagi bisa dihapus
 * langsung dari browser seperti versi statis sebelumnya.
 */
export function LogoutButton({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;

    setLoading(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Tetap arahkan ke halaman masuk; request berikutnya akan mencoba ulang
      // pemeriksaan sesi di server.
    } finally {
      onDone?.();
      router.replace("/masuk");
      router.refresh();
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="mt-4 inline-flex min-h-[42px] items-center text-[14px] font-semibold text-white underline-offset-4 hover:underline disabled:cursor-wait disabled:opacity-70"
    >
      {loading ? "Keluar…" : "Keluar"}
    </button>
  );
}
