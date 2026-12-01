"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { formatRelativeDay, formatTimeWib } from "@/lib/format";
import type {
  OperatorEducationItem,
  OperatorEducationStatus,
} from "@/lib/operator-education";
import { operatorEducationStatusDisplay } from "@/lib/status";

export type EducationRow = {
  id: string;
  title: string;
  category: string | null;
  status: OperatorEducationStatus;
  /** "Hari ini, 09.15" */
  updatedLabel: string;
};

type CategoryFilter = "ALL" | string;
type StatusFilter = "ALL" | OperatorEducationStatus;
type SortOption = "recent" | "oldest" | "title";

type ListResponse = {
  success?: boolean;
  message?: string;
  data?: OperatorEducationItem[];
};

const statusToneClass: Record<OperatorEducationStatus, string> = {
  PUBLISHED: "bg-brand-soft text-brand",
  DRAFT: "bg-operator-amber-soft text-operator-amber",
  INACTIVE: "bg-[#fdeceb] text-[#b93b32]",
};

const selectClass =
  "min-h-[42px] w-full appearance-none rounded-[8px] border border-line-strong bg-surface px-3 text-[13px] text-ink";

function toRow(item: OperatorEducationItem): EducationRow {
  const now = new Date();
  const day = formatRelativeDay(item.updatedAt, now);
  const pakaiJam = day === "hari ini" || day === "kemarin";

  return {
    id: item.id,
    title: item.title,
    category: item.category,
    status: item.status,
    updatedLabel: `${day.charAt(0).toUpperCase()}${day.slice(1)}${
      pakaiJam ? `, ${formatTimeWib(item.updatedAt)}` : ""
    }`,
  };
}

/**
 * Tabel materi edukasi dengan filter kategori/status dan pengurutan.
 *
 * Data diambil dari `GET /api/operator/education` (BFF). Tombol
 * Terbitkan/Nonaktifkan memanggil `PATCH /api/operator/education/[id]` dan
 * memperbarui baris setelah backend merespons.
 */
export function EdukasiTable() {
  const router = useRouter();
  const [items, setItems] = useState<OperatorEducationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [sort, setSort] = useState<SortOption>("recent");
  const [reloadKey, setReloadKey] = useState(0);

  // Fetch dijalankan lewat promise chain: setState hanya terjadi di callback
  // setelah `await`, sehingga tidak memicu render berantai dari dalam efek.
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/operator/education?limit=100", {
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
            payload?.message ?? "Gagal mengambil daftar materi edukasi.",
          );
        }

        setItems(payload.data ?? []);
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Gagal mengambil daftar materi edukasi.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey, router]);

  function retry() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  const rows = useMemo(() => items.map(toRow), [items]);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          items
            .map((item) => item.category?.trim())
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort((a, b) => a.localeCompare(b, "id")),
    [items],
  );

  const visible = useMemo(() => {
    const filtered = rows.filter((item) => {
      if (category !== "ALL" && item.category !== category) return false;
      if (status !== "ALL" && item.status !== status) return false;
      return true;
    });

    if (sort === "title") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title, "id"));
    }

    const byUpdatedAt = [...filtered].sort((a, b) => {
      const itemA = items.find((entry) => entry.id === a.id);
      const itemB = items.find((entry) => entry.id === b.id);

      return (
        new Date(itemB?.updatedAt ?? 0).getTime() -
        new Date(itemA?.updatedAt ?? 0).getTime()
      );
    });

    return sort === "recent" ? byUpdatedAt : byUpdatedAt.reverse();
  }, [rows, items, category, status, sort]);

  async function changeStatus(id: string, next: OperatorEducationStatus) {
    if (pendingId) return;

    const previous = items;
    setPendingId(id);
    setError(null);
    setNotice(null);

    // Optimistic update; dikembalikan bila request gagal.
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status: next } : item,
      ),
    );

    try {
      const response = await fetch(
        `/api/operator/education/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: next }),
        },
      );

      if (response.status === 401) {
        router.replace("/masuk");
        router.refresh();
        return;
      }

      const payload = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string; data?: OperatorEducationItem }
        | null;

      if (!response.ok || !payload?.success || !payload.data) {
        throw new Error(payload?.message ?? "Gagal memperbarui status materi.");
      }

      const updated = payload.data;
      setItems((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
      setNotice(
        `Status "${updated.title}" diubah menjadi ${
          operatorEducationStatusDisplay[updated.status].label
        }.`,
      );
    } catch (updateError) {
      setItems(previous);
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Gagal memperbarui status materi.",
      );
    } finally {
      setPendingId(null);
    }
  }

  return (
    <>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="min-w-0">
          <label htmlFor="filter-kategori" className="text-[12px] font-semibold text-ink">
            Kategori
          </label>
          <select
            id="filter-kategori"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={`mt-1 ${selectClass}`}
          >
            <option value="ALL">Semua Kategori</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label htmlFor="filter-status" className="text-[12px] font-semibold text-ink">
            Status
          </label>
          <select
            id="filter-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            className={`mt-1 ${selectClass}`}
          >
            <option value="ALL">Semua Status</option>
            <option value="PUBLISHED">Dipublikasikan</option>
            <option value="DRAFT">Draft</option>
            <option value="INACTIVE">Nonaktif</option>
          </select>
        </div>

        <div className="min-w-0">
          <label htmlFor="filter-urutkan" className="text-[12px] font-semibold text-ink">
            Urutkan
          </label>
          <select
            id="filter-urutkan"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
            className={`mt-1 ${selectClass}`}
          >
            <option value="recent">Terbaru diperbarui</option>
            <option value="oldest">Terlama diperbarui</option>
            <option value="title">Judul A–Z</option>
          </select>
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

      {loading ? (
        <div className="mt-3 rounded-xl border border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[13px] font-semibold text-ink">
            Memuat materi edukasi…
          </p>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-ink">
            Belum ada materi
          </p>
          <p className="mx-auto mt-1 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">
            Tidak ada materi dengan filter ini. Ubah kategori atau status untuk
            melihat materi lain.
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
                    Judul
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">
                    Kategori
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
                {visible.map((item) => (
                  <tr key={item.id} className="align-middle">
                    <td className="px-4 py-3">
                      <Link
                        href={`/operator/edukasi/${item.id}`}
                        className="text-[13px] font-medium text-ink hover:text-brand hover:underline"
                      >
                        {item.title}
                      </Link>
                    </td>

                    <td className="px-4 py-3 text-[13px] text-ink-muted">
                      {item.category ?? "Umum"}
                    </td>

                    <td className="px-4 py-3">
                      <StatusPill status={item.status} />
                    </td>

                    <td className="px-4 py-3 text-[12px] text-ink-muted">
                      {item.updatedLabel}
                    </td>

                    <td className="px-4 py-3">
                      <ActionButtons
                        item={item}
                        pending={pendingId === item.id}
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
            {visible.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-line-strong bg-surface p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/operator/edukasi/${item.id}`}
                    className="min-w-0 text-[14px] font-semibold leading-snug text-ink"
                  >
                    {item.title}
                  </Link>
                  <StatusPill status={item.status} />
                </div>

                <p className="mt-1 text-[11px] text-ink-subtle">
                  {item.category ?? "Umum"} · Diperbarui {item.updatedLabel}
                </p>

                <div className="mt-3">
                  <ActionButtons
                    item={item}
                    pending={pendingId === item.id}
                    onChangeStatus={changeStatus}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-3 rounded-xl bg-brand-tint px-4 py-3">
        <p className="text-[12px] font-semibold text-brand-dark">
          Status materi
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
          Draft = belum terlihat oleh warga. Dipublikasikan = dapat dibaca
          warga. Nonaktif = tidak lagi ditampilkan di area publik.
        </p>
      </div>
    </>
  );
}

function StatusPill({ status }: { status: OperatorEducationStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        statusToneClass[status],
      )}
    >
      {operatorEducationStatusDisplay[status].label}
    </span>
  );
}

function ActionButtons({
  item,
  pending,
  onChangeStatus,
}: {
  item: EducationRow;
  pending: boolean;
  onChangeStatus: (id: string, next: OperatorEducationStatus) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Link
        href={`/operator/edukasi/${item.id}`}
        className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-brand bg-surface px-3 text-[12px] font-semibold text-brand transition-colors hover:bg-brand-tint"
      >
        Edit
      </Link>

      {item.status !== "PUBLISHED" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => onChangeStatus(item.id, "PUBLISHED")}
          className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-brand bg-brand px-3 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
        >
          Terbitkan
        </button>
      ) : null}

      {item.status !== "INACTIVE" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => onChangeStatus(item.id, "INACTIVE")}
          className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-[#e2b3ae] bg-surface px-3 text-[12px] font-semibold text-[#b93b32] transition-colors hover:bg-[#fdeceb] disabled:cursor-wait disabled:opacity-60"
        >
          Nonaktifkan
        </button>
      ) : null}

      {pending ? (
        <span className="text-[11px] text-ink-subtle">Menyimpan…</span>
      ) : null}
    </div>
  );
}
