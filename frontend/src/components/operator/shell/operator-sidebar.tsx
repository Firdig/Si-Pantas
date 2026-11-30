"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/cn";
import { operatorProfile } from "@/lib/mock/operator/dashboard";
import { isOperatorNavActive, operatorNav } from "@/lib/operator-nav";

type OperatorSidebarProps = {
  open: boolean;
  onClose: () => void;
};

export function OperatorSidebar({ open, onClose }: OperatorSidebarProps) {
  const pathname = usePathname();

  // Saat drawer terbuka: kunci scroll halaman dan tutup dengan Escape.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-ink/45 transition-opacity duration-200 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        aria-label="Navigasi operator"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[236px] flex-col overflow-y-auto bg-operator-sidebar px-4 py-6 transition-[transform,visibility] duration-200 lg:visible lg:translate-x-0",
          open ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-[24px] font-bold leading-[1.35] text-white">
              SI-PANTAS
            </span>
            <span className="text-[14px] leading-[1.35] text-operator-sidebar-muted">
              Operator RW XI
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="inline-flex size-10 items-center justify-center rounded-[10px] text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="my-4 h-px w-full bg-operator-sidebar-line" />

        <nav aria-label="Menu operator">
          <ul className="flex flex-col gap-4">
            {operatorNav.map((item) => {
              const active = isOperatorNavActive(item.href, pathname);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-[42px] items-center rounded-[10px] px-[13px] py-[11px] text-[15px] leading-[1.35] transition-colors",
                      active
                        ? "bg-operator-sidebar-active font-semibold text-white"
                        : "text-white hover:bg-white/5",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto pt-8">
          <div className="rounded-[10px] bg-operator-sidebar-card px-3 py-2.5">
            <p className="text-[14px] font-semibold leading-[1.35] text-white">
              {operatorProfile.name}
            </p>
            <p className="text-[12px] leading-[1.35] text-operator-sidebar-muted">
              {operatorProfile.username}
            </p>
          </div>

          <Link
            href="/"
            onClick={onClose}
            className="mt-4 inline-flex min-h-[42px] items-center text-[14px] font-semibold text-white underline-offset-4 hover:underline"
          >
            Keluar
          </Link>
        </div>
      </aside>
    </>
  );
}
