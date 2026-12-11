export type Field = { k: string; label: string; def: string; type?: 'text' | 'area' | 'color' | 'bool' | 'number' | 'image'; hint?: string };
export const GROUPS: { title: string; fields: Field[] }[] = [
  { title: 'Identitas situs', fields: [
    { k: 'site_name', label: 'Nama situs', def: 'JonNews' },
    { k: 'site_tagline', label: 'Slogan', def: 'Informasi Cepat, Berita Terpercaya' },
    { k: 'site_description', label: 'Deskripsi situs (SEO)', type: 'area', def: 'Portal berita dan media digital JonNews.' },
    { k: 'logo_url', label: 'Logo (latar terang)', type: 'image', def: '/logo.png' },
    { k: 'logo_dark_url', label: 'Logo (latar gelap, footer)', type: 'image', def: '/logo-dark.png' },
    { k: 'og_image_url', label: 'Gambar default saat dibagikan', type: 'image', def: '/og.jpg' },
  ] },
  { title: 'Warna', fields: [
    { k: 'primary_color', label: 'Warna utama', type: 'color', def: '#0b1f5c' },
    { k: 'accent_color', label: 'Warna aksen', type: 'color', def: '#d90b0b' },
  ] },
  { title: 'Beranda & daftar berita', fields: [
    { k: 'show_breaking', label: 'Tampilkan bar berita terkini', type: 'bool', def: '1' },
    { k: 'breaking_label', label: 'Label bar berita terkini', def: 'Terkini' },
    { k: 'home_latest_count', label: 'Jumlah berita terbaru di beranda', type: 'number', def: '12' },
    { k: 'show_popular', label: 'Tampilkan "Paling banyak dibaca"', type: 'bool', def: '1' },
    { k: 'show_picks', label: 'Tampilkan "Pilihan redaksi"', type: 'bool', def: '1' },
    { k: 'per_page', label: 'Berita per halaman (kategori & pencarian)', type: 'number', def: '12' },
  ] },
  { title: 'Interaksi pembaca', fields: [
    { k: 'show_views', label: 'Tampilkan jumlah dibaca', type: 'bool', def: '1' },
    { k: 'likes_enabled', label: 'Aktifkan tombol suka', type: 'bool', def: '1' },
    { k: 'comments_enabled', label: 'Aktifkan komentar', type: 'bool', def: '1' },
    { k: 'comments_moderation', label: 'Komentar harus disetujui redaksi dulu', type: 'bool', def: '1', hint: 'Komentar berisi tautan selalu menunggu persetujuan.' },
    { k: 'comments_banned_words', label: 'Kata terlarang (pisahkan koma)', type: 'area', def: '', hint: 'Komentar yang memuat kata ini otomatis ditandai spam.' },
  ] },
  { title: 'Kontak & media sosial', fields: [
    { k: 'contact_email', label: 'Email redaksi', def: '' },
    { k: 'contact_phone', label: 'Telepon / WhatsApp', def: '' },
    { k: 'address', label: 'Alamat redaksi', type: 'area', def: '' },
    { k: 'facebook_url', label: 'Facebook (URL)', def: '' },
    { k: 'instagram_url', label: 'Instagram (URL)', def: '' },
    { k: 'x_url', label: 'X / Twitter (URL)', def: '' },
    { k: 'youtube_url', label: 'YouTube (URL)', def: '' },
    { k: 'tiktok_url', label: 'TikTok (URL)', def: '' },
  ] },
  { title: 'Footer', fields: [
    { k: 'footer_text', label: 'Teks footer', type: 'area', def: '' },
    { k: 'copyright_text', label: 'Teks hak cipta', def: '' },
  ] },
];
export const DEFAULTS: Record<string, string> = Object.fromEntries(GROUPS.flatMap(g => g.fields).map(f => [f.k, f.def]));
export const SOCIALS: [string, string][] = [['facebook_url', 'Facebook'], ['instagram_url', 'Instagram'], ['x_url', 'X'], ['youtube_url', 'YouTube'], ['tiktok_url', 'TikTok']];
export const FALLBACK_PAGES = [['tentang', 'Tentang Kami'], ['redaksi', 'Redaksi'], ['pedoman', 'Pedoman Media Siber'], ['kontak', 'Kontak'], ['privasi', 'Kebijakan Privasi'], ['syarat', 'Syarat Penggunaan'], ['disclaimer', 'Disclaimer']];
