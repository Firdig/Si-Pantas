/**
 * Tipe & konstanta bersama untuk materi edukasi versi operator.
 *
 * `INACTIVE` adalah status tambahan di backend: konten tetap tersimpan, tetapi
 * halaman publik hanya membaca `PUBLISHED`.
 */

export type OperatorEducationStatus = "DRAFT" | "PUBLISHED" | "INACTIVE";

export type OperatorEducationItem = {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string | null;
  imageUrl: string | null;
  status: OperatorEducationStatus;
  createdAt: string;
  updatedAt: string;
  /** Nama pembuat (`createdBy.name`); fallback "Operator RW XI". */
  authorName: string;
};

/** Kategori yang sering dipakai. Backend menyimpan kategori sebagai teks
 * bebas, jadi form tetap mengizinkan nilai lain. */
export const operatorEducationCategorySuggestions = [
  "Pemilahan Sampah",
  "Pengurangan Sampah",
  "Pengolahan Sampah",
  "Kompos",
  "Daur Ulang",
  "Kesehatan Lingkungan",
] as const;

export const operatorEducationStatusOrder: OperatorEducationStatus[] = [
  "PUBLISHED",
  "DRAFT",
  "INACTIVE",
];
