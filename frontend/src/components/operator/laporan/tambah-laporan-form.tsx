"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { CreateReportGroupResult } from "@/lib/operator-reports";
import type { OperatorWastePoint } from "@/lib/operator-waste-points";

type WastePointsResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorWastePoint[];
};

type CreateGroupResponse = {
  success?: boolean;
  message?: string;
  data?: CreateReportGroupResult;
};

function pointLabel(point: OperatorWastePoint): string {
  const name = point.name.trim();
  const address = point.address.trim();
  if (!address || address.toLowerCase() === name.toLowerCase()) return name;
  return `${name} - ${address}`;
}

/**
 * Form "Tambah Laporan": memuat titik sampah aktif dari backend, lalu memilih
 * satu atau beberapa titik yang sampahnya penuh.
 *
 * Setiap titik menjadi ID laporan sendiri, tetapi semuanya digabung dalam satu
 * grup pengangkutan — satu tautan WhatsApp untuk seluruh titik.
 */
export function TambahLaporanForm() {
  const router = useRouter();
  const [points, setPoints] = useState<OperatorWastePoint[]>([]);
  const [loadingPoints, setLoadingPoints] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [selected, setSelected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/operator/waste-points?isActive=true&limit=100", {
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
          | WastePointsResponse
          | null;

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.message ?? "Gagal mengambil daftar titik sampah aktif.",
          );
        }

        const nextPoints = payload.data ?? [];
        setPoints(nextPoints);
        // Bersihkan pilihan yang ternyata sudah memiliki laporan aktif.
        const availableIds = new Set(
          nextPoints
            .filter((point) => point.activeReports === 0)
            .map((point) => point.id),
        );
        setSelected((current) => current.filter((id) => availableIds.has(id)));
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Gagal mengambil daftar titik sampah aktif.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPoints(false);
      });

    return () => controller.abort();
  }, [reloadKey, router]);

  const count = selected.length;
  const availableCount = points.filter(
    (point) => point.activeReports === 0,
  ).length;
  const canSubmit = count > 0 && !submitting && !loadingPoints;

  function toggle(id: string) {
    setSubmitError(null);
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function retryLoad() {
    setLoadingPoints(true);
    setLoadError(null);
    setReloadKey((key) => key + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/operator/report-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: selected.map((wastePointId) => ({ wastePointId })),
        }),
      });

      if (response.status === 401) {
        router.replace("/masuk");
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as
        | CreateGroupResponse
        | null;

      if (!response.ok || !payload?.success) {
        setSubmitError(
          payload?.message ??
            "Gagal mengirim laporan. Periksa titik yang dipilih lalu coba lagi.",
        );
        // Bila bentrok laporan aktif (409), segarkan daftar titik agar status
        // terbaru langsung terlihat.
        if (response.status === 409) {
          setReloadKey((key) => key + 1);
        }
        setSubmitting(false);
        return;
      }

      router.push("/operator/laporan");
      router.refresh();
    } catch {
      setSubmitError(
        "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.",
      );
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 max-w-[720px]">
      <div className="rounded-xl bg-[#eaf1fb] px-4 py-3">
        <p className="text-[13px] font-bold leading-snug text-[#1b5e9a]">
          Cara kerja
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[#3d5a75]">
          Contoh: memilih 3 titik akan membuat 3 ID laporan berbeda, tetapi
          ketiganya digabung dalam 1 grup pengangkutan dan hanya 1 pesan
          WhatsApp dikirim ke TPS.
        </p>
      </div>

      {loadingPoints ? (
        <div className="mt-4 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[13px] font-semibold text-ink">
            Memuat daftar titik sampah aktif…
          </p>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fdeceb] px-4 py-3"
        >
          <p className="text-[12px] leading-relaxed text-[#b93b32]">
            {loadError}
          </p>
          <button
            type="button"
            onClick={retryLoad}
            className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb]"
          >
            Coba lagi
          </button>
        </div>
      ) : points.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-ink">
            Belum ada titik sampah aktif
          </p>
          <p className="mx-auto mt-1 max-w-[360px] text-[13px] leading-relaxed text-ink-muted">
            Aktifkan atau tambahkan titik sampah terlebih dahulu sebelum membuat
            laporan.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {points.map((point) => {
            const hasActiveReport = point.activeReports > 0;
            const checked = !hasActiveReport && selected.includes(point.id);

            return (
              <li key={point.id}>
                <label
                  className={cn(
                    "flex min-h-[62px] items-center gap-3 rounded-[10px] border px-4 py-3 transition-colors",
                    hasActiveReport
                      ? "cursor-not-allowed border-line bg-surface-subtle opacity-70"
                      : checked
                        ? "cursor-pointer border-brand bg-[#eef7ef]"
                        : "cursor-pointer border-line-strong bg-surface hover:border-brand-soft hover:bg-brand-tint",
                  )}
                >
                  <input
                    type="checkbox"
                    name="wastePointId"
                    value={point.id}
                    checked={checked}
                    disabled={hasActiveReport || submitting}
                    onChange={() => toggle(point.id)}
                    className="peer sr-only"
                  />

                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] border transition-colors peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
                      checked
                        ? "border-brand bg-brand text-white"
                        : "border-line-strong bg-surface text-transparent",
                    )}
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m5 13 4 4L19 7" />
                    </svg>
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold leading-snug text-ink">
                      {pointLabel(point)}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-ink-muted">
                      {hasActiveReport
                        ? "Masih memiliki laporan aktif yang belum selesai."
                        : "Akan dibuat sebagai satu ID laporan."}
                    </span>
                  </span>

                  {hasActiveReport ? (
                    <span className="shrink-0 rounded-full bg-operator-amber-soft px-2.5 py-1 text-[11px] font-semibold leading-none text-operator-amber">
                      Laporan aktif
                    </span>
                  ) : null}
                </label>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[10px] bg-[#eef7ef] px-4 py-3 text-[12px] font-semibold text-brand-dark">
        <span>{count} titik dipilih</span>
        <Arrow />
        <span>{count} ID laporan</span>
        <Arrow />
        <span>{count > 0 ? 1 : 0} grup pengangkutan</span>
        <Arrow />
        <span>{count > 0 ? 1 : 0} WhatsApp ke TPS</span>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center rounded-[10px] bg-[#b93b32] px-4 text-[13px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#a33129] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Mengirim Laporan…" : "Lapor Sampah Penuh"}
      </button>

      {!loadingPoints && !loadError && points.length > 0 && availableCount === 0 ? (
        <p className="mt-2 text-center text-[11px] text-ink-muted">
          Semua titik sampah aktif saat ini sudah memiliki laporan yang sedang
          berjalan.
        </p>
      ) : !canSubmit && !submitting ? (
        <p className="mt-2 text-center text-[11px] text-ink-muted">
          Pilih minimal satu titik untuk mengirim laporan.
        </p>
      ) : null}

      {submitError ? (
        <p
          role="alert"
          className="mt-3 rounded-[10px] bg-[#fdeceb] px-4 py-2.5 text-[12px] leading-relaxed text-[#b93b32]"
        >
          {submitError}
        </p>
      ) : null}
    </form>
  );
}

function Arrow() {
  return (
    <span aria-hidden="true" className="text-ink-subtle">
      →
    </span>
  );
}
