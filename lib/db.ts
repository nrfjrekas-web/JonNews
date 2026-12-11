import { createClient } from '@supabase/supabase-js';
export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const FIELDS = '*, categories!inner(name,slug), profiles(full_name), article_stats(likes_count,comments_count)';
export const published = (fields = FIELDS) =>
  db.from('articles').select(fields).eq('status', 'published').lte('published_at', new Date().toISOString());
export const url = (a: any) => `/${a.categories.slug}/${a.slug}`;
export const date = (d: string) => new Date(d).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) + ' WIB';
