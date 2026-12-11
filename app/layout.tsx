import './globals.css';
import Link from 'next/link';
import { db, published, url, SITE } from '@/lib/db';
export const dynamic = 'force-dynamic';
export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'JonNews — Informasi Cepat, Berita Terpercaya', template: '%s | JonNews' },
  description: 'Portal berita dan media digital JonNews.',
  openGraph: { siteName: 'JonNews', images: ['/og.jpg'] },
};
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { data: cats } = await db.from('categories').select('*').eq('is_active', true).order('sort_order');
  const { data: hot } = await published().eq('is_breaking', true).limit(3);
  return <html lang="id"><body>
    <header>
      <div className="wrap top"><Link href="/"><img src="/logo.png" alt="JonNews" className="logo" /></Link>
        <form action="/cari"><input name="q" placeholder="Cari berita" aria-label="Cari berita" /><button>Cari</button></form></div>
      <details><summary>Menu</summary></details>
      <nav className="wrap">{cats?.map(c => <Link key={c.id} href={`/${c.slug}`}>{c.name}</Link>)}</nav>
    </header>
    {!!hot?.length && <aside className="breaking"><div className="wrap"><b>Terkini</b>{hot.map((a: any) => <Link key={a.id} href={url(a)}>{a.title}</Link>)}</div></aside>}
    <main className="wrap">{children}</main>
    <footer><div className="wrap"><img src="/logo-dark.png" alt="JonNews" className="logo" />
      <p>{[['tentang','Tentang Kami'],['redaksi','Redaksi'],['pedoman','Pedoman Media Siber'],['kontak','Kontak'],['privasi','Kebijakan Privasi'],['syarat','Syarat Penggunaan'],['disclaimer','Disclaimer']].map(([s,n]) => <Link key={s} href={`/info/${s}`}>{n}</Link>)}</p></div></footer>
  </body></html>;
}
