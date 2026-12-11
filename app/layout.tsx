import './globals.css';
import Link from 'next/link';
import { db, published, url, SITE } from '@/lib/db';
import { getSettings, on } from '@/lib/settings';
import { DEFAULTS, SOCIALS, FALLBACK_PAGES } from '@/lib/settings-defs';
import { hex, safeUrl } from '@/lib/util';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE),
    title: { default: `${s.site_name} — ${s.site_tagline}`, template: `%s | ${s.site_name}` },
    description: s.site_description,
    openGraph: { siteName: s.site_name, images: [s.og_image_url] },
  };
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const [{ data: cats }, { data: hot }, { data: pages }] = await Promise.all([
    db.from('categories').select('*').eq('is_active', true).order('sort_order'),
    on(s.show_breaking) ? published().eq('is_breaking', true).limit(3) : Promise.resolve({ data: [] as any[] }),
    db.from('site_pages').select('slug,title').eq('is_active', true).order('sort_order'),
  ]);
  const links: string[][] = pages?.length ? pages.map((p: any) => [p.slug, p.title]) : FALLBACK_PAGES;
  const css = `:root{--navy:${hex(s.primary_color, DEFAULTS.primary_color)};--red:${hex(s.accent_color, DEFAULTS.accent_color)}}`;
  const socials = SOCIALS.filter(([k]) => safeUrl(s[k]));
  return <html lang="id"><head><style dangerouslySetInnerHTML={{ __html: css }} /></head><body>
    <header>
      <div className="wrap top"><Link href="/"><img src={s.logo_url} alt={s.site_name} className="logo" /></Link>
        <form action="/cari"><input name="q" placeholder="Cari berita" aria-label="Cari berita" /><button>Cari</button></form></div>
      <details><summary>Menu</summary></details>
      <nav className="wrap">{cats?.map(c => <Link key={c.id} href={`/${c.slug}`}>{c.name}</Link>)}</nav>
    </header>
    {!!hot?.length && <aside className="breaking"><div className="wrap"><b>Terkini</b><div className="ticker"><span>{hot.map((a: any) => <Link key={a.id} href={url(a)}>{a.title}</Link>)}</span></div></div></aside>} 
    <main className="wrap">{children}</main>
    <footer><div className="wrap"><img src={s.logo_dark_url} alt={s.site_name} className="logo" />
      {s.footer_text && <p className="foot-text">{s.footer_text}</p>}
      <p>{links.map(([slug, title]) => <Link key={slug} href={`/info/${slug}`}>{title}</Link>)}</p>
      {(s.contact_email || s.contact_phone || s.address) && <p className="foot-text">{[s.contact_email, s.contact_phone, s.address].filter(Boolean).join(' | ')}</p>}
      {!!socials.length && <p>{socials.map(([k, n]) => <a key={k} href={safeUrl(s[k])} target="_blank" rel="noopener noreferrer">{n}</a>)}</p>}
      <p className="foot-text">{s.copyright_text || `© ${new Date().getFullYear()} ${s.site_name}`}</p></div></footer>
  </body></html>;
}
