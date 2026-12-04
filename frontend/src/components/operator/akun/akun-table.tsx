"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { formatRelativeDay } from "@/lib/format";
import type { OperatorAccount } from "@/lib/operator-account";

export type AccountRow = {
  id: string;
  name: string;
  username: string;
  isActive: boolean;
  /** "Hari ini" / "Kemarin" */
  updatedLabel: string;
};

type ListResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorAccount[];
};

function toRow(account: OperatorAccount): AccountRow {
  const day = formatRelativeDay(account.updatedAt, new Date());

  return {
    id: account.id,
    name: account.name,
    username: account.username,
    isActive: account.isActive,
    updatedLabel: `${day.charAt(0).toUpperCase()}${day.slice(1)}`,
  };
}

/**
 * Tabel akun operator: nama, username, status, waktu pembaruan, tombol Edit
 * dan aktif/nonaktif. Ringkasan jumlah akun aktif/nonaktif dihitung dari data
 * yang sama sehingga selalu konsisten dengan tabel.
 *
 * Data diambil dari `GET /api/operator/users` (BFF, `role=OPERATOR`).
 */
export function AkunTable() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<OperatorAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/operator/users?limit=100", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/masuk");
          router.refresh();
          return;
        }

        const payload = (await response.json().catch(() => null)) as
          | ListResponse
          | null;

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.message ?? "Gagal mengambil daftar akun operator.",
          );
        }

        setAccounts(payload.data ?? []);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Gagal mengambil daftar akun operator.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey, router]);

  const rows = useMemo(() => accounts.map(toRow), [accounts]);
  const aktif = rows.filter((row) => row.isActive).length;
  const nonaktif = rows.length - aktif;

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function changeStatus(id: string, next: boolean) {
    if (pendingId) return;

    const previous = accounts;
    setPendingId(id);
    setError(null);
    setNotice(null);

    // Optimistic: status langsung berubah, dikembalikan bila request gagal.
    setAccounts((current) =>
      current.map((account) =>
        account.id === id ? { ...account, isActive: next } : account,
      ),
    );

    try {
      const response = await fetch(
        `/api/operator/users/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: next }),
        },
      );

      if (response.status === 401) {
        router.replace("/masuk");
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string; data?: OperatorAccount }
        | null;

      if (!response.ok || !payload?.success || !payload.data) {
        throw new Error(payload?.message ?? "Gagal memperbarui status akun.");
      }

      const updated = payload.data;
      setAccounts((current) =>
        current.map((account) => (account.id === id ? updated : account)),
      );
      setNotice(
        `Akun "${updated.name}" ${updated.isActive ? "diaktifkan" : "dinonaktifkan"}.`,
      );
    } catch (updateError) {
      setAccounts(previous);
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Gagal memperbarui status akun.",
      );
    } finally {
      setPendingId(null);
    }
  }

  if (loading) {
    return (
      <div className="mt-4 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
        <p className="text-[13px] font-semibold text-ink">
          Memuat akun operator…
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line-strong bg-surface px-4 py-3">
          <p className="text-[24px] font-bold leading-none text-brand">
            {aktif}
          </p>
          <p className="mt-1 text-[12px] text-ink-muted">Operator aktif</p>
        </div>

        <div className="rounded-xl border border-line-strong bg-surface px-4 py-3">
          <p className="text-[24px] font-bold leading-none text-operator-amber">
            {nonaktif}
          </p>
          <p className="mt-1 text-[12px] text-ink-muted">Operator nonaktif</p>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fdeceb] px-4 py-3"
        >
          <p className="text-[12px] leading-relaxed text-[#b93b32]">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb]"
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="mt-3 rounded-xl bg-brand-tint px-4 py-3 text-[12px] leading-relaxed text-brand-dark"
        >
          {notice}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-ink">
            Belum ada akun operator
          </p>
          <p className="mx-auto mt-1 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">
            Tambahkan akun operator agar pengurus lain dapat membantu
            memverifikasi laporan dan mengelola data RW.
          </p>
        </div>
      ) : (
        <>
          {/* Tabel desktop */}
          <div className="mt-3 hidden overflow-hidden rounded-xl border border-line-strong bg-surface lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#f7f8f6] text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Nama
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Username
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Diperbarui
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Tindakan
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.id} className="align-middle">
                    <td className="px-4 py-3 text-[13px] text-ink">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 text-[13px] text-ink-muted">
                      {row.username}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill isActive={row.isActive} />
                    </td>
                    <td className="px-4 py-3 text-[12px] text-ink-muted">
                      {row.updatedLabel}
                    </td>
                    <td className="px-4 py-3">
                      <ActionButtons
                        row={row}
                        pending={pendingId === row.id}
                        onChangeStatus={changeStatus}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kartu HP */}
          <ul className="mt-3 space-y-2 lg:hidden">
            {rows.map((row) => (
              <li
                key={row.id}
                className="rounded-xl border border-line-strong bg-surface p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold leading-snug text-ink">
                      {row.name}
                    </p>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      {row.username}
                    </p>
                  </div>
                  <StatusPill isActive={row.isActive} />
                </div>

                <p className="mt-2 text-[11px] text-ink-subtle">
                  Diperbarui: {row.updatedLabel}
                </p>

                <div className="mt-3">
                  <ActionButtons
                    row={row}
                    pending={pendingId === row.id}
                    onChangeStatus={changeStatus}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-3 rounded-xl bg-[#eaf1fb] px-4 py-3">
        <p className="text-[12px] font-semibold text-[#1b5e9a]">
          Catatan hak akses
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[#3d5a75]">
          Operator dapat memverifikasi laporan, memperbarui status, memoderasi
          foto, serta mengelola titik dan edukasi. Pengelolaan akun operator
          hanya untuk Administrator. Akun tidak dapat dinonaktifkan oleh
          dirinya sendiri.
        </p>
      </div>
    </>
  );
}

function StatusPill({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        isActive
          ? "bg-brand-soft text-brand"
          : "bg-[#fdeceb] text-[#b93b32]",
      )}
    >
      {isActive ? "Aktif" : "Nonaktif"}
    </span>
  );
}

function ActionButtons({
  row,
  pending,
  onChangeStatus,
}: {
  row: AccountRow;
  pending: boolean;
  onChangeStatus: (id: string, next: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Link
        href={`/operator/akun/${row.id}`}
        className="inline-flex min-h-7 items-center justify-center rounded-[7px] px-2 text-[12px] font-semibold text-brand transition-colors hover:bg-brand-tint"
      >
        Edit
      </Link>

      <button
        type="button"
        disabled={pending}
        onClick={() => onChangeStatus(row.id, !row.isActive)}
        className={cn(
          "inline-flex min-h-7 items-center justify-center rounded-[7px] border bg-surface px-2 text-[12px] font-semibold transition-colors disabled:cursor-wait disabled:opacity-60",
          row.isActive
            ? "border-[#e2b3ae] text-[#b93b32] hover:bg-[#fdeceb]"
            : "border-brand text-brand hover:bg-brand-tint",
        )}
      >
        {pending
          ? "Menyimpan…"
          : row.isActive
            ? "Nonaktifkan"
            : "Aktifkan"}
      </button>
    </div>
  );
}
