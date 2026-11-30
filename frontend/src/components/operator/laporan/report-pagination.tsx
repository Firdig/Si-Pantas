"use client";

import { cn } from "@/lib/cn";

/** Paginasi bernomor seperti desain: 1 2 3 4 5 › */
export function ReportPagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Halaman laporan"
      className="flex items-center justify-center gap-1.5 sm:justify-end"
    >
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => onChange(number)}
          aria-label={`Halaman ${number}`}
          aria-current={number === page ? "page" : undefined}
          className={cn(
            "inline-flex size-9 items-center justify-center rounded-[9px] border text-[13px] font-semibold tabular-nums transition-colors",
            number === page
              ? "border-brand bg-brand text-white"
              : "border-line-strong bg-surface text-ink-muted hover:border-brand hover:text-brand",
          )}
        >
          {number}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onChange(Math.min(page + 1, totalPages))}
        disabled={page === totalPages}
        aria-label="Halaman berikutnya"
        className="inline-flex size-9 items-center justify-center rounded-[9px] border border-line-strong bg-surface text-ink-muted transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong disabled:hover:text-ink-muted"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m9 6 6 6-6 6" />
        </svg>
      </button>
    </nav>
  );
}
