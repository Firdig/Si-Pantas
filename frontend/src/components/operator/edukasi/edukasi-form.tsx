"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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

/**
 * Form tambah/ubah materi edukasi dengan pratinjau publik di sebelah kanan.
 *
 * Simpan Draft / Terbitkan / Nonaktifkan memanggil BFF
 * `POST /api/operator/education` (baru) atau
 * `PATCH /api/operator/education/[id]` (ubah).
 */
export function EdukasiForm({ item }: { item?: OperatorEducationItem }) {
  const router = useRouter();

  const [judul, setJudul] = useState(item?.title ?? "");
  const [kategori, setKategori] = useState(item?.category ?? "");
  const [status, setStatus] = useState<OperatorEducationStatus>(
    item?.status ?? "DRAFT",
  );
  const [isi, setIsi] = useState(item?.content ?? "");
  const [gambar, setGambar] = useState(item?.imageUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function simpan(nextStatus: OperatorEducationStatus) {
    if (loading) return;

    const title = judul.trim();
    const content = isi.trim();
    const category = kategori.trim();
    const imageUrl = gambar.trim();

    if (title.length < 3) {
      setError("Judul materi minimal 3 karakter.");
      return;
    }

    if (content.length < 10) {
      setError("Isi materi minimal 10 karakter.");
      return;
    }

    if (imageUrl) {
      try {
        new URL(imageUrl);
      } catch {
        setError("URL gambar/poster tidak valid. Gunakan tautan lengkap (https://…).");
        return;
      }
    }

    setError(null);
    setLoading(true);

    try {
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
            imageUrl: imageUrl || null,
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
        setLoading(false);
        return;
      }

      setStatus(payload.data?.status ?? nextStatus);
      router.push("/operator/edukasi");
      router.refresh();
    } catch {
      setError("Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.");
      setLoading(false);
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
            <p className="text-[10px] text-ink-subtle">
              Tempel URL gambar publik. Unggah file belum tersedia di backend.
            </p>

            <input
              id="gambar-materi"
              type="url"
              value={gambar}
              onChange={(event) => setGambar(event.target.value)}
              placeholder="https://contoh.com/poster-materi.jpg"
              className={`mt-2 ${inputClass}`}
            />

            {gambar.trim() ? (
              <div
                role="img"
                aria-label="Pratinjau gambar materi"
                className="mt-2 h-[120px] rounded-lg border border-line bg-[#f1f3f0] bg-cover bg-center"
                style={{ backgroundImage: `url(${gambar.trim()})` }}
              />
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
            {loading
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

          {gambar.trim() ? (
            <div
              role="img"
              aria-label="Pratinjau gambar materi"
              className="mt-3 h-[92px] rounded-lg bg-[#f1f3f0] bg-cover bg-center"
              style={{ backgroundImage: `url(${gambar.trim()})` }}
            />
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
