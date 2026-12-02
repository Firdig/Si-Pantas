import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

type NotFoundContentProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryAction?: { href: string; label: string };
  secondaryAction?: { href: string; label: string };
};

export function NotFoundContent({
  eyebrow = "Halaman tidak ditemukan",
  title = "Alamat yang Anda buka tidak tersedia.",
  description = "Periksa kembali tautannya, atau kembali ke halaman utama untuk melihat titik sampah dan panduan warga.",
  primaryAction = { href: "/", label: "Kembali ke Beranda" },
  secondaryAction = { href: "/peta", label: "Lihat Peta Sampah" },
}: NotFoundContentProps) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 lg:px-14 lg:py-24">
      <p className="text-body font-semibold text-brand">{eyebrow}</p>
      <h1 className="mt-2 max-w-[620px] text-balance text-page-title font-bold leading-[1.2] tracking-tight text-ink">
        {title}
      </h1>
      <p className="mt-3 max-w-[560px] text-body leading-relaxed text-ink-muted">
        {description}
      </p>

      <div className="mt-7 flex flex-wrap gap-3">
        <ButtonLink href={primaryAction.href} size="md">
          {primaryAction.label}
        </ButtonLink>
        <ButtonLink href={secondaryAction.href} variant="outline" size="md">
          {secondaryAction.label}
        </ButtonLink>
      </div>

      <p className="mt-8 text-caption text-ink-muted">
        Butuh bantuan?{" "}
        <Link href="/bantuan" className="font-semibold text-brand hover:underline">
          Hubungi pengurus RW
        </Link>
        .
      </p>
    </div>
  );
}
