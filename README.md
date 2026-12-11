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

## Mengelola pengguna dan kategori
Lewat Supabase Table Editor: `profiles` (role, is_active) dan `categories`.

## Belum termasuk
Editor visual (sekarang Markdown), halaman kelola pengguna/kategori/media/pengaturan, preview sebelum terbit,
grafik tayangan, log aktivitas, revisi artikel, newsletter, halaman penulis, rate limit tayangan.
Redirect slug lama memakai 308 (setara 301 untuk SEO).
