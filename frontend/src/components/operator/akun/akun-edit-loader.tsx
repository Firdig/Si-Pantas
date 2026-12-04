"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AkunForm } from "@/components/operator/akun/akun-form";
import type { OperatorAccount } from "@/lib/operator-account";

type DetailResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorAccount;
};

/**
 * Memuat detail akun dari BFF sebelum menampilkan form edit.
 *
 * Pengambilan data dilakukan di browser karena Route Handler
 * `/api/operator/users/[id]` yang memegang logika refresh token dan penulisan
 * ulang cookie sesi.
 */
export function AkunEditLoader({ id }: { id: string }) {
  const router = useRouter();
  const [account, setAccount] = useState<OperatorAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/operator/users/${encodeURIComponent(id)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/masuk");
          router.refresh();
          return;
        }

        const payload = (await response.json().catch(() => null)) as
          | DetailResponse
          | null;

        if (!response.ok || !payload?.success || !payload.data) {
          throw new Error(payload?.message ?? "Gagal mengambil detail akun.");
        }

        setAccount(payload.data);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Gagal mengambil detail akun.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, router]);

  if (loading) {
    return (
      <div className="mt-4 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
        <p className="text-[13px] font-semibold text-ink">Memuat akun…</p>
      </div>
    );
  }

  if (error || !account) {
    return (
      <div className="mt-4 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
        <p className="text-[15px] font-semibold text-ink">
          Akun tidak dapat ditampilkan
        </p>
        <p className="mx-auto mt-1 max-w-[360px] text-[13px] leading-relaxed text-ink-muted">
          {error ?? "Akun operator tidak ditemukan."}
        </p>
        <Link
          href="/operator/akun"
          className="mt-4 inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          Kembali ke daftar akun
        </Link>
      </div>
    );
  }

  // `key` memastikan form di-reset bila loader yang sama berpindah ke akun
  // lain; state form tidak boleh terbawa antar akun.
  return <AkunForm key={account.id} account={account} />;
}
