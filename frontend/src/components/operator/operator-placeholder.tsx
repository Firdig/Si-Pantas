import { OperatorPageHeader } from "@/components/operator/shell/operator-page-header";

type OperatorPlaceholderProps = {
  title: string;
  description: string;
};

/** Halaman sementara menu operator yang belum dikerjakan. */
export function OperatorPlaceholder({
  title,
  description,
}: OperatorPlaceholderProps) {
  return (
    <div className="px-4 py-5 sm:px-7 sm:py-6">
      <OperatorPageHeader title={title} description={description} />

      <div className="mt-4 rounded-[14px] border border-line-strong bg-surface p-6">
        <p className="text-body text-ink">Halaman ini sedang disiapkan.</p>
        <p className="mt-1 text-caption text-ink-muted">
          Konten {title} akan ditambahkan pada tahap berikutnya.
        </p>
      </div>
    </div>
  );
}
