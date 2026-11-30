import type { Metadata } from "next";
import Link from "next/link";
import { TugasPengangkutan } from "@/components/tps/tugas-pengangkutan";
import { getTpsTask, tpsTasks } from "@/lib/mock/tps/tugas";

/** Halaman memakai `params`, jadi navigasinya boleh menunggu server dulu. */
export const instant = false;

export const metadata: Metadata = {
  title: "Tugas Pengangkutan TPS — SI-PANTAS",
  description:
    "Tandai titik yang sudah diangkut lewat tautan tugas dari pengurus RW XI Kelurahan Temas.",
};

export function generateStaticParams() {
  return Object.keys(tpsTasks).map((token) => ({ token }));
}

export default async function TpsTaskPage({
  params,
}: PageProps<"/tps/[token]">) {
  const { token } = await params;
  const task = getTpsTask(token);

  if (!task) {
    return (
      <div className="mx-auto w-full max-w-[431px] px-4 py-10 sm:px-0">
        <h1 className="text-[22px] font-bold leading-tight text-ink">
          Tautan tidak valid
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
          Tautan tugas ini tidak dikenal, sudah kedaluwarsa, atau sudah
          dicabut. Hubungi pengurus RW XI untuk meminta tautan baru.
        </p>

        <Link
          href="/"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-[10px] border border-brand bg-surface px-4 text-[13px] font-semibold text-brand transition-colors hover:bg-brand-tint"
        >
          Kembali ke situs warga
        </Link>
      </div>
    );
  }

  return <TugasPengangkutan task={task} />;
}
