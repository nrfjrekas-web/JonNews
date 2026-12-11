export const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const ROLE: Record<string, string> = { super_admin: 'Super Admin', admin: 'Admin', editor: 'Editor', author: 'Wartawan/Penulis' };
export const RANK: Record<string, number> = { author: 1, editor: 2, admin: 3, super_admin: 4 };
export const RESERVED = ['admin', 'api', 'cari', 'info', 'sitemap', 'robots', '_next'];
export const hex = (v: string, d: string) => (/^#[0-9a-fA-F]{3,8}$/.test(v || '') ? v : d);
export const safeUrl = (v: string) => (/^https?:\/\//i.test(v || '') ? v : '');
