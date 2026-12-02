-- AlterEnum
-- "Nonaktif" pada area operator: konten tetap tersimpan tetapi tidak
-- ditampilkan di halaman edukasi publik (publik hanya membaca PUBLISHED).
ALTER TYPE "EducationStatus" ADD VALUE 'INACTIVE';
