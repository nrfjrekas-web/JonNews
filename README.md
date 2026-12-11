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

## 2. Jalankan lokal (Node.js 20+)
    cp .env.example .env.local   # isi URL dan key
    npm install
    npm run dev                  # http://localhost:3000, dashboard di /admin

## 3. Push ke GitHub
Buat repository kosong di github.com/new (tanpa README), lalu di folder jonnews:

    git init
    git add .
    git commit -m "JonNews v1"
    git branch -M main
    git remote add origin https://github.com/USERNAME/jonnews.git
    git push -u origin main

Saat diminta password, pakai Personal Access Token, atau login lewat browser.
Update berikutnya: `git add . && git commit -m "pesan" && git push`

## 4. Online (Vercel)
vercel.com > Add New Project > import repo > isi 3 Environment Variables dari `.env.example`
(NEXT_PUBLIC_SITE_URL = domain produksi) > Deploy. Setelah URL didapat, perbarui variabel itu lalu Redeploy.
Preview WhatsApp hanya bisa diuji di URL publik.

## Mengelola pengguna dan kategori
Lewat Supabase Table Editor: `profiles` (role, is_active) dan `categories`.

## Belum termasuk
Editor visual (sekarang Markdown), halaman kelola pengguna/kategori/media/pengaturan, preview sebelum terbit,
grafik tayangan, log aktivitas, revisi artikel, newsletter, halaman penulis, rate limit tayangan.
Redirect slug lama memakai 308 (setara 301 untuk SEO).
