"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setOperatorSession } from "@/lib/operator-session";

/**
 * Form masuk operator. Belum memanggil backend: kredensial hanya divalidasi
 * tidak kosong, lalu diarahkan ke dashboard. Ganti isi `handleSubmit` dengan
 * pemanggilan `POST /api/v1/auth/login` saat backend siap dipakai.
 */
export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const hasError = error !== null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!username.trim() || !password.trim()) {
      setError("Nama pengguna dan kata sandi wajib diisi.");
      return;
    }

    setError(null);
    setLoading(true);
    // Sesi penanda (frontend saja) — proxy memeriksa cookie ini.
    setOperatorSession();
    router.push("/operator");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div className="min-w-0">
        <label
          htmlFor="nama-pengguna"
          className="block text-[12px] font-semibold leading-none text-ink"
        >
          Nama pengguna
        </label>

        <input
          id="nama-pengguna"
          name="username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="operator.rw11"
          autoComplete="username"
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? "masuk-error" : undefined}
          className="mt-1.5 min-h-[40px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle"
        />
      </div>

      <div className="mt-3 min-w-0">
        <label
          htmlFor="kata-sandi"
          className="block text-[12px] font-semibold leading-none text-ink"
        >
          Kata sandi
        </label>

        <input
          id="kata-sandi"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••••"
          autoComplete="current-password"
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? "masuk-error" : undefined}
          className="mt-1.5 min-h-[40px] w-full rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink placeholder:text-ink-subtle"
        />
      </div>

      {hasError ? (
        <p
          id="masuk-error"
          role="alert"
          className="mt-2 rounded-[8px] bg-[#fdeceb] px-3 py-2 text-[11px] leading-relaxed text-[#b93b32]"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center rounded-[8px] bg-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-wait disabled:opacity-70"
      >
        {loading ? "Memproses…" : "Masuk ke Dashboard"}
      </button>

      <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
        Lupa kata sandi? Hubungi administrator RW untuk verifikasi akun.
      </p>
    </form>
  );
}
