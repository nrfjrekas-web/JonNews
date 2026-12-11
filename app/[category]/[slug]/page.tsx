import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Markdown from 'react-markdown';
import Share from '@/components/Share';
import Cards from '@/components/Cards';
import Engage from '@/components/Engage';
import { getSettings, on } from '@/lib/settings';
import { db, published, url, date, SITE } from '@/lib/db';
const get = async (slug: string): Promise<any> => (await published().eq('slug', slug).maybeSingle()).data;
export async function generateMetadata({ params }: any) {
  const a = await get((await params).slug); if (!a) return {};
  const title = a.seo_title || a.title, description = a.seo_description || a.excerpt, images = [a.featured_image || (await getSettings()).og_image_url];
  return { title, description, alternates: { canonical: url(a) },
    openGraph: { type: 'article', siteName: (await getSettings()).site_name, title, description, url: url(a), images, publishedTime: a.published_at },
    twitter: { card: 'summary_large_image', title, description, images } };
}
export default async function Article({ params }: any) {
  const { slug, category } = await params;
  const a = await get(slug);
  if (!a) {
    const { data: h } = await db.from('article_slug_history').select('article_id').eq('old_slug', slug).maybeSingle();
    const { data: n }: any = h ? await published().eq('id', h.article_id).maybeSingle() : { data: null };
    if (n) permanentRedirect(url(n));
    notFound();
  }
  if (category !== a.categories.slug) permanentRedirect(url(a));
  const s = await getSettings();
  const likesOn = on(s.likes_enabled), commentsOn = on(s.comments_enabled);
  const { data: comments } = commentsOn ? await db.rpc('list_comments', { aid: a.id }) : { data: [] as any[] };
  const { data: related } = await published().eq('category_id', a.category_id).neq('id', a.id).order('published_at', { ascending: false }).limit(3);
  const { data: popular } = await published().neq('id', a.id).order('views', { ascending: false }).limit(3);
  const ld = [{ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title, image: a.featured_image, datePublished: a.published_at, dateModified: a.updated_at, author: { '@type': 'Person', name: a.profiles?.full_name } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: a.categories.name, item: `${SITE}/${category}` }, { '@type': 'ListItem', position: 2, name: a.title, item: SITE + url(a) }] }];
  return <><article className="article">
    <p><Link href="/">Beranda</Link> / <Link href={`/${category}`}>{a.categories.name}</Link></p>
    <h1>{a.title}</h1><p>{a.excerpt}</p>
    <small>Oleh {a.profiles?.full_name}. Terbit {date(a.published_at)}, diperbarui {date(a.updated_at)}. </small>
    <p className="stats-bar">{[on(s.show_views) && `${Number(a.views || 0).toLocaleString('id-ID')} kali dibaca`,
      likesOn && `${a.article_stats?.likes_count || 0} suka`, commentsOn && `${a.article_stats?.comments_count || 0} komentar`].filter(Boolean).join(' · ')}</p>
    {a.featured_image && <figure style={{ margin: '16px 0' }}><img src={a.featured_image} alt={a.image_caption || a.title} /><figcaption>{a.image_caption} {a.image_credit && `(Foto: ${a.image_credit})`}</figcaption></figure>}
    {a.content.split(/\n{2,}/).map((block: string, i: number) => {
      const yt = block.trim().match(/^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})\S*$/);
      return yt ? <iframe key={i} src={`https://www.youtube-nocookie.com/embed/${yt[1]}`} title="Video" allowFullScreen /> : <Markdown key={i}>{block}</Markdown>;
    })}
    <Share id={a.id} link={SITE + url(a)} title={a.title} />
    <Engage id={a.id} likes={a.article_stats?.likes_count || 0} initial={(comments as any[]) || []} likesOn={likesOn} commentsOn={commentsOn} />
    <p>{a.tags?.map((t: string) => <Link key={t} href={`/cari?tag=${encodeURIComponent(t)}`} style={{ marginRight: 12 }}>#{t}</Link>)}</p>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
  </article>
    <h2>Artikel terkait</h2><Cards items={related as any[]} />
    <h2>Populer</h2><Cards items={popular as any[]} /></>;
}
