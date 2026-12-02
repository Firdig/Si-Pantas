"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  TitikCard,
  type TitikCardData,
} from "@/components/operator/titik-sampah/titik-card";
import { formatRelativeDay, formatTimeWib } from "@/lib/format";
import type { OperatorWastePoint } from "@/lib/operator-waste-points";

type ListResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorWastePoint[];
};

function toCardData(point: OperatorWastePoint): TitikCardData {
  const day = formatRelativeDay(point.updatedAt, new Date());
  const pakaiJam = day === "hari ini" || day === "kemarin";

  return {
    ...point,
    updatedLabel: `${day.charAt(0).toUpperCase()}${day.slice(1)}${
      pakaiJam ? `, ${formatTimeWib(point.updatedAt)}` : ""
    }`,
  };
}

/**
 * Grid kartu titik sampah.
 *
 * Data diambil dari `GET /api/operator/waste-points` (BFF). Tombol
 * aktif/nonaktif memanggil `PATCH /api/operator/waste-points/[id]` dengan
 * optimistic update; bila gagal, status di layar dikembalikan.
 */
export function TitikGrid() {
  const router = useRouter();
  const [items, setItems] = useState<OperatorWastePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Fetch lewat promise chain: setState hanya terjadi di callback setelah
  // `await`, sehingga tidak memicu render berantai dari dalam efek.
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/operator/waste-points?limit=100", {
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
          | ListResponse
          | null;

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.message ?? "Gagal mengambil daftar titik sampah.",
          );
        }

        setItems(payload.data ?? []);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Gagal mengambil daftar titik sampah.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey, router]);

  const cards = useMemo(() => items.map(toCardData), [items]);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function toggleActive(id: string) {
    if (pendingId) return;

    const target = items.find((item) => item.id === id);
    if (!target) return;

    const next = !target.isActive;
    const previous = items;

    setPendingId(id);
    setError(null);
    setNotice(null);

    // Optimistic: kartu langsung berubah, dikembalikan bila request gagal.
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, isActive: next } : item,
      ),
    );

    try {
      const response = await fetch(
        `/api/operator/waste-points/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: next }),
        },
      );

      if (response.status === 401) {
        router.replace("/masuk");
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string; data?: OperatorWastePoint }
        | null;

      if (!response.ok || !payload?.success || !payload.data) {
        throw new Error(payload?.message ?? "Gagal memperbarui status titik.");
      }

      const updated = payload.data;
      setItems((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
      setNotice(
        `Titik "${updated.name}" ${updated.isActive ? "diaktifkan" : "dinonaktifkan"}.`,
      );
      router.refresh();
    } catch (updateError) {
      setItems(previous);
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Gagal memperbarui status titik.",
      );
    } finally {
      setPendingId(null);
    }
  }

  if (loading) {
    return (
      <div className="mt-4 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
        <p className="text-[13px] font-semibold text-ink">
          Memuat titik sampah…
        </p>
      </div>
    );
  }

  return (
    <>
      {error ? (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fdeceb] px-4 py-3"
        >
          <p className="text-[12px] leading-relaxed text-[#b93b32]">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb]"
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="mt-4 rounded-xl bg-brand-tint px-4 py-3 text-[12px] leading-relaxed text-brand-dark"
        >
          {notice}
        </p>
      ) : null}

      {cards.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-ink">
            Belum ada titik sampah
          </p>
          <p className="mx-auto mt-1 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">
            Tambahkan titik pengumpulan pertama agar warga bisa melihat lokasinya
            di peta.
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((point) => (
            <TitikCard
              key={point.id}
              point={point}
              pending={pendingId === point.id}
              onToggleActive={toggleActive}
            />
          ))}
        </ul>
      )}

      <div className="mt-3 rounded-xl bg-brand-tint px-4 py-3">
        <p className="text-[12px] font-semibold text-brand-dark">
          Status titik
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
          Titik nonaktif tidak lagi muncul di peta dan pilihan laporan warga,
          tetapi riwayat laporannya tetap tersimpan.
        </p>
      </div>
    </>
  );
}
