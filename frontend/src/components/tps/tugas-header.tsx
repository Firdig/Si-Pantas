/**
 * Header halaman TPS: "SI-PANTAS · TPS" dengan keterangan asal tautan.
 * TPS tidak login — aksesnya memakai token rahasia pada tautan WhatsApp.
 *
 * Lebar isi: 431px di HP (sama dengan kartu, sesuai desain Figma), 720px di
 * tablet, dan 1200px di desktop supaya sejajar dengan konten.
 */
export function TugasHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto w-full max-w-[431px] px-4 py-4 sm:px-0 md:max-w-[720px] md:px-6 md:py-4 lg:max-w-[1200px] lg:px-8 lg:py-5">
        <p className="text-[19px] font-bold leading-none text-ink lg:text-[21px]">
          SI-PANTAS · TPS
        </p>
        <p className="mt-1.5 text-[12px] leading-none text-ink-muted">
          Dibuka dari tautan WhatsApp
        </p>
      </div>
    </header>
  );
}
