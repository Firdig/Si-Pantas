export type OperatorNavItem = {
  label: string;
  href: string;
};

/** Menu area operator — satu sumber untuk sidebar dan judul halaman. */
export const operatorNav: OperatorNavItem[] = [
  { label: "Dashboard", href: "/operator" },
  { label: "Laporan", href: "/operator/laporan" },
  { label: "Titik Sampah", href: "/operator/titik-sampah" },
  { label: "Edukasi", href: "/operator/edukasi" },
  { label: "Operator (Admin)", href: "/operator/akun" },
];

/**
 * Dashboard hanya aktif tepat di `/operator`; menu lain aktif juga untuk
 * sub-halamannya (mis. `/operator/laporan/123`).
 */
export function isOperatorNavActive(href: string, pathname: string): boolean {
  if (href === "/operator") return pathname === "/operator";

  return pathname === href || pathname.startsWith(`${href}/`);
}
