import type { EducationStatus } from "@/types/api";

/** Status materi di area operator: Nonaktif = disembunyikan dari publik. */
export type OperatorEducationStatus = EducationStatus | "INACTIVE";

/**
 * Materi edukasi versi operator. `status` mengikuti enum
 * `EducationStatus` di backend ditambah `INACTIVE` (belum ada di Prisma —
 * usulan: tambahkan nilai ketiga atau field `isActive` terpisah).
 */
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
  authorName: string;
};

/** Kategori materi edukasi pada filter dan form. */
export const operatorEducationCategories = [
  "Pemilahan Sampah",
  "Pengurangan Sampah",
  "Pengolahan Sampah",
] as const;

/** 5 materi pada desain "Pusat Edukasi" operator (ITERASI 2). */
export const operatorEducation: OperatorEducationItem[] = [
  {
    id: "edukasi-organik",
    title: "Cara Memilah Sampah Organik",
    slug: "cara-memilah-sampah-organik",
    content:
      "Sampah organik adalah sampah yang mudah terurai, seperti sisa makanan, daun, dan kulit buah. Pisahkan dari sampah anorganik dan residu.\n\nSediakan wadah khusus organik di dapur agar tidak tercampur. Sisa makanan sebaiknya ditiriskan dulu supaya tidak berair dan berbau.",
    category: "Pemilahan Sampah",
    imageUrl: null,
    status: "PUBLISHED",
    authorName: "Operator RW XI",
    createdAt: "2026-10-18T03:00:00.000Z",
    updatedAt: "2026-11-22T02:15:00.000Z",
  },
  {
    id: "edukasi-anorganik",
    title: "Kenali Sampah Anorganik",
    slug: "kenali-sampah-anorganik",
    content:
      "Sampah anorganik sulit terurai, misalnya plastik, kertas, kaleng, dan kaca. Jenis ini bisa didaur ulang bila dipilah dengan benar.\n\nBersihkan kemasan sebelum dikumpulkan agar tidak mengundang serangga dan tidak mencemari bahan lain.",
    category: "Pemilahan Sampah",
    imageUrl: null,
    status: "PUBLISHED",
    authorName: "Operator RW XI",
    createdAt: "2026-10-17T03:00:00.000Z",
    updatedAt: "2026-11-21T08:20:00.000Z",
  },
  {
    id: "edukasi-residu",
    title: "Apa itu Sampah Residu?",
    slug: "apa-itu-sampah-residu",
    content:
      "Sampah residu adalah sisa yang belum bisa didaur ulang, seperti puntung rokok, pampers, dan tisu kotor.\n\nSampah residu tetap dipisahkan agar tidak mengotori sampah yang masih bisa diolah.",
    category: "Pemilahan Sampah",
    imageUrl: null,
    status: "PUBLISHED",
    authorName: "Operator RW XI",
    createdAt: "2026-10-15T03:00:00.000Z",
    updatedAt: "2026-11-20T03:00:00.000Z",
  },
  {
    id: "edukasi-b3",
    title: "B3 Rumah Tangga",
    slug: "b3-rumah-tangga",
    content:
      "B3 adalah bahan berbahaya dan beracun, seperti baterai, lampu bekas, obat kadaluarsa, dan cat.\n\nJangan membuang B3 ke tempat sampah biasa. Kumpulkan terpisah dan serahkan pada petugas saat pengangkutan khusus.",
    category: "Pemilahan Sampah",
    imageUrl: null,
    status: "PUBLISHED",
    authorName: "Operator RW XI",
    createdAt: "2026-10-13T03:00:00.000Z",
    updatedAt: "2026-11-19T03:00:00.000Z",
  },
  {
    id: "edukasi-kurangi",
    title: "Kurangi Sampah dari Rumah",
    slug: "kurangi-sampah-dari-rumah",
    content:
      "Cara paling efektif mengurangi sampah adalah tidak memproduksinya sejak awal. Bawa tas belanja sendiri dan hindari kemasan sekali pakai.\n\nPilih produk dengan kemasan minimal dan gunakan kembali wadah yang masih layak.",
    category: "Pengurangan Sampah",
    imageUrl: null,
    status: "DRAFT",
    authorName: "Operator RW XI",
    createdAt: "2026-11-22T00:30:00.000Z",
    updatedAt: "2026-11-22T00:30:00.000Z",
  },
];

export function getOperatorEducationById(
  id: string,
): OperatorEducationItem | undefined {
  return operatorEducation.find((item) => item.id === id);
}
