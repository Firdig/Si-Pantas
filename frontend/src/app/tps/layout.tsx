import type { ReactNode } from "react";
import { TugasHeader } from "@/components/tps/tugas-header";

/**
 * Kerangka halaman TPS. TPS tidak login: aksesnya memakai token rahasia pada
 * tautan yang dikirim pengurus RW lewat WhatsApp.
 */
export default function TpsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <TugasHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}
