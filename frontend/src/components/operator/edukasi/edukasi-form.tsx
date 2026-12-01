"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type ChangeEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/cn";
import { formatDateTimeShort } from "@/lib/format";
import {
  operatorEducationCategorySuggestions,
  type OperatorEducationItem,
  type OperatorEducationStatus,
} from "@/lib/operator-education";
import { operatorEducationStatusDisplay } from "@/lib/status";

const inputClass =
  "min-h-[40px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle";

const labelClass = "text-[12px] font-semibold text-ink";

const hintClass = "mt-1 text-[10px] leading-relaxed text-ink-subtle";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const statusToneClass: Record<OperatorEducationStatus, string> = {
  PUBLISHED: "bg-brand-soft text-brand",
  DRAFT: "bg-operator-amber-soft text-operator-amber",
  INACTIVE: "bg-[#fdeceb] text-[#b93b32]",
};

type SaveResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorEducationItem;
};

type UploadResponse = {
  success?: boolean;
  message?: string;
  data?: {
    imageUrl: string;
    filename: string;
    mimeType: string;
    size: number;
  };
};

type SavingStage = null | "uploading" | "saving";

/**
 * Form tambah/ubah materi edukasi dengan pratinjau publik di sebelah kanan.
 *
 * Jika operator memilih file gambar baru, file diunggah terlebih dahulu lewat
 * `POST /api/operator/uploads/education` saat tombol simpan ditekan, lalu
 * materi disimpan lewat `POST /api/operator/education` (baru) atau
 * `PATCH /api/operator/education/[id]` (ubah).
 */
export function EdukasiForm({
  item,
  onSaved,
}: {
  item?: OperatorEducationItem;
  onSaved?: (savedItem: OperatorEducationItem) => void;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const localPreviewRef = useRef<string | null>(null);
  const shouldResetOnHideRef = useRef(false);
  const pendingSavedItemRef = useRef<OperatorEducationItem | null>(null);
  const onSavedRef = useRef(onSaved);

  const [judul, setJudul] = useState(item?.title ?? "");
  const [kategori, setKategori] = useState(item?.category ?? "");
  const [status, setStatus] = useState<OperatorEducationStatus>(
    item?.status ?? "DRAFT",
  );
  const [isi, setIsi] = useState(item?.content ?? "");
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(
    item?.imageUrl ?? null,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingStage, setSavingStage] = useState<SavingStage>(null);

  const loading = savingStage !== null;
  const previewUrl = localPreviewUrl ?? existingImageUrl;

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  function replaceLocalPreview(nextUrl: string | null) {
    if (localPreviewRef.current) {
      URL.revokeObjectURL(localPreviewRef.current);
    }
    localPreviewRef.current = nextUrl;
    setLocalPreviewUrl(nextUrl);
  }

  // Next.js 16 (cacheComponents) menyembunyikan rute lewat React <Activity>
  // alih-alih unmount. Reset savingStage saat rute disembunyikan agar tombol
  // tidak pernah stuck disabled, dan bersihkan form buat baru setelah submit.
  useLayoutEffect(() => {
    const fileInput = fileInputRef.current;

    return () => {
      setSavingStage(null);

      if (shouldResetOnHideRef.current) {
        shouldResetOnHideRef.current = false;
        setJudul("");
        setKategori("");
        setStatus("DRAFT");
        setIsi("");
        setExistingImageUrl(null);
        setSelectedFile(null);
        setError(null);
        if (localPreviewRef.current) {
          URL.revokeObjectURL(localPreviewRef.current);
          localPreviewRef.current = null;
        }
        setLocalPreviewUrl(null);
        if (fileInput) {
          fileInput.value = "";
        }
      }

      if (pendingSavedItemRef.current) {
        const savedItem = pendingSavedItemRef.current;
        pendingSavedItemRef.current = null;
        onSavedRef.current?.(savedItem);
      }
    };
  }, []);

  // Jaga pratinjau file lokal tetap valid saat komponen disembunyikan dan
  // ditampilkan kembali oleh React <Activity> (mis. pindah menu saat draft).
  useEffect(() => {
    if (!selectedFile) return;

    if (!localPreviewRef.current) {
      const recreatedUrl = URL.createObjectURL(selectedFile);
      localPreviewRef.current = recreatedUrl;
      queueMicrotask(() => {
        if (localPreviewRef.current === recreatedUrl) {
          setLocalPreviewUrl(recreatedUrl);
        }
      });
    }

    return () => {
      if (localPreviewRef.current) {
        URL.revokeObjectURL(localPreviewRef.current);
        localPreviewRef.current = null;
      }
    };
  }, [selectedFile]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError("Format gambar tidak didukung. Pilih file JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError("Ukuran gambar terlalu besar. Maksimal 3 MB.");
      event.target.value = "";
      return;
    }

    setError(null);
    setSelectedFile(file);
    replaceLocalPreview(URL.createObjectURL(file));
  }

  function handleRemoveImage() {
    setSelectedFile(null);
    setExistingImageUrl(null);
    replaceLocalPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function simpan(nextStatus: OperatorEducationStatus) {
    if (loading) return;

    const title = judul.trim();
    const content = isi.trim();
    const category = kategori.trim();

    if (title.length < 3) {
      setError("Judul materi minimal 3 karakter.");
      return;
    }

    if (content.length < 10) {
      setError("Isi materi minimal 10 karakter.");
      return;
    }

    setError(null);

    try {
      let imageUrl: string | null = existingImageUrl;

      if (selectedFile) {
        setSavingStage("uploading");
        const formData = new FormData();
        formData.append("image", selectedFile);

        const uploadResponse = await fetch("/api/operator/uploads/education", {
          method: "POST",
          body: formData,
        });

        if (uploadResponse.status === 401) {
          router.replace("/masuk");
          router.refresh();
          return;
        }

        const uploadPayload = (await uploadResponse.json().catch(() => null)) as
          | UploadResponse
          | null;

        if (
          !uploadResponse.ok ||
          !uploadPayload?.success ||
          !uploadPayload.data?.imageUrl
        ) {
          setError(
            uploadPayload?.message ??
            "Gagal mengunggah gambar. Periksa file lalu coba lagi.",
          );
          setSavingStage(null);
          return;
        }

        imageUrl = uploadPayload.data.imageUrl;
        setExistingImageUrl(imageUrl);
        setSelectedFile(null);
        replaceLocalPreview(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }

      setSavingStage("saving");

      const response = await fetch(
        item
          ? `/api/operator/education/${encodeURIComponent(item.id)}`
          : "/api/operator/education",
        {
          method: item ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            content,
            category: category || null,
            imageUrl,
            status: nextStatus,
          }),
        },
      );

      if (response.status === 401) {
        router.replace("/masuk");
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as
        | SaveResponse
        | null;

      if (!response.ok || !payload?.success) {
        setError(payload?.message ?? "Gagal menyimpan materi edukasi.");
        setSavingStage(null);
        return;
      }

      setStatus(payload.data?.status ?? nextStatus);
      if (item) {
        if (payload.data) {
          pendingSavedItemRef.current = payload.data;
        }
      } else {
        shouldResetOnHideRef.current = true;
      }
      router.push("/operator/edukasi");
      router.refresh();
    } catch {
      setError("Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.");
      setSavingStage(null);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void simpan("PUBLISHED");
      }}
      className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"
    >
      <div className="rounded-xl border border-line-strong bg-surface p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="judul-materi" className={labelClass}>
              Judul materi
            </label>
            <input
              id="judul-materi"
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              placeholder="Cara Memilah Sampah Organik"
              className={`mt-1 ${inputClass}`}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="kategori-materi" className={labelClass}>
              Kategori
            </label>
            <input
              id="kategori-materi"
              list="kategori-materi-saran"
              value={kategori}
              onChange={(event) => setKategori(event.target.value)}
              placeholder="Pemilahan Sampah"
              className={`mt-1 ${inputClass}`}
            />
            <datalist id="kategori-materi-saran">
              {operatorEducationCategorySuggestions.map((value) => (
                <option key={value} value={value} />
              ))}
            </datalist>
            <p className={hintClass}>
              Bebas diisi; saran kategori mengikuti materi yang sudah ada.
            </p>
          </div>

          <div className="min-w-0">
            <span className={labelClass}>Status saat ini</span>
            <div className="mt-1 flex min-h-[40px] items-center rounded-[8px] border border-line-strong bg-[#f7f8f6] px-3">
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
                  statusToneClass[status],
                )}
              >
                {operatorEducationStatusDisplay[status].label}
              </span>
            </div>
            <p className={hintClass}>
              Gunakan tombol simpan di bawah untuk mengubah status.
            </p>
          </div>

          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="isi-materi" className={labelClass}>
              Isi materi
            </label>
            <textarea
              id="isi-materi"
              value={isi}
              onChange={(event) => setIsi(event.target.value)}
              rows={5}
              placeholder="Sampah organik adalah sampah yang mudah terurai, seperti sisa makanan, daun, dan kulit buah…"
              className="mt-1 w-full rounded-[8px] border border-line-strong bg-surface px-3 py-2 text-[13px] leading-relaxed text-ink placeholder:text-ink-subtle"
            />
          </div>

          <fieldset className="min-w-0 rounded-[8px] border border-line-strong p-3 sm:col-span-2">
            <legend className="px-1 text-[12px] font-semibold text-ink">
              Gambar / Poster Digital
            </legend>
            <p className="text-[10px] leading-relaxed text-ink-subtle">
              Unggah gambar berformat JPG, PNG, atau WebP (maks. 3 MB).
              Opsional.
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <label
                htmlFor="gambar-materi"
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand",
                  loading && "pointer-events-none opacity-60",
                )}
              >
                {previewUrl ? "Ganti Gambar" : "Pilih Gambar"}
              </label>

              {previewUrl ? (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleRemoveImage}
                  className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb] disabled:cursor-wait disabled:opacity-60"
                >
                  Hapus Gambar
                </button>
              ) : null}

              <input
                ref={fileInputRef}
                id="gambar-materi"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={loading}
                onChange={handleFileChange}
                className="sr-only"
              />
            </div>

            {selectedFile ? (
              <p className="mt-2 truncate text-[11px] text-ink-muted">
                Dipilih: {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </p>
            ) : existingImageUrl ? (
              <p className="mt-2 truncate text-[11px] text-ink-muted">
                Menggunakan gambar tersimpan. Pilih file baru untuk mengganti.
              </p>
            ) : null}

            {previewUrl ? (
              <div className="mt-2 flex justify-center rounded-lg bg-[#f7f8f6] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- Pratinjau file lokal (blob:) atau unggahan backend mengikuti rasio asli */}
                <img
                  src={previewUrl}
                  alt="Pratinjau gambar materi"
                  className="block h-auto max-h-[420px] w-auto max-w-full rounded-lg border border-line bg-[#f1f3f0]"
                />
              </div>
            ) : null}
          </fieldset>

          <div className="min-w-0">
            <span className={labelClass}>Dibuat</span>
            <div className="mt-1 flex min-h-[40px] items-center rounded-[8px] border border-line-strong bg-[#f7f8f6] px-3 text-[12px] font-semibold text-ink">
              {item ? formatDateTimeShort(item.createdAt) : "Otomatis saat disimpan"}
            </div>
          </div>

          <div className="min-w-0">
            <span className={labelClass}>Diperbarui</span>
            <div className="mt-1 flex min-h-[40px] items-center rounded-[8px] border border-line-strong bg-[#f7f8f6] px-3 text-[12px] font-semibold text-ink">
              {item ? formatDateTimeShort(item.updatedAt) : "Otomatis saat disimpan"}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void simpan("DRAFT")}
            className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand disabled:cursor-wait disabled:opacity-60"
          >
            Simpan Draft
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-brand bg-brand px-3 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
          >
            {savingStage === "uploading"
              ? "Mengunggah gambar…"
              : savingStage === "saving"
                ? "Menyimpan…"
                : item
                  ? "Simpan & Terbitkan"
                  : "Terbitkan Materi"}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => void simpan("INACTIVE")}
            className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb] disabled:cursor-wait disabled:opacity-60"
          >
            Nonaktifkan
          </button>

          <Link
            href="/operator/edukasi"
            className="ml-auto text-[12px] font-semibold text-ink-subtle hover:text-brand hover:underline"
          >
            Batal
          </Link>
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-3 rounded-[8px] bg-[#fdeceb] px-3 py-2 text-[11px] leading-relaxed text-[#b93b32]"
          >
            {error}
          </p>
        ) : null}
      </div>

      <section className="rounded-xl border border-line-strong bg-surface p-4 lg:sticky lg:top-4">
        <h2 className="text-[14px] font-bold leading-tight text-ink">
          Pratinjau Publik
        </h2>

        <div className="mt-3 rounded-lg border border-line-strong p-3.5">
          {kategori.trim() ? (
            <span className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold leading-none text-brand">
              {kategori.trim()}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-[#f1f4f0] px-2.5 py-1 text-[10px] font-semibold leading-none text-ink-subtle">
              Tanpa kategori
            </span>
          )}

          <h3
            className={cn(
              "mt-2 text-[15px] font-bold leading-snug",
              judul.trim() ? "text-ink" : "text-ink-subtle",
            )}
          >
            {judul.trim() || "Judul materi"}
          </h3>

          <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-ink-muted">
            {isi.trim() || "Isi materi akan tampil di sini saat Anda mulai menulis."}
          </p>

          {previewUrl ? (
            <div className="mt-3 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- Pratinjau file lokal (blob:) atau unggahan backend mengikuti rasio asli */}
              <img
                src={previewUrl}
                alt="Pratinjau gambar materi"
                className="block h-auto max-h-[360px] w-auto max-w-full rounded-lg border border-line bg-[#f1f3f0]"
              />
            </div>
          ) : (
            <div className="mt-3 flex h-[92px] items-center justify-center rounded-lg bg-[#f1f3f0]">
              <span className="text-[10px] text-ink-subtle">
                Preview gambar / poster
              </span>
            </div>
          )}

          <span className="mt-2 flex min-h-8 items-center justify-center rounded-[8px] border border-line-strong bg-surface text-[11px] font-semibold text-ink">
            Baca Materi
          </span>
        </div>
      </section>
    </form>
  );
}
