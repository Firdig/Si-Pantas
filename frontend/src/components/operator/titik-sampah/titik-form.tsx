"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OperatorWastePoint } from "@/lib/operator-waste-points";

type TitikFormProps = {
  /** Kosong berarti mode tambah. */
  point?: OperatorWastePoint;
};

const inputClass =
  "min-h-[42px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle";

const labelClass = "text-[12px] font-semibold text-ink";

type SaveResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorWastePoint;
};

/** Angka kosong/whitespace dianggap null (backend menerima koordinat null). */
function parseCoordinate(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return Number(trimmed);
}

/**
 * Form tambah/ubah titik sampah.
 *
 * Field mengikuti kontrak backend `POST`/`PATCH /api/v1/operator/waste-points`
 * (name, address, description, latitude, longitude, photoUrl, isActive).
 * Penyimpanan lewat BFF `/api/operator/waste-points` agar token tetap httpOnly.
 */
export function TitikForm({ point }: TitikFormProps) {
  const router = useRouter();

  const [name, setName] = useState(point?.name ?? "");
  const [address, setAddress] = useState(point?.address ?? "");
  const [description, setDescription] = useState(point?.description ?? "");
  const [status, setStatus] = useState(
    point?.isActive === false ? "false" : "true",
  );
  const [latitude, setLatitude] = useState(
    point?.latitude !== null && point?.latitude !== undefined
      ? String(point.latitude)
      : "",
  );
  const [longitude, setLongitude] = useState(
    point?.longitude !== null && point?.longitude !== undefined
      ? String(point.longitude)
      : "",
  );
  const [photoUrl, setPhotoUrl] = useState(point?.photoUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function simpan() {
    if (loading) return;

    const nama = name.trim();
    const alamat = address.trim();
    const deskripsi = description.trim();
    const foto = photoUrl.trim();
    const lat = parseCoordinate(latitude);
    const lon = parseCoordinate(longitude);

    if (nama.length < 2) {
      setError("Nama titik minimal 2 karakter.");
      return;
    }

    if (alamat.length < 3) {
      setError("Alamat/lokasi minimal 3 karakter.");
      return;
    }

    if (lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) {
      setError("Latitude harus berupa angka antara -90 dan 90.");
      return;
    }

    if (lon !== null && (Number.isNaN(lon) || lon < -180 || lon > 180)) {
      setError("Longitude harus berupa angka antara -180 dan 180.");
      return;
    }

    if (foto) {
      try {
        new URL(foto);
      } catch {
        setError("URL foto tidak valid. Gunakan tautan lengkap (https://…).");
        return;
      }
    }

    setError(null);
    setLoading(true);

    try {
      const response = await fetch(
        point
          ? `/api/operator/waste-points/${encodeURIComponent(point.id)}`
          : "/api/operator/waste-points",
        {
          method: point ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nama,
            address: alamat,
            description: deskripsi || null,
            latitude: lat,
            longitude: lon,
            photoUrl: foto || null,
            isActive: status === "true",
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
        setError(payload?.message ?? "Gagal menyimpan titik sampah.");
        setLoading(false);
        return;
      }

      router.push("/operator/titik-sampah");
      router.refresh();
    } catch {
      setError(
        "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.",
      );
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void simpan();
        setTimeout(() => {
          setLoading(false)
        }, 1000)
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
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Titik 2 - RT 02"
            required
            minLength={2}
            maxLength={150}
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="status-titik" className={labelClass}>
            Status titik
          </label>
          <select
            id="status-titik"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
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
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="RT 02, RW XI Kelurahan Temas"
            required
            minLength={3}
            maxLength={500}
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="latitude" className={labelClass}>
            Latitude
          </label>
          <input
            id="latitude"
            type="number"
            step="0.0000001"
            min={-90}
            max={90}
            value={latitude}
            onChange={(event) => setLatitude(event.target.value)}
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
            type="number"
            step="0.0000001"
            min={-180}
            max={180}
            value={longitude}
            onChange={(event) => setLongitude(event.target.value)}
            placeholder="112.52xxxx"
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0 sm:col-span-2">
          <label htmlFor="deskripsi" className={labelClass}>
            Deskripsi
          </label>
          <textarea
            id="deskripsi"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
            maxLength={1000}
            placeholder="Titik pengumpulan prioritas untuk warga RT 02."
            className="mt-1 w-full rounded-[8px] border border-line-strong bg-surface px-3 py-2 text-[13px] leading-relaxed text-ink placeholder:text-ink-subtle"
          />
          <p className="mt-1 text-[10px] text-ink-subtle">
            Keterangan singkat lokasi atau prioritas pengumpulan.
          </p>
        </div>

        <fieldset className="min-w-0 rounded-[10px] border border-line-strong p-3 sm:col-span-2">
          <legend className="px-1 text-[12px] font-semibold text-ink">
            Foto titik
          </legend>
          <p className="text-[11px] text-ink-subtle">
            Tempel URL foto publik. Unggah file belum tersedia di backend.
          </p>

          <input
            id="foto-titik"
            type="url"
            value={photoUrl}
            onChange={(event) => setPhotoUrl(event.target.value)}
            placeholder="https://contoh.com/foto-titik.jpg"
            maxLength={500}
            className={`mt-2 ${inputClass}`}
          />

          {photoUrl.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element -- pratinjau URL bebas
            <img
              src={photoUrl.trim()}
              alt="Pratinjau foto titik"
              className="mt-2 h-[120px] w-full rounded-lg object-cover"
            />
          ) : null}
        </fieldset>
      </div>

      <p className="mt-3 text-[11px] text-ink-subtle">
        Tanggal pembaruan akan dicatat otomatis saat data disimpan.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-brand px-4 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
        >
          {loading
            ? "Menyimpan…"
            : point
              ? "Simpan Perubahan"
              : "Simpan Titik"}
        </button>

        <Link
          href="/operator/titik-sampah"
          className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-line-strong bg-surface px-4 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          Batal
        </Link>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-[8px] bg-[#fdeceb] px-3 py-2 text-[12px] leading-relaxed text-[#b93b32]"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}
