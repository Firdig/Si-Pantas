"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OperatorAccount } from "@/lib/operator-account";

const inputClass =
  "min-h-[40px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle";

const labelClass = "text-[12px] font-semibold text-ink";

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

type SaveResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorAccount;
};

/**
 * Form tambah/edit akun operator.
 *
 * Field mengikuti kontrak backend:
 * - `POST /api/v1/operator/users` → name, username, password, role, isActive
 * - `PATCH /api/v1/operator/users/:id` → name, password, isActive
 *
 * Username tidak dapat diubah setelah akun dibuat karena backend tidak
 * menerimanya pada PATCH.
 */
export function AkunForm({ account }: { account?: OperatorAccount }) {
  const router = useRouter();
  const isEdit = Boolean(account);

  const [name, setName] = useState(account?.name ?? "");
  const [username, setUsername] = useState(account?.username ?? "");
  const [isActive, setIsActive] = useState(account?.isActive ?? true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function simpan() {
    if (loading) return;

    const nama = name.trim();
    const namaPengguna = username.trim();

    if (nama.length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }

    if (!isEdit) {
      if (namaPengguna.length < 3) {
        setError("Username minimal 3 karakter.");
        return;
      }

      if (!USERNAME_PATTERN.test(namaPengguna)) {
        setError(
          "Username hanya boleh huruf, angka, titik, underscore, dan strip.",
        );
        return;
      }
    }

    if (!isEdit && password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    if (isEdit && password.length > 0 && password.length < 8) {
      setError("Kata sandi baru minimal 8 karakter.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const body: Record<string, unknown> = {
        name: nama,
        isActive,
      };

      if (isEdit) {
        if (password) body.password = password;
      } else {
        body.username = namaPengguna;
        body.password = password;
      }

      const response = await fetch(
        account
          ? `/api/operator/users/${encodeURIComponent(account.id)}`
          : "/api/operator/users",
        {
          method: account ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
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
        setError(payload?.message ?? "Gagal menyimpan akun operator.");
        return;
      }

      // Cache Components mempertahankan state halaman lewat <Activity>, jadi
      // form ini tidak di-unmount saat pindah ke daftar akun. Bersihkan state
      // setelah sukses agar saat halaman edit dibuka lagi tombol tidak masih
      // berstatus "Menyimpan…" dan kata sandi yang diketik tidak tersimpan.
      setPassword("");
      setError(null);
      router.push("/operator/akun");
      router.refresh();
    } catch {
      setError(
        "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void simpan();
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
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Operator RW 03"
            required
            minLength={2}
            maxLength={120}
            className={`mt-1 ${inputClass}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="username-operator" className={labelClass}>
            Username
          </label>
          <input
            id="username-operator"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="operator03"
            required={!isEdit}
            minLength={3}
            maxLength={60}
            autoComplete="off"
            disabled={isEdit}
            className={`mt-1 ${inputClass} disabled:cursor-not-allowed disabled:bg-[#f7f8f6] disabled:text-ink-muted`}
          />
          <p className="mt-1 text-[10px] leading-relaxed text-ink-subtle">
            {isEdit
              ? "Username tidak dapat diubah setelah akun dibuat."
              : "Dipakai untuk masuk. Hanya huruf, angka, titik, underscore, dan strip."}
          </p>
        </div>

        <div className="min-w-0">
          <label htmlFor="status-akun" className={labelClass}>
            Status akun
          </label>
          <select
            id="status-akun"
            value={isActive ? "true" : "false"}
            onChange={(event) => setIsActive(event.target.value === "true")}
            className={`mt-1 appearance-none ${inputClass}`}
          >
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>
          <p className="mt-1 text-[10px] leading-relaxed text-ink-subtle">
            Akun nonaktif tidak dapat masuk; sesi aktifnya ikut dicabut.
          </p>
        </div>

        <div className="min-w-0">
          <label htmlFor="password-operator" className={labelClass}>
            {isEdit ? "Kata sandi baru (opsional)" : "Kata sandi sementara"}
          </label>
          <input
            id="password-operator"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required={!isEdit}
            minLength={8}
            maxLength={200}
            autoComplete="new-password"
            className={`mt-1 ${inputClass}`}
          />
          <p className="mt-1 text-[10px] leading-relaxed text-ink-subtle">
            {isEdit
              ? "Isi hanya bila ingin mengganti kata sandi akun ini."
              : "Minimal 8 karakter. Password tidak disimpan dalam bentuk plaintext."}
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
          disabled={loading}
          className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-brand bg-brand px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
        >
          {loading
            ? "Menyimpan…"
            : isEdit
              ? "Simpan Perubahan"
              : "Simpan Operator"}
        </button>

        <Link
          href="/operator/akun"
          className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-3.5 text-[12px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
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
    </form>
  );
}
