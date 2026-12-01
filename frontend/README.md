# SI-PANTAS — Frontend

Frontend **Sistem Informasi Pemantauan Sampah RW XI Kelurahan Temas**.
Backend (Express + Prisma + PostgreSQL) berada di folder `../Backend` dan
dikerjakan terpisah.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4 + design token di `src/app/globals.css`
- Leaflet + OpenStreetMap untuk peta
- Poppins via `next/font`

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000

Halaman edukasi mengambil data dari backend Express. Jalankan backend lebih
dulu, lalu siapkan `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

```env
API_BASE_URL=http://localhost:5000/api/v1
```

Variabel ini hanya dipakai di server (Server Component), jadi tidak perlu
prefix `NEXT_PUBLIC_`.

## Cek dari HP lewat ngrok

Jalankan dua terminal:

```bash
# terminal 1
npm run dev

# terminal 2
npm run tunnel
```

Ambil URL publiknya di http://127.0.0.1:4040 (atau dari output terminal).
Catatan:

- URL ngrok gratis **berubah setiap kali tunnel dijalankan ulang**.
- Saat pertama dibuka di HP, ngrok menampilkan halaman peringatan —
  tekan **Visit Site**.
- Domain ngrok sudah diizinkan di `next.config.ts` (`allowedDevOrigins`),
  sehingga aset dan hot reload tetap jalan lewat terowongan.

## Struktur

```
src/app/(warga)/          halaman warga (URL di akar situs)
  page.tsx               Beranda
  peta/                  Peta Titik Sampah + detail titik
  status/                Status & Laporan Warga + detail laporan
  edukasi/               Pusat Edukasi + artikel
  bantuan/               Kontak RW XI + tombol WhatsApp
  privasi/               Kebijakan privasi
src/app/operator/        area operator (URL /operator)
src/app/tps/             tugas TPS berbasis token (URL /tps/[token])
src/components/operator/ komponen area operator (shell + dashboard + laporan)
src/components/ui/       komponen dasar (Button, Badge, Card, dst.)
src/components/layout/   kerangka halaman (header, footer, ComingSoon)
src/components/warga/    komponen isi halaman warga
src/lib/mock/warga/      data contoh halaman warga
src/lib/mock/operator/   data contoh halaman operator
src/lib/status.ts        label & warna status (satu sumber)
src/types/api.ts         draf kontrak API untuk backend
```

## Status halaman

| Rute | Keterangan |
|---|---|
| `/` | Beranda (ITERASI 2) |
| `/peta` · `/peta/[id]` | Peta titik + detail titik |
| `/status` · `/status/[kode]` | Daftar laporan + timeline status |
| `/edukasi` · `/edukasi/[slug]` | Pusat edukasi + artikel |
| `/bantuan` | Kontak pengurus RW XI + tombol WhatsApp |
| `/privasi` | Masih halaman sementara |
| `/kontak` | Dialihkan (redirect) ke `/bantuan` |
| `/operator` | Dashboard operator (ITERASI 2) |
| `/operator/laporan` · `/operator/laporan/[id]` | Daftar laporan (filter periode & status, paginasi) dan detail laporan |
| `/operator/laporan/baru` | Form tambah laporan (pilih titik, satu grup pengangkutan) |
| `/operator/titik-sampah` · `/operator/titik-sampah/baru` · `/operator/titik-sampah/[id]` | Daftar titik (kartu + aktif/nonaktif) dan form tambah/edit titik |
| `/operator/edukasi` · `/operator/edukasi/baru` · `/operator/edukasi/[id]` | Pusat edukasi operator: tabel materi + form tambah/edit dengan pratinjau |
| `/operator/akun` · `/operator/akun/baru` · `/operator/akun/[id]` | Akun operator (admin): tabel akun + form tambah/edit |
| `/masuk` | Halaman login operator (terhubung ke `POST /api/v1/auth/login` lewat BFF) |
| `/tps/[token]` | Tugas pengangkutan TPS: tandai titik yang sudah diangkut (token contoh: `demo-mulai`, `demo-proses`, `demo-selesai`) |

## Data

### Login operator

Login operator memakai backend Express melalui Route Handler Next.js (pola
BFF). Browser memanggil origin yang sama, bukan backend langsung:

| Route Handler | Fungsi |
|---|---|
| `POST /api/auth/login` | Meneruskan kredensial ke `POST /api/v1/auth/login`, menolak akun non-OPERATOR, lalu menyimpan token di cookie httpOnly |
| `GET /api/auth/session` | Memvalidasi access token ke `GET /api/v1/auth/me`; bila kedaluwarsa, memperbarui sesi lewat refresh token |
| `POST /api/auth/logout` | Mencabut refresh token di backend dan menghapus semua cookie sesi |

Cookie yang dipasang: `sipantas_operator` (penanda), `sipantas_access_token`,
dan `sipantas_refresh_token`. Semuanya **httpOnly** dan tidak dapat dibaca
JavaScript browser.

Area `/operator` dilindungi `src/proxy.ts` (Proxy Next.js 16, dulu Middleware).
Tanpa cookie penanda dan refresh token, pengunjung dialihkan ke `/masuk`;
sebaliknya `/masuk` dialihkan ke `/operator` bila sudah masuk. Pemeriksaan di
proxy hanya *optimistic check*: validasi sesungguhnya tetap dilakukan backend
pada setiap request API. Bila sesi tidak lagi valid, sidebar memanggil
`GET /api/auth/session`, menerima 401, lalu mengarahkan pengguna kembali ke
halaman masuk.


Data edukasi (`/edukasi` dan `/edukasi/[slug]`) sudah memakai API publik
backend lewat `src/lib/edukasi.ts`:

- `GET /api/v1/public/education` — daftar konten PUBLISHED
- `GET /api/v1/public/education/:slug` — detail artikel

Sisanya masih **mock** di `src/lib/mock/` dan mengikuti bentuk di
`src/types/api.ts`. Saat API Express siap untuk fitur lain, ganti sumber data
di halaman — komponen tidak perlu diubah.
