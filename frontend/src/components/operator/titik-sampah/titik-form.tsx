"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { OperatorWastePoint } from "@/lib/operator-waste-points";

type TitikFormProps = {
  /** Kosong berarti mode tambah. */
  point?: OperatorWastePoint;
};

const inputClass =
  "min-h-[42px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle";

const labelClass = "text-[12px] font-semibold text-ink";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type SaveResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorWastePoint;
};

type UploadResponse = {
  success?: boolean;
  message?: string;
  data?: {
    photoUrl?: string;
    imageUrl?: string;
    filename: string;
    mimeType: string;
    size: number;
  };
};

type SavingStage = null | "uploading" | "saving";

/** Angka kosong/whitespace dianggap null (backend menerima koordinat null). */
function parseCoordinate(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return Number(trimmed);
}

/**
 * Form tambah/ubah titik sampah.
 *
 * Jika operator memilih file foto baru, file diunggah terlebih dahulu lewat
 * `POST /api/operator/uploads/waste-points` saat tombol simpan ditekan, lalu
 * data titik disimpan lewat BFF `/api/operator/waste-points`.
 */
export function TitikForm({ point }: TitikFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const localPreviewRef = useRef<string | null>(null);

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
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(
    point?.photoUrl ?? null,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingStage, setSavingStage] = useState<SavingStage>(null);

  const loading = savingStage !== null;
  const previewUrl = localPreviewUrl ?? existingPhotoUrl;

  function replaceLocalPreview(nextUrl: string | null) {
    if (localPreviewRef.current) {
      URL.revokeObjectURL(localPreviewRef.current);
    }
    localPreviewRef.current = nextUrl;
    setLocalPreviewUrl(nextUrl);
  }

  useEffect(() => {
    return () => {
      if (localPreviewRef.current) {
        URL.revokeObjectURL(localPreviewRef.current);
        localPreviewRef.current = null;
      }
    };
  }, []);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError("Format foto tidak didukung. Pilih file JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError("Ukuran foto terlalu besar. Maksimal 3 MB.");
      event.target.value = "";
      return;
    }

    setError(null);
    setSelectedFile(file);
    replaceLocalPreview(URL.createObjectURL(file));
  }

  function handleRemovePhoto() {
    setSelectedFile(null);
    setExistingPhotoUrl(null);
    replaceLocalPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function simpan() {
    if (loading) return;

    const nama = name.trim();
    const alamat = address.trim();
    const deskripsi = description.trim();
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

    setError(null);

    try {
      let photoUrl: string | null = existingPhotoUrl;

      if (selectedFile) {
        setSavingStage("uploading");
        const formData = new FormData();
        formData.append("image", selectedFile);

        const uploadResponse = await fetch("/api/operator/uploads/waste-points", {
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

        const uploadedUrl =
          uploadPayload?.data?.photoUrl ?? uploadPayload?.data?.imageUrl;

        if (!uploadResponse.ok || !uploadPayload?.success || !uploadedUrl) {
          setError(
            uploadPayload?.message ??
              "Gagal mengunggah foto. Periksa file lalu coba lagi.",
          );
          setSavingStage(null);
          return;
        }

        photoUrl = uploadedUrl;
        setExistingPhotoUrl(photoUrl);
        setSelectedFile(null);
        replaceLocalPreview(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }

      setSavingStage("saving");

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
            photoUrl,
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
        setSavingStage(null);
        return;
      }

      router.push("/operator/titik-sampah");
      router.refresh();
    } catch {
      setError(
        "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.",
      );
    } finally {
      setSavingStage(null)
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void simpan();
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
          <p className="text-[11px] leading-relaxed text-ink-subtle">
            Unggah foto berformat JPG, PNG, atau WebP (maks. 3 MB). Foto
            membantu warga mengenali lokasi titik. Opsional.
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label
              htmlFor="foto-titik"
              className={cn(
                "inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand",
                loading && "pointer-events-none opacity-60",
              )}
            >
              {previewUrl ? "Ganti Foto" : "Pilih Foto"}
            </label>

            {previewUrl ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleRemovePhoto}
                className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb] disabled:cursor-wait disabled:opacity-60"
              >
                Hapus Foto
              </button>
            ) : null}

            <input
              ref={fileInputRef}
              id="foto-titik"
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
          ) : existingPhotoUrl ? (
            <p className="mt-2 truncate text-[11px] text-ink-muted">
              Menggunakan foto tersimpan. Pilih file baru untuk mengganti.
            </p>
          ) : null}

          {previewUrl ? (
            <div className="mt-2 flex justify-center rounded-lg bg-[#f7f8f6] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- Pratinjau file lokal (blob:) atau unggahan backend mengikuti rasio asli */}
              <img
                src={previewUrl}
                alt="Pratinjau foto titik"
                className="block h-auto max-h-[360px] w-auto max-w-full rounded-lg border border-line bg-[#f1f3f0]"
              />
            </div>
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
          {savingStage === "uploading"
            ? "Mengunggah foto…"
            : savingStage === "saving"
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
