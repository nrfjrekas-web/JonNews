import Link from 'next/link';
import { url, date } from '@/lib/db';
import { getSettings, on } from '@/lib/settings';
export default async function Cards({ items, big = false }: { items: any[]; big?: boolean }) {
  if (!items?.length) return <p>Belum ada berita.</p>;
  const s = await getSettings();
  const meta = (a: any) => [
    on(s.show_views) && `${Number(a.views || 0).toLocaleString('id-ID')} kali dibaca`,
    on(s.likes_enabled) && a.article_stats?.likes_count > 0 && `${a.article_stats.likes_count} suka`,
    on(s.comments_enabled) && a.article_stats?.comments_count > 0 && `${a.article_stats.comments_count} komentar`,
  ].filter(Boolean);
  return <div className={big ? 'lead' : 'grid'}>{items.map(a => (
    <Link key={a.id} href={url(a)} className="card">
      {a.featured_image && <img src={a.featured_image} alt={a.image_caption || a.title} loading={big ? 'eager' : 'lazy'} />}
      <h3>{a.title}</h3><p>{a.excerpt}</p><small>{[a.categories.name, date(a.published_at), ...meta(a)].join(', ')}</small>
    </Link>))}</div>;
}
