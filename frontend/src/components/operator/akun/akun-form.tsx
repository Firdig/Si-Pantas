"use client";

import Link from "next/link";
import { useState } from "react";
import type { OperatorAccount } from "@/lib/mock/operator/akun";

const inputClass =
  "min-h-[40px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle";

const labelClass = "text-[12px] font-semibold text-ink";

/**
 * Form tambah/edit akun operator. Field mengikuti kontrak backend
 * `POST /api/v1/operator/users` (name, username, password) dan
 * `PATCH /api/v1/operator/users/:id` (name, password, isActive).
 */
export function AkunForm({ account }: { account?: OperatorAccount }) {
  const isEdit = Boolean(account);
  const [notice, setNotice] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(account?.isActive ?? true);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setNotice(
          "Penyimpanan belum aktif — endpoint operator/users belum terhubung dari frontend.",
        );
      }}
      className="mt-4 max-w-[520px] rounded-xl border border-line-strong bg-surface p-5"
    >
      <div className="grid gap-3">
        <div className="min-w-0">
          <label htmlFor="nama-operator" className={labelClass}>
            Nama lengkap
          </label>
          <input
            id="nama-operator"
            name="name"
            defaultValue={account?.name ?? ""}
            placeholder="Operator RW 03"
            required
            minLength={2}
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="username-operator" className={labelClass}>
            Username / Email
          </label>
          <input
            id="username-operator"
            name="username"
            defaultValue={account?.username ?? ""}
            placeholder="operator03"
            required
            minLength={3}
            autoComplete="off"
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="status-akun" className={labelClass}>
            Status akun
          </label>
          <select
            id="status-akun"
            name="isActive"
            value={isActive ? "true" : "false"}
            onChange={(event) => setIsActive(event.target.value === "true")}
            className={`mt-1 appearance-none ${inputClass}`}
          >
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>
        </div>

        <div className="min-w-0">
          <label htmlFor="password-operator" className={labelClass}>
            Kata sandi sementara
          </label>
          <input
            id="password-operator"
            name="password"
            type="password"
            placeholder="••••••••"
            minLength={8}
            autoComplete="new-password"
            className={`mt-1 ${inputClass}`}
          />
          <p className="mt-1 text-[10px] leading-relaxed text-ink-subtle">
            {isEdit
              ? "Isi hanya bila ingin mengganti kata sandi akun ini."
              : "Password tidak disimpan dalam bentuk plaintext."}
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-[8px] bg-[#eaf1fb] px-3 py-2.5">
        <p className="text-[12px] font-semibold text-[#1b5e9a]">
          Hak akses Operator
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[#3d5a75]">
          Verifikasi laporan, update status, moderasi foto, kelola titik, dan
          kelola edukasi. Pengelolaan akun operator hanya untuk Administrator.
        </p>
      </div>

      <div className="mt-2 rounded-[8px] bg-[#f2f4f1] px-3 py-2.5">
        <p className="text-[12px] font-semibold text-ink">Pemulihan akun</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
          Jika lupa kata sandi, pemulihan dilakukan melalui verifikasi
          pengurus/operator RW sesuai prosedur.
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-brand bg-brand px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Simpan Operator
        </button>

        <Link
          href="/operator/akun"
          className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3.5 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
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
    </form>
  );
}
