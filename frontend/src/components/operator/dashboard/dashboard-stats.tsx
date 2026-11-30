import { cn } from "@/lib/cn";
import type {
  DashboardStat,
  DashboardStatTone,
} from "@/lib/mock/operator/dashboard";

const toneClass: Record<DashboardStatTone, string> = {
  brand: "text-brand",
  info: "text-operator-blue",
  warning: "text-operator-amber",
};

export function DashboardStats({ stats }: { stats: DashboardStat[] }) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-line-strong bg-surface p-3.5"
        >
          <p
            className={cn(
              "text-[27px] font-bold leading-none",
              toneClass[stat.tone],
            )}
          >
            {stat.value}
          </p>
          <p className="mt-1 text-[12px] leading-snug text-ink-muted">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}
