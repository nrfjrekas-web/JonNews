import { notFound } from 'next/navigation';
import List from '@/components/List';
import { db, published } from '@/lib/db';
const get = async (slug: string) => (await db.from('categories').select('*').eq('slug', slug).eq('is_active', true).maybeSingle()).data;
export async function generateMetadata({ params }: any) {
  const { category } = await params; const c = await get(category);
  return { title: c?.name, alternates: { canonical: `/${category}` } };
}
export default async function Category({ params, searchParams }: any) {
  const { category } = await params, sp = await searchParams;
  const c = await get(category); if (!c) notFound();
  const page = Math.max(1, Number(sp.page) || 1), sort = sp.sort === 'populer' ? 'populer' : 'baru';
  const { data } = await published().eq('category_id', c.id).order(sort === 'populer' ? 'views' : 'published_at', { ascending: false }).range((page - 1) * 12, page * 12 - 1);
  return <><h1>{c.name}</h1><List items={data as any[]} page={page} sort={sort} base={`/${category}?`} /></>;
}
