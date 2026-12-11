import { notFound } from 'next/navigation';
import Markdown from 'react-markdown';
import { db } from '@/lib/db';
import { FALLBACK_PAGES } from '@/lib/settings-defs';
export default async function Info({ params }: any) {
  const slug = (await params).page;
  const { data: p, error } = await db.from('site_pages').select('*').eq('slug', slug).maybeSingle();
  // error = tabel belum ada (migrasi belum dijalankan): pakai daftar bawaan
  const title = error ? FALLBACK_PAGES.find(x => x[0] === slug)?.[1] : p?.title;
  if (!title) notFound();
  return <article className="article"><h1>{title}</h1>
    {p?.content?.trim() ? <Markdown>{p.content}</Markdown> : <p>Isi halaman ini belum diisi redaksi.</p>}</article>;
}
