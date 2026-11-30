import { cn } from "@/lib/cn";
import type { DashboardNotification } from "@/lib/mock/operator/dashboard";

type NotificationPanelProps = {
  items: DashboardNotification[];
  unread: number;
};

export function NotificationPanel({ items, unread }: NotificationPanelProps) {
  return (
    <div className="rounded-2xl border border-line-strong bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[18px] font-bold leading-tight text-ink">
          Notifikasi Terbaru
        </h3>
        <span className="shrink-0 rounded-full bg-operator-danger-soft px-3 py-1 text-[12px] font-semibold leading-none text-operator-danger">
          {unread} baru
        </span>
      </div>

      <ul className="mt-2 divide-y divide-line">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-3 py-3"
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1.5 size-2.5 shrink-0 rounded-full",
                  item.tone === "danger"
                    ? "bg-operator-danger"
                    : "bg-operator-amber",
                )}
              />

              <div className="min-w-0">
                <p className="text-[14px] font-semibold leading-snug text-ink">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[12px] leading-snug text-ink-muted">
                  {item.detail}
                </p>
              </div>
            </div>

            <span className="shrink-0 text-[12px] text-ink-muted">
              {item.time}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
