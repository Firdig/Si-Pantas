"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EdukasiForm } from "@/components/operator/edukasi/edukasi-form";
import type { OperatorEducationItem } from "@/lib/operator-education";

type DetailResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorEducationItem;
};

/**
 * Memuat detail materi dari BFF sebelum menampilkan form edit.
 *
 * Pengambilan data dilakukan di browser, bukan di Server Component, karena
 * Route Handler `/api/operator/education/[id]` yang memegang logika refresh
 * token dan penulisan ulang cookie sesi.
 */
export function EdukasiEditLoader({ id }: { id: string }) {
  const router = useRouter();
  const [item, setItem] = useState<OperatorEducationItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let aktif = true;

    async function muat() {
      try {
        const response = await fetch(
          `/api/operator/education/${encodeURIComponent(id)}`,
          { cache: "no-store" },
        );

        if (response.status === 401) {
          router.replace("/masuk");
          router.refresh();
          return;
        }

        const payload = (await response.json().catch(() => null)) as
          | DetailResponse
          | null;

        if (!aktif) return;

        if (!response.ok || !payload?.success || !payload.data) {
          setError(
            payload?.message ?? "Gagal mengambil detail materi edukasi.",
          );
          return;
        }

        setError(null);
        setItem(payload.data);
      } catch {
        if (aktif) {
          setError(
            "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.",
          );
        }
      } finally {
        if (aktif) setLoading(false);
      }
    }

    void muat();

    return () => {
      aktif = false;
    };
  }, [id, router]);

  if (loading) {
    return (
      <div className="mt-4 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
        <p className="text-[13px] font-semibold text-ink">Memuat materi…</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mt-4 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
        <p className="text-[15px] font-semibold text-ink">
          Materi tidak dapat ditampilkan
        </p>
        <p className="mx-auto mt-1 max-w-[360px] text-[13px] leading-relaxed text-ink-muted">
          {error ?? "Materi tidak ditemukan."}
        </p>
        <Link
          href="/operator/edukasi"
          className="mt-4 inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          Kembali ke daftar materi
        </Link>
      </div>
    );
  }

  return (
    <EdukasiForm
      key={`${item.id}:${item.updatedAt}:${item.status}`}
      item={item}
      onSaved={setItem}
    />
  );
}
