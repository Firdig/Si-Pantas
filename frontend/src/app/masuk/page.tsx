import type { Metadata } from "next";
import { LoginForm } from "@/components/operator/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk Operator — SI-PANTAS",
  description:
    "Masuk ke dashboard operator SI-PANTAS dengan akun resmi dari administrator RW XI.",
};

export default function MasukPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,43%)_minmax(0,1fr)]">
      {/* Panel kiri — hijau, hanya tampil penuh di layar lebar. */}
      <aside className="flex flex-col bg-operator-sidebar px-6 py-7 sm:px-10 lg:px-16 lg:py-16">
        <div>
          <p className="text-[24px] font-bold leading-none text-white sm:text-[30px]">
            SI-PANTAS
          </p>
          <p className="mt-2 text-[13px] leading-snug text-operator-sidebar-muted sm:text-[15px]">
            Sistem Informasi Pemantauan Sampah
          </p>
        </div>

        <div className="hidden flex-1 flex-col justify-center pb-[8vh] lg:flex">
          <h2 className="max-w-[430px] text-[28px] font-bold leading-[1.25] text-white">
            Kelola laporan warga dengan lebih terstruktur.
          </h2>
          <p className="mt-4 max-w-[430px] text-[13px] leading-relaxed text-operator-sidebar-muted">
            Pantau titik sampah, verifikasi laporan, kelola edukasi, dan lihat
            capaian layanan RW XI dari satu dashboard.
          </p>
        </div>
      </aside>

      {/* Panel kanan — kartu formulir. */}
      <main className="flex items-center justify-center px-4 py-8 sm:px-8 lg:py-16">
        <section
          aria-labelledby="masuk-judul"
          className="w-full max-w-[400px] rounded-[14px] border border-line-strong bg-surface px-5 py-6 sm:px-6 sm:py-7"
        >
          <h1
            id="masuk-judul"
            className="text-[22px] font-bold leading-tight text-ink sm:text-[24px]"
          >
            Masuk Operator
          </h1>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
            Gunakan akun resmi yang diberikan administrator RW.
          </p>

          <div className="mt-4">
            <LoginForm />
          </div>
        </section>
      </main>
    </div>
  );
}
