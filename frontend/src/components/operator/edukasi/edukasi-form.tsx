"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  operatorEducationCategories,
  type OperatorEducationItem,
  type OperatorEducationStatus,
} from "@/lib/mock/operator/edukasi";

const inputClass =
  "min-h-[40px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle";

const labelClass = "text-[12px] font-semibold text-ink";

const hintClass = "mt-1 text-[10px] leading-relaxed text-ink-subtle";

/** "19 Okt 2026, 10.00" */
function formatTanggal(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })
    .format(new Date(iso))
    .replace(/\./g, ".");
}

/**
 * Form tambah/ubah materi edukasi dengan pratinjau publik di sebelah kanan.
 * Field mengikuti kontrak backend `POST`/`PATCH /api/v1/operator/education`.
 */
export function EdukasiForm({ item }: { item?: OperatorEducationItem }) {
  const [judul, setJudul] = useState(item?.title ?? "");
  const [kategori, setKategori] = useState(item?.category ?? "");
  const [status, setStatus] = useState<OperatorEducationStatus>(
    item?.status ?? "DRAFT",
  );
  const [isi, setIsi] = useState(item?.content ?? "");
  const [gambar, setGambar] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setNotice(
          "Penyimpanan belum aktif — endpoint operator/education belum terhubung dari frontend.",
        );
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
            <select
              id="kategori-materi"
              value={kategori}
              onChange={(event) => setKategori(event.target.value)}
              className={`mt-1 appearance-none ${inputClass}`}
            >
              <option value="">Pilih kategori</option>
              {operatorEducationCategories.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <p className={hintClass}>
              Kategori utama PRD: pemilahan atau pengurangan.
            </p>
          </div>

          <div className="min-w-0">
            <label htmlFor="status-materi" className={labelClass}>
              Status
            </label>
            <select
              id="status-materi"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as OperatorEducationStatus)
              }
              className={`mt-1 appearance-none ${inputClass}`}
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Dipublikasikan</option>
              <option value="INACTIVE">Nonaktif</option>
            </select>
            <p className={hintClass}>
              Pilihan: Draft, Dipublikasikan, atau Nonaktif.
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
              className={`mt-1 w-full rounded-[8px] border border-line-strong bg-surface px-3 py-2 text-[13px] leading-relaxed text-ink placeholder:text-ink-subtle`}
            />
          </div>

          <fieldset className="min-w-0 rounded-[8px] border border-line-strong p-3 sm:col-span-2">
            <legend className="px-1 text-[12px] font-semibold text-ink">
              Gambar / Poster Digital
            </legend>
            <p className="text-[10px] text-ink-subtle">
              Satu gambar/poster dapat digunakan sebagai media visual materi
              edukasi.
            </p>

            <label
              htmlFor="gambar-materi"
              className="mt-2 inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[8px] border border-brand bg-surface px-3 text-[12px] font-semibold text-brand transition-colors hover:bg-brand-tint"
            >
              Pilih Gambar / Poster
            </label>
            <input
              id="gambar-materi"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) =>
                setGambar(event.target.files?.[0]?.name ?? null)
              }
            />

            {gambar ? (
              <p className="mt-2 truncate text-[10px] text-ink-muted">
                Dipilih: {gambar} · unggah gambar belum tersedia
              </p>
            ) : null}
          </fieldset>

          <div className="min-w-0">
            <span className={labelClass}>Dibuat</span>
            <div className="mt-1 flex min-h-[40px] items-center rounded-[8px] border border-line-strong bg-[#f7f8f6] px-3 text-[12px] font-semibold text-ink">
              {item ? formatTanggal(item.createdAt) : "Otomatis saat disimpan"}
            </div>
          </div>

          <div className="min-w-0">
            <span className={labelClass}>Diperbarui</span>
            <div className="mt-1 flex min-h-[40px] items-center rounded-[8px] border border-line-strong bg-[#f7f8f6] px-3 text-[12px] font-semibold text-ink">
              {item ? formatTanggal(item.updatedAt) : "Otomatis saat disimpan"}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setStatus("DRAFT");
              setNotice("Draft disiapkan — penyimpanan belum aktif.");
            }}
            className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
          >
            Simpan Draft
          </button>

          <button
            type="submit"
            className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-brand bg-brand px-3 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Terbitkan Materi
          </button>

          <button
            type="button"
            onClick={() => {
              setStatus("INACTIVE");
              setNotice("Materi ditandai nonaktif — penyimpanan belum aktif.");
            }}
            className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb]"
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

        {notice ? (
          <p
            role="status"
            className="mt-3 rounded-[8px] bg-operator-amber-soft px-3 py-2 text-[11px] leading-relaxed text-operator-amber"
          >
            {notice}
          </p>
        ) : null}
      </div>

      <section className="rounded-xl border border-line-strong bg-surface p-4 lg:sticky lg:top-4">
        <h2 className="text-[14px] font-bold leading-tight text-ink">
          Pratinjau Publik
        </h2>

        <div className="mt-3 rounded-lg border border-line-strong p-3.5">
          {kategori ? (
            <span className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-semibold leading-none text-brand">
              {kategori}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-[#f1f4f0] px-2.5 py-1 text-[10px] font-semibold leading-none text-ink-subtle">
              Tanpa kategori
            </span>
          )}

          <h3
            className={cn(
              "mt-2 text-[15px] font-bold leading-snug",
              judul ? "text-ink" : "text-ink-subtle",
            )}
          >
            {judul || "Judul materi"}
          </h3>

          <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-ink-muted">
            {isi || "Isi materi akan tampil di sini saat Anda mulai menulis."}
          </p>

          <div className="mt-3 flex h-[92px] items-center justify-center rounded-lg bg-[#f1f3f0]">
            <span className="text-[10px] text-ink-subtle">
              Preview gambar / poster
            </span>
          </div>

          <span className="mt-2 flex min-h-8 items-center justify-center rounded-[8px] border border-line-strong bg-surface text-[11px] font-semibold text-ink">
            Baca Materi
          </span>
        </div>
      </section>
    </form>
  );
}
