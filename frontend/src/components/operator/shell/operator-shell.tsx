"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { OperatorSidebar } from "@/components/operator/shell/operator-sidebar";

/**
 * Kerangka area operator: sidebar tetap di desktop, menjadi drawer di layar
 * kecil. Konten bergeser selebar sidebar pada layar lebar.
 */
export function OperatorShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-canvas">
      <OperatorSidebar open={open} onClose={() => setOpen(false)} />

      <div className="flex min-h-dvh min-w-0 flex-col lg:ml-[236px]">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 lg:hidden">
          <div className="flex flex-col">
            <span className="text-[18px] font-bold leading-none text-brand-dark">
              SI-PANTAS
            </span>
            <span className="mt-1 text-[11px] leading-none text-ink-muted">
              Operator RW XI
            </span>
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu operator"
            className="inline-flex size-11 items-center justify-center rounded-[10px] border border-line-strong text-ink transition-colors hover:bg-brand-tint"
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
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          </button>
        </div>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
