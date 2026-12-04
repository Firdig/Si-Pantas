"use client";

import {
  type ChangeEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import type { OperatorWastePoint } from "@/lib/operator-waste-points";
import { wastePointLabel } from "@/lib/status";

type PointsResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorWastePoint[];
};

type CreateResponse = {
  success?: boolean;
  message?: string;
};

type UploadResponse = {
  success?: boolean;
  message?: string;
  data?: {
    storageKey?: string;
    imageUrl?: string;
    filename?: string;
  };
};

type DraftPhoto = {
  id: string;
  file: File;
  /** `null` sementara saat Activity menyembunyikan form; dibuat ulang saat tampil. */
  previewUrl: string | null;
};

const MAX_PHOTOS_PER_POINT = 5;
const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_PHOTO_SIZE_BYTES = 3 * 1024 * 1024;

function pointLabel(point: OperatorWastePoint): string {
  return wastePointLabel({ name: point.name, address: point.address });
}

/**
 * Form "Tambah Laporan": pilih satu atau beberapa titik yang sampahnya penuh.
 *
 * Setiap titik menjadi ID laporan sendiri, tetapi semuanya digabung dalam satu
 * grup pengangkutan — satu tautan WhatsApp untuk seluruh titik. Foto bersifat
 * opsional (maks. 5 per titik): file diunggah lewat
 * `POST /api/operator/uploads/reports` saat submit, lalu `storageKey`-nya
 * dikirim sebagai `photoKeys` pada pembuatan grup.
 *
 * Titik yang masih punya laporan aktif (PENDING/IN_PROGRESS) dinonaktifkan agar
 * backend tidak menolak dengan 409.
 */
export function TambahLaporanForm() {
  const router = useRouter();
  const previewUrlsRef = useRef(new Set<string>());
  const [points, setPoints] = useState<OperatorWastePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [photos, setPhotos] = useState<Record<string, DraftPhoto[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState("Mengirim laporan…");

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
          | PointsResponse
          | null;

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.message ?? "Gagal mengambil daftar titik sampah.",
          );
        }

        setPoints(payload.data ?? []);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;

        setLoadError(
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

  // Activity menjalankan effect cleanup saat rute disembunyikan. Hentikan blob
  // URL agar tidak bocor, lalu tandai pratinjau perlu dibuat ulang saat form
  // tampil kembali. Refs tidak ikut dibersihkan oleh Activity.
  useLayoutEffect(() => {
    const urls = previewUrlsRef.current;

    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();

      setPhotos((current) => {
        let changed = false;
        const next: Record<string, DraftPhoto[]> = {};

        for (const [pointId, list] of Object.entries(current)) {
          next[pointId] = list.map((photo) => {
            if (!photo.previewUrl) return photo;

            changed = true;
            return { ...photo, previewUrl: null };
          });
        }

        return changed ? next : current;
      });
    };
  }, []);

  // Lengkapi kembali blob URL yang dihentikan saat rute disembunyikan.
  useEffect(() => {
    const createdById = new Map<string, string>();

    for (const list of Object.values(photos)) {
      for (const photo of list) {
        if (photo.previewUrl) continue;

        const previewUrl = URL.createObjectURL(photo.file);
        previewUrlsRef.current.add(previewUrl);
        createdById.set(photo.id, previewUrl);
      }
    }

    if (createdById.size === 0) return;

    // queueMicrotask menjaga setState tidak dipanggil sinkron di dalam effect
    // (aturan react-hooks/set-state-in-effect).
    queueMicrotask(() => {
      setPhotos((current) => {
        let changed = false;
        const next: Record<string, DraftPhoto[]> = {};

        for (const [pointId, list] of Object.entries(current)) {
          next[pointId] = list.map((photo) => {
            const previewUrl = createdById.get(photo.id);
            if (!previewUrl || photo.previewUrl) return photo;

            changed = true;
            return { ...photo, previewUrl };
          });
        }

        return changed ? next : current;
      });
    });
  }, [photos]);

  const available = points.filter((point) => point.activeReports === 0);
  const count = selected.length;

  function toggle(id: string) {
    const point = points.find((item) => item.id === id);
    if (!point || point.activeReports > 0) return;

    setError(null);
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function addPhotos(
    point: OperatorWastePoint,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (files.length === 0) return;

    const existing = photos[point.id] ?? [];
    const room = MAX_PHOTOS_PER_POINT - existing.length;

    if (room <= 0) {
      setError(`Maksimal ${MAX_PHOTOS_PER_POINT} foto per titik.`);
      return;
    }

    const accepted: DraftPhoto[] = [];
    let problem: string | null = null;

    for (const file of files.slice(0, room)) {
      if (!ALLOWED_PHOTO_TYPES.has(file.type)) {
        problem = `Format ${file.name} tidak didukung. Gunakan JPG, PNG, atau WebP.`;
        continue;
      }

      if (file.size > MAX_PHOTO_SIZE_BYTES) {
        problem = `${file.name} terlalu besar. Maksimal 3 MB per foto.`;
        continue;
      }

      accepted.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: null,
      });
    }

    if (files.length > room) {
      problem = `Hanya ${room} foto lagi yang bisa ditambahkan. Maksimal ${MAX_PHOTOS_PER_POINT} foto per titik.`;
    }

    if (accepted.length > 0) {
      setPhotos((current) => ({
        ...current,
        [point.id]: [...(current[point.id] ?? []), ...accepted],
      }));
    }

    setError(problem);
  }

  function removePhoto(pointId: string, photoId: string) {
    const target = (photos[pointId] ?? []).find(
      (photo) => photo.id === photoId,
    );

    if (target?.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
      previewUrlsRef.current.delete(target.previewUrl);
    }

    setPhotos((current) => ({
      ...current,
      [pointId]: (current[pointId] ?? []).filter(
        (photo) => photo.id !== photoId,
      ),
    }));
    setError(null);
  }

  function clearPhotos() {
    for (const url of previewUrlsRef.current) URL.revokeObjectURL(url);
    previewUrlsRef.current.clear();
    setPhotos({});
  }

  async function submit() {
    if (submitting) return;

    if (selected.length === 0) {
      setError("Pilih minimal satu titik untuk mengirim laporan.");
      return;
    }

    setError(null);
    setSubmitting(true);
    setStatusText("Menyiapkan laporan…");

    try {
      const totalPhotos = selected.reduce(
        (total, pointId) => total + (photos[pointId]?.length ?? 0),
        0,
      );
      let uploadedPhotos = 0;
      const items: Array<{ wastePointId: string; photoKeys?: string[] }> = [];

      for (const pointId of selected) {
        const photoKeys: string[] = [];

        for (const photo of photos[pointId] ?? []) {
          uploadedPhotos += 1;
          setStatusText(
            totalPhotos > 0
              ? `Mengunggah foto ${uploadedPhotos}/${totalPhotos}…`
              : "Menyimpan laporan…",
          );

          const formData = new FormData();
          formData.append("image", photo.file);

          const uploadResponse = await fetch(
            "/api/operator/uploads/reports",
            {
              method: "POST",
              body: formData,
            },
          );

          if (uploadResponse.status === 401) {
            router.replace("/masuk");
            router.refresh();
            return;
          }

          const uploadPayload = (await uploadResponse.json().catch(() => null)) as
            | UploadResponse
            | null;
          const storageKey =
            uploadPayload?.data?.storageKey ?? uploadPayload?.data?.imageUrl;

          if (!uploadResponse.ok || !uploadPayload?.success || !storageKey) {
            throw new Error(
              uploadPayload?.message ?? "Gagal mengunggah foto laporan.",
            );
          }

          photoKeys.push(storageKey);
        }

        items.push(
          photoKeys.length > 0
            ? { wastePointId: pointId, photoKeys }
            : { wastePointId: pointId },
        );
      }

      setStatusText("Menyimpan laporan…");

      const response = await fetch("/api/operator/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      if (response.status === 401) {
        router.replace("/masuk");
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as
        | CreateResponse
        | null;

      if (!response.ok || !payload?.success) {
        setError(payload?.message ?? "Gagal mengirim laporan sampah.");
        return;
      }

      // Reset state sebelum pindah halaman; Cache Components mempertahankan
      // state route ini lewat <Activity>.
      setSelected([]);
      clearPhotos();
      setStatusText("Mengirim laporan…");
      router.push("/operator/laporan");
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof TypeError
          ? "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi."
          : submitError instanceof Error
            ? submitError.message
            : "Gagal mengirim laporan sampah.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="mt-4 max-w-[720px]"
    >
      <div className="rounded-xl bg-[#eaf1fb] px-4 py-3">
        <p className="text-[13px] font-bold leading-snug text-[#1b5e9a]">
          Cara kerja
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[#3d5a75]">
          Contoh: memilih 3 titik akan membuat 3 ID laporan berbeda, tetapi
          ketiganya digabung dalam 1 grup pengangkutan dan hanya 1 pesan
          WhatsApp dikirim ke TPS. Foto boleh ditambahkan per titik sebagai
          bukti laporan.
        </p>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fdeceb] px-4 py-3"
        >
          <p className="text-[12px] leading-relaxed text-[#b93b32]">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadError(null);
              setReloadKey((key) => key + 1);
            }}
            className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb]"
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="mt-4 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[13px] font-semibold text-ink">
            Memuat titik sampah…
          </p>
        </div>
      ) : points.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-ink">
            Belum ada titik sampah aktif
          </p>
          <p className="mx-auto mt-1 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">
            Tambahkan titik sampah terlebih dahulu melalui halaman Titik
            Sampah.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-4 space-y-2.5">
            {points.map((point) => {
              const checked = selected.includes(point.id);
              const blocked = point.activeReports > 0;
              const pointPhotos = photos[point.id] ?? [];
              const photoInputId = `report-photo-${point.id}`;

              return (
                <li key={point.id}>
                  <label
                    className={cn(
                      "flex min-h-[62px] items-center gap-3 rounded-[10px] border px-4 py-3 transition-colors",
                      blocked
                        ? "cursor-not-allowed border-line bg-[#f7f8f6] opacity-80"
                        : "cursor-pointer",
                      !blocked && checked
                        ? "border-brand bg-[#eef7ef]"
                        : !blocked
                          ? "border-line-strong bg-surface hover:border-brand-soft hover:bg-brand-tint"
                          : null,
                    )}
                  >
                    <input
                      type="checkbox"
                      name="wastePointId"
                      value={point.id}
                      checked={checked}
                      disabled={blocked}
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
                        blocked && "border-line text-transparent",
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
                      <span className="mt-0.5 block text-[11px] leading-none text-ink-muted">
                        {blocked
                          ? `${point.activeReports} laporan aktif — selesaikan dulu sebelum melapor lagi.`
                          : "Akan dibuat sebagai satu ID laporan."}
                      </span>
                    </span>

                    {blocked ? (
                      <span className="shrink-0 rounded-full bg-operator-amber-soft px-2.5 py-1 text-[10px] font-semibold leading-none text-operator-amber">
                        Laporan aktif
                      </span>
                    ) : null}
                  </label>

                  {checked ? (
                    <div
                      className={cn(
                        "mt-2 rounded-[10px] border border-dashed border-line-strong bg-[#fbfcfa] px-3 py-2.5",
                        submitting && "pointer-events-none opacity-60",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-ink">
                          Foto laporan{" "}
                          <span className="font-normal text-ink-subtle">
                            (opsional, maks. {MAX_PHOTOS_PER_POINT})
                          </span>
                        </p>
                        <span className="text-[10px] tabular-nums text-ink-subtle">
                          {pointPhotos.length}/{MAX_PHOTOS_PER_POINT}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {pointPhotos.map((photo) => (
                          <div key={photo.id} className="relative">
                            {photo.previewUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element -- Pratinjau file lokal (blob:) sebelum diunggah
                              <img
                                src={photo.previewUrl}
                                alt={`Pratinjau ${photo.file.name}`}
                                className="size-16 rounded-[8px] border border-line object-cover"
                              />
                            ) : (
                              <span className="flex size-16 items-center justify-center rounded-[8px] border border-line bg-[#f1f3f0] text-[10px] text-ink-subtle">
                                Foto
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => removePhoto(point.id, photo.id)}
                              disabled={submitting}
                              aria-label={`Hapus ${photo.file.name}`}
                              className="absolute -right-1.5 -top-1.5 inline-flex size-5 items-center justify-center rounded-full border border-line-strong bg-surface text-[11px] font-bold leading-none text-[#b93b32] shadow-sm transition-colors hover:bg-[#fdeceb] disabled:opacity-50"
                            >
                              ×
                            </button>
                          </div>
                        ))}

                        {pointPhotos.length < MAX_PHOTOS_PER_POINT ? (
                          <>
                            <input
                              id={photoInputId}
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              multiple
                              disabled={submitting}
                              onChange={(event) => addPhotos(point, event)}
                              className="sr-only"
                            />
                            <label
                              htmlFor={photoInputId}
                              className="inline-flex min-h-16 w-20 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[8px] border border-dashed border-line-strong bg-surface text-[10px] font-semibold text-brand transition-colors hover:border-brand hover:bg-brand-tint"
                            >
                              <span
                                aria-hidden="true"
                                className="text-[16px] leading-none"
                              >
                                +
                              </span>
                              Tambah foto
                            </label>
                          </>
                        ) : null}
                      </div>

                      <p className="mt-1.5 text-[10px] leading-relaxed text-ink-subtle">
                        JPG/PNG/WebP, maks. 3 MB per foto. Foto diunggah saat
                        laporan dikirim.
                      </p>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {available.length === 0 ? (
            <p className="mt-3 rounded-[10px] bg-operator-amber-soft px-4 py-3 text-[12px] leading-relaxed text-operator-amber">
              Semua titik aktif sedang memiliki laporan yang belum selesai.
              Selesaikan laporan tersebut terlebih dahulu.
            </p>
          ) : null}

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
            disabled={count === 0 || submitting}
            className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center rounded-[10px] bg-[#b93b32] px-4 text-[13px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#a33129] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? statusText : "Lapor Sampah Penuh"}
          </button>

          {count === 0 ? (
            <p className="mt-2 text-center text-[11px] text-ink-muted">
              Pilih minimal satu titik untuk mengirim laporan.
            </p>
          ) : null}
        </>
      )}

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-[10px] bg-[#fdeceb] px-4 py-2.5 text-[12px] leading-relaxed text-[#b93b32]"
        >
          {error}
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
