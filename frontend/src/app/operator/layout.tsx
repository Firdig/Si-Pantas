import type { ReactNode } from "react";
import { OperatorShell } from "@/components/operator/shell/operator-shell";

/** Kerangka area operator: sidebar, konten, dan drawer untuk layar kecil. */
export default function OperatorLayout({ children }: { children: ReactNode }) {
  return <OperatorShell>{children}</OperatorShell>;
}
