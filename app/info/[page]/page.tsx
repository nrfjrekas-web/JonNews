import { notFound } from 'next/navigation';
const T: Record<string, string> = { tentang: 'Tentang JonNews', redaksi: 'Susunan Redaksi', pedoman: 'Pedoman Pemberitaan Media Siber', kontak: 'Kontak Redaksi', privasi: 'Kebijakan Privasi', syarat: 'Syarat Penggunaan', disclaimer: 'Disclaimer' };
export default async function Info({ params }: any) {
  const t = T[(await params).page]; if (!t) notFound();
  return <article className="article"><h1>{t}</h1><p>Isi halaman ini belum diisi redaksi.</p></article>;
}
