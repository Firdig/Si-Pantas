import type { ReactNode } from "react";

type OperatorPageHeaderProps = {
  title: string;
  description?: string;
  /** Aksi di kanan judul, mis. pill notifikasi. */
  children?: ReactNode;
};

export function OperatorPageHeader({
  title,
  description,
  children,
}: OperatorPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[24px] font-bold leading-[1.2] tracking-tight text-ink sm:text-[27px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-[760px] text-[14px] leading-relaxed text-ink-muted">
            {description}
          </p>
        ) : null}
      </div>

      {children ? <div className="shrink-0">{children}</div> : null}
    </div>
  );
}
