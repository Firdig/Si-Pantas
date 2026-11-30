type NotificationPillProps = {
  count: number;
};

/** Pill "Notifikasi" pada header dashboard, dengan jumlah yang belum dibaca. */
export function NotificationPill({ count }: NotificationPillProps) {
  return (
    <div className="inline-flex min-h-[46px] w-[202px] items-center justify-between gap-3 rounded-xl border border-line-strong bg-surface px-3">
      <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-ink">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-ink-muted"
        >
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        Notifikasi
      </span>

      <span
        aria-label={`${count} notifikasi belum dibaca`}
        className="inline-flex size-7 items-center justify-center rounded-full bg-operator-danger text-[13px] font-bold leading-none text-white"
      >
        {count}
      </span>
    </div>
  );
}
