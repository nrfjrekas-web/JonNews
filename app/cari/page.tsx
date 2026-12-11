import List from '@/components/List';
import { published } from '@/lib/db';
export const metadata = { title: 'Pencarian', robots: { index: false } };
export default async function Search({ searchParams }: any) {
  const sp = await searchParams;
  const term = String(sp.q || '').replace(/[,()%*\\]/g, ' ').trim(), tag = String(sp.tag || '');
  const page = Math.max(1, Number(sp.page) || 1), sort = sp.sort === 'populer' ? 'populer' : 'baru';
  let q = published();
  if (term) q = q.or(`title.ilike.%${term}%,excerpt.ilike.%${term}%,content.ilike.%${term}%`);
  if (tag) q = q.contains('tags', [tag]);
  const { data } = await q.order(sort === 'populer' ? 'views' : 'published_at', { ascending: false }).range((page - 1) * 12, page * 12 - 1);
  return <><h1>{tag ? `Topik: ${tag}` : `Hasil pencarian: ${term}`}</h1>
    <List items={data as any[]} page={page} sort={sort} base={`/cari?${new URLSearchParams(tag ? { tag } : { q: term })}&`} /></>;
}
