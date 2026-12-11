import { published, url, SITE } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function sitemap() {
  const { data }: any = await published().order('published_at', { ascending: false }).limit(1000);
  return [{ url: SITE }, ...(data || []).map((a: any) => ({ url: SITE + url(a), lastModified: a.updated_at }))];
}
