import Link from "next/link";
import { cn } from "@/lib/cn";

export type AccountRow = {
  id: string;
  name: string;
  username: string;
  isActive: boolean;
  /** "Hari ini" / "Kemarin" */
  lastActiveLabel: string;
};

/**
 * Tabel akun operator: nama, username, status, terakhir aktif, dan tombol
 * Edit. Ringkasan jumlah akun aktif/nonaktif ditampilkan di atas tabel.
 */
export function AkunTable({ rows }: { rows: AccountRow[] }) {
  const aktif = rows.filter((row) => row.isActive).length;
  const nonaktif = rows.length - aktif;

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
                Terakhir aktif
              </th>
              <th scope="col" className="px-4 py-2.5 font-semibold">
                Tindakan
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id} className="align-middle">
                <td className="px-4 py-3 text-[13px] text-ink">{row.name}</td>
                <td className="px-4 py-3 text-[13px] text-ink-muted">
                  {row.username}
                </td>
                <td className="px-4 py-3">
                  <StatusPill isActive={row.isActive} />
                </td>
                <td className="px-4 py-3 text-[12px] text-ink-muted">
                  {row.lastActiveLabel}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/operator/akun/${row.id}`}
                    className="inline-flex min-h-7 items-center justify-center rounded-[7px] px-2 text-[12px] font-semibold text-brand transition-colors hover:bg-brand-tint"
                  >
                    Edit
                  </Link>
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

            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-[11px] text-ink-subtle">
                Terakhir aktif: {row.lastActiveLabel}
              </p>
              <Link
                href={`/operator/akun/${row.id}`}
                className="inline-flex min-h-8 items-center justify-center rounded-[8px] border border-brand bg-surface px-3 text-[12px] font-semibold text-brand transition-colors hover:bg-brand-tint"
              >
                Edit
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-3 rounded-xl bg-[#eaf1fb] px-4 py-3">
        <p className="text-[12px] font-semibold text-[#1b5e9a]">
          Catatan hak akses
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[#3d5a75]">
          Operator dapat memverifikasi laporan, memperbarui status, memoderasi
          foto, serta mengelola titik dan edukasi. Pengelolaan akun operator
          hanya untuk Administrator.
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
