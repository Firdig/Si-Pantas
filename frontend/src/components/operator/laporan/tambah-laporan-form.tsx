"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type SelectablePoint = {
  id: string;
  /** "Titik 2 - Lapangan RT 02" */
  label: string;
};

/**
 * Form "Tambah Laporan": pilih satu atau beberapa titik yang sampahnya penuh.
 *
 * Setiap titik menjadi ID laporan sendiri, tetapi semuanya digabung dalam satu
 * grup pengangkutan — satu tautan WhatsApp untuk seluruh titik.
 */
export function TambahLaporanForm({ points }: { points: SelectablePoint[] }) {
  // Tidak ada titik yang terpilih di awal — operator memilih sendiri.
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const count = selected.length;
  const canSubmit = count > 0;

  function toggle(id: string) {
    setNotice(null);
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setNotice(
          "Pengiriman belum aktif — endpoint report-groups belum terhubung dari frontend.",
        );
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
          WhatsApp dikirim ke TPS.
        </p>
      </div>

      <ul className="mt-4 space-y-2.5">
        {points.map((point) => {
          const checked = selected.includes(point.id);

          return (
            <li key={point.id}>
              <label
                className={cn(
                  "flex min-h-[62px] cursor-pointer items-center gap-3 rounded-[10px] border px-4 py-3 transition-colors",
                  checked
                    ? "border-brand bg-[#eef7ef]"
                    : "border-line-strong bg-surface hover:border-brand-soft hover:bg-brand-tint",
                )}
              >
                <input
                  type="checkbox"
                  name="wastePointId"
                  value={point.id}
                  checked={checked}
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

                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold leading-snug text-ink">
                    {point.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-none text-ink-muted">
                    Akan dibuat sebagai satu ID laporan.
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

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
        Lapor Sampah Penuh
      </button>

      {!canSubmit ? (
        <p className="mt-2 text-center text-[11px] text-ink-muted">
          Pilih minimal satu titik untuk mengirim laporan.
        </p>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="mt-3 rounded-[10px] bg-operator-amber-soft px-4 py-2.5 text-[12px] leading-relaxed text-operator-amber"
        >
          {notice}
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
