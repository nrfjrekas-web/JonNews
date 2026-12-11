import Link from 'next/link';
import { url, date } from '@/lib/db';
export default function Cards({ items, big = false }: { items: any[]; big?: boolean }) {
  if (!items?.length) return <p>Belum ada berita.</p>;
  return <div className={big ? 'lead' : 'grid'}>{items.map(a => (
    <Link key={a.id} href={url(a)} className="card">
      {a.featured_image && <img src={a.featured_image} alt={a.image_caption || a.title} loading={big ? 'eager' : 'lazy'} />}
      <h3>{a.title}</h3><p>{a.excerpt}</p><small>{a.categories.name}, {date(a.published_at)}, {Number(a.views || 0).toLocaleString("id-ID")} kali dibaca</small>
    </Link>))}</div>;
}
