"use client";

import { useState } from "react";
import { LaporanCard } from "@/components/tps/laporan-card";
import { TugasSummary } from "@/components/tps/tugas-summary";
import type { TpsReport, TpsTask } from "@/lib/mock/tps/tugas";

/**
 * Satu-satunya pulau client di halaman TPS: mengelola perpindahan status
 * pengangkutan. Perubahan hanya di layar — belum memanggil
 * `POST /collection/tasks/:token/open` atau `PATCH .../reports/:id`.
 *
 * Tata letak:
 * - HP (< md): satu kolom sempit 431px, persis desain Figma.
 * - Tablet (md–lg): satu kolom 720px, kartu dua kolom.
 * - Desktop (>= lg): panel ringkasan + aksi di kiri (sticky), kartu di kanan;
 *   mulai `xl` kartu mengisi tiga kolom agar tidak menyisakan ruang menganggur.
 */
export function TugasPengangkutan({ task }: { task: TpsTask }) {
  const [opened, setOpened] = useState(task.openedAt !== null);
  const [reports, setReports] = useState<TpsReport[]>(task.reports);

  const completed = reports.filter((r) => r.status === "COMPLETED").length;
  const semuaSelesai = completed === reports.length;

  function selesaikan(id: string) {
    setReports((current) =>
      current.map((report) =>
        report.id === id ? { ...report, status: "COMPLETED" } : report,
      ),
    );
  }

  function mulai() {
    setOpened(true);
    setReports((current) =>
      current.map((report) =>
        report.status === "PENDING"
          ? { ...report, status: "IN_PROGRESS" }
          : report,
      ),
    );
  }

  function selesaikanSemua() {
    setReports((current) =>
      current.map((report) => ({ ...report, status: "COMPLETED" })),
    );
  }

  return (
    <div className="mx-auto w-full max-w-[431px] px-4 pb-8 pt-5 sm:px-0 md:max-w-[720px] md:px-6 md:pb-12 md:pt-7 lg:max-w-[1200px] lg:px-8 lg:pt-10 lg:pb-16">
      <header className="lg:mb-7 md:mb-5">
        <h1 className="text-[27px] font-bold leading-tight text-ink md:text-[29px] lg:text-[32px]">
          {semuaSelesai ? "Pengangkutan Selesai" : "Tugas Pengangkutan"}
        </h1>

        <p className="mt-1.5 max-w-[560px] text-[13px] leading-relaxed text-ink-muted md:text-[14px] lg:mt-2.5 lg:text-[15px]">
          {semuaSelesai
            ? "Semua titik pada grup ini sudah ditandai selesai."
            : opened
              ? "Tandai titik yang sudah benar-benar diangkut."
              : "Satu tautan untuk semua laporan dalam grup ini."}
        </p>
      </header>

      <div className="lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-8 xl:gap-10">
        {/* Kolom kiri (desktop): ringkasan + aksi, sticky agar tetap terjangkau. */}
        <div className="lg:sticky lg:top-8">
          {semuaSelesai ? (
            <div className="mt-3 rounded-[14px] border border-[#cfe3d3] bg-brand-soft px-4 py-4 text-center lg:mt-0 lg:px-5 lg:py-5">
              <p className="text-[19px] font-bold leading-tight text-brand">
                {reports.length} dari {reports.length} titik selesai
              </p>
              <p className="mt-1 text-[13px] font-semibold text-ink">
                Pengangkutan {task.groupLabel}
              </p>
            </div>
          ) : (
            <div className="mt-3 lg:mt-0">
              <TugasSummary
                groupLabel={task.groupLabel}
                totalPoints={reports.length}
                completedPoints={completed}
                opened={opened}
              />
            </div>
          )}

          {!semuaSelesai ? (
            <div className="hidden lg:mt-4 lg:block">
              <ActionPanel
                opened={opened}
                onMulai={mulai}
                onSelesaikanSemua={selesaikanSemua}
                ukuran="desktop"
              />
            </div>
          ) : (
            /* Desktop: catatan penutup ikut di panel kiri yang sticky. */
            <div className="mt-4 hidden rounded-[14px] border border-[#cfe3d3] bg-surface px-4 py-4 lg:block">
              <p className="text-[13px] font-semibold text-brand">
                Tidak ada tindakan lagi.
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
                Seluruh ID laporan pada grup ini sudah berubah menjadi Selesai.
              </p>
            </div>
          )}
        </div>

        {/* Kolom kanan (desktop): daftar kartu. */}
        <ul className="mt-3 space-y-2.5 md:grid md:grid-cols-2 md:items-start md:gap-4 md:space-y-0 lg:mt-0 lg:gap-4 xl:grid-cols-3">
          {reports.map((report) => (
            <LaporanCard
              key={report.id}
              report={report}
              onComplete={opened ? () => selesaikan(report.id) : undefined}
            />
          ))}
        </ul>
      </div>

      {/* HP: aksi & catatan penutup di bawah daftar, mengikuti desain Figma. */}
      <div className="lg:hidden">
        {semuaSelesai ? (
          <div className="mt-3 rounded-[14px] border border-[#cfe3d3] bg-surface px-4 py-3.5">
            <p className="text-[13px] font-semibold text-brand">
              Tidak ada tindakan lagi.
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
              Seluruh ID laporan pada grup ini sudah berubah menjadi Selesai.
            </p>
          </div>
        ) : (
          <ActionPanel
            opened={opened}
            onMulai={mulai}
            onSelesaikanSemua={selesaikanSemua}
            ukuran="mobile"
          />
        )}
      </div>
    </div>
  );
}

type ActionPanelProps = {
  opened: boolean;
  onMulai: () => void;
  onSelesaikanSemua: () => void;
  /** Desktop memakai tombol penuh selebar panel; mobile mengikuti desain. */
  ukuran: "desktop" | "mobile";
};

/** Tombol aksi utama + catatan pendukung. */
function ActionPanel({
  opened,
  onMulai,
  onSelesaikanSemua,
  ukuran,
}: ActionPanelProps) {
  const desktop = ukuran === "desktop";

  if (!opened) {
    return (
      <button
        type="button"
        onClick={onMulai}
        className="mt-4 inline-flex min-h-[54px] w-full items-center justify-center rounded-[10px] bg-brand px-4 text-[14px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-dark lg:mt-0"
      >
        Mulai Pengangkutan
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={onSelesaikanSemua}
        className="mt-4 inline-flex min-h-[50px] w-full items-center justify-center rounded-[10px] border border-brand bg-surface px-4 text-[13px] font-bold uppercase tracking-wide text-brand transition-colors hover:bg-brand-tint lg:mt-0"
      >
        Semua Sudah Diangkut
      </button>

      <p
        className={
          desktop
            ? "mt-2.5 text-[11px] leading-relaxed text-ink-subtle"
            : "mt-2 text-center text-[11px] text-ink-subtle"
        }
      >
        Tidak ada WhatsApp baru setelah satu titik selesai.
      </p>
    </>
  );
}
