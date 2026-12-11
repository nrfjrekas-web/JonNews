# JonNews
## 1. Supabase
1. supabase.com > New project.
2. SQL Editor > tempel seluruh `supabase/schema.sql` > Run (sekali saja).
3. Authentication > Sign In / Providers: matikan "Allow new users to sign up".
4. Authentication > Users > Add user (email + password, Auto Confirm).
5. Jadikan Super Admin (SQL Editor):
   update profiles set role='super_admin', is_active=true, full_name='Nama Anda'
   where id=(select id from auth.users where email='email@anda.com');
6. Project Settings > API: salin Project URL dan anon/publishable key. JANGAN pakai service_role.

### 1b. Migrasi v2 (WAJIB sebelum menjalankan versi ini)
SQL Editor > tempel seluruh `supabase/migration_v2.sql` > Run. Aman diulang. Isinya: pengaturan situs, halaman info,
suka, komentar, dan hak akses admin untuk kategori. Setelah itu, di Cloudflare tambahkan variabel `SUPABASE_SECRET_KEY`
(service_role, hanya sebagai secret server, jangan pakai prefix NEXT_PUBLIC) agar tombol tambah/ubah pengguna berfungsi.

## 2. Jalankan lokal (Node.js 20+)
    cp .env.example .env.local   # isi URL dan key
    npm install
    npm run dev                  # http://localhost:3000, dashboard di /admin

## 3. Push ke GitHub
Pertama kali (repository kosong sudah dibuat di github.com/new):

    git init
    git add .
    git commit -m "JonNews v1"
    git branch -M main
    git remote add origin https://github.com/USERNAME/jonnews.git
    git push -u origin main

Sudah pernah push: timpa folder lama dengan isi zip ini, lalu

    git add .
    git commit -m "siap Cloudflare"
    git push

## 4. Worker (aplikasi)
Cloudflare > Workers & Pages > Create > impor repository `jonnews`, nama `jonnews-app`.
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Build variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_SITE_URL=https://jonnews.pages.dev

## 5. Pages (alamat jonnews.pages.dev), setelah Worker berhasil
Project Pages `jonnews` > Settings:
- Build: Root directory `pages-proxy`, Build command kosong, Output directory `public`
- Bindings > Service binding: nama `APP`, service `jonnews-app`
Lalu Deployments > Retry deployment.

## Mengelola situs lewat /admin
- Artikel: tulis, jadwalkan, lihat jumlah dibaca, suka, dan komentar per artikel.
- Komentar: setujui, tandai spam, atau hapus. Mode moderasi diatur di Pengaturan.
- Kategori (Admin): tambah, ganti nama, urutkan, aktif/nonaktif, hapus. Alamat kategori tidak bisa diganti setelah dibuat.
- Halaman (Admin): isi Tentang, Redaksi, Kontak, dst (Markdown), tambah halaman baru, atur urutan footer.
- Pengaturan (Admin): nama, slogan, logo, warna, kontak, media sosial, footer, jumlah berita, serta saklar dibaca/suka/komentar.
- Pengguna (Admin): tambah, ganti nama, ganti peran, aktif/nonaktif, ganti password. Admin hanya mengelola Editor dan Penulis;
  Super Admin juga mengelola Admin.

## Pembaca
Halaman artikel menampilkan jumlah dibaca, tombol suka, dan komentar. Suka dibatasi satu per perangkat (ID acak di browser).
Komentar memakai jebakan bot, batas kecepatan, daftar kata terlarang, dan tautan otomatis masuk moderasi.

## Belum termasuk
Editor visual (sekarang Markdown), pustaka media, preview sebelum terbit,
grafik tayangan, log aktivitas, revisi artikel, newsletter, halaman penulis, rate limit tayangan.
Redirect slug lama memakai 308 (setara 301 untuk SEO).
