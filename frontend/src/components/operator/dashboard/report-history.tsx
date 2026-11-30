import type { RiwayatLaporanItem } from "@/lib/mock/operator/dashboard";

export function ReportHistory({ items }: { items: RiwayatLaporanItem[] }) {
  return (
    <div className="rounded-2xl border border-line-strong bg-surface p-4">
      <h3 className="text-[19px] font-bold leading-tight text-ink">
        Riwayat Laporan
      </h3>
      <p className="mt-1 text-[13px] text-ink-muted">
        Jumlah laporan berdasarkan periode
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-line-strong bg-[#f7f8f6] p-3"
          >
            <p className="text-[25px] font-bold leading-none text-ink">
              {item.value}
            </p>
            <p className="mt-2 text-[12px] leading-none text-ink-muted">
              Laporan
            </p>
            <p className="mt-1 text-[14px] font-semibold leading-tight text-[#2f7d4a]">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[11px] text-ink-muted">
        Data contoh · diperbarui mengikuti laporan yang masuk
      </p>
    </div>
  );
}
