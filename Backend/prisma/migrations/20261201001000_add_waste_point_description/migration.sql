-- Kolom deskripsi opsional untuk titik sampah. Form operator sudah memakai
-- field ini (keterangan singkat lokasi/prioritas), tetapi model belum
-- menyimpannya sehingga isian pengguna akan hilang tanpa kolom ini.
ALTER TABLE "waste_points" ADD COLUMN "description" TEXT;
