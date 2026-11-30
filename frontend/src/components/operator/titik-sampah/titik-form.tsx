"use client";

import Link from "next/link";
import { useState } from "react";
import type { OperatorWastePoint } from "@/lib/mock/operator/titik";

type TitikFormProps = {
  /** Kosong berarti mode tambah. */
  point?: OperatorWastePoint;
};

const inputClass =
  "min-h-[42px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle";

const labelClass = "text-[12px] font-semibold text-ink";

/**
 * Form tambah/ubah titik sampah. Field mengikuti kontrak backend
 * `POST`/`PATCH /api/v1/operator/waste-points`.
 */
export function TitikForm({ point }: TitikFormProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setNotice(
          "Penyimpanan belum aktif — endpoint waste-points belum terhubung dari frontend.",
        );
      }}
      className="mt-4 max-w-[900px] rounded-xl border border-line-strong bg-surface p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="nama-titik" className={labelClass}>
            Nama titik
          </label>
          <input
            id="nama-titik"
            name="name"
            defaultValue={point?.name ?? ""}
            placeholder="Titik 2 - RT 02"
            required
            minLength={2}
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="status-titik" className={labelClass}>
            Status titik
          </label>
          <select
            id="status-titik"
            name="isActive"
            defaultValue={point?.isActive === false ? "false" : "true"}
            className={`mt-1 appearance-none ${inputClass}`}
          >
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>
        </div>

        <div className="min-w-0 sm:col-span-2">
          <label htmlFor="alamat" className={labelClass}>
            Alamat / Lokasi
          </label>
          <input
            id="alamat"
            name="address"
            defaultValue={point?.address ?? ""}
            placeholder="RT 02, RW XI Kelurahan Temas"
            required
            minLength={3}
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="latitude" className={labelClass}>
            Latitude
          </label>
          <input
            id="latitude"
            name="latitude"
            type="number"
            step="0.0000001"
            min={-90}
            max={90}
            defaultValue={point?.latitude ?? ""}
            placeholder="-7.87xxxx"
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="longitude" className={labelClass}>
            Longitude
          </label>
          <input
            id="longitude"
            name="longitude"
            type="number"
            step="0.0000001"
            min={-180}
            max={180}
            defaultValue={point?.longitude ?? ""}
            placeholder="112.52xxxx"
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0 sm:col-span-2">
          <label htmlFor="deskripsi" className={labelClass}>
            Deskripsi
          </label>
          <input
            id="deskripsi"
            name="description"
            defaultValue={point?.description ?? ""}
            placeholder="Titik pengumpulan prioritas untuk warga RT 02."
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <fieldset className="min-w-0 rounded-[10px] border border-line-strong p-3 sm:col-span-2">
          <legend className="px-1 text-[12px] font-semibold text-ink">
            Foto titik
          </legend>
          <p className="text-[11px] text-ink-subtle">
            Foto membantu warga mengenali lokasi titik.
          </p>

          <label
            htmlFor="foto-titik"
            className="mt-2 inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
          >
            Pilih Foto
          </label>
          <input
            id="foto-titik"
            name="photo"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) =>
              setPhotoName(event.target.files?.[0]?.name ?? null)
            }
          />

          {photoName ? (
            <p className="mt-2 truncate text-[11px] text-ink-muted">
              Dipilih: {photoName} · unggah foto belum tersedia
            </p>
          ) : null}
        </fieldset>
      </div>

      <p className="mt-3 text-[11px] text-ink-subtle">
        Tanggal pembaruan akan dicatat otomatis saat data disimpan.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-brand px-4 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Simpan Perubahan
        </button>

        <Link
          href="/operator/titik-sampah"
          className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-line-strong bg-surface px-4 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          Batal
        </Link>
      </div>

      {notice ? (
        <p
          role="status"
          className="mt-3 rounded-[8px] bg-operator-amber-soft px-3 py-2 text-[12px] leading-relaxed text-operator-amber"
        >
          {notice}
        </p>
      ) : null}
    </form>
  );
}
