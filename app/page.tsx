import Cards from '@/components/Cards';
import { published } from '@/lib/db';
export default async function Home() {
  const q = () => published().order('published_at', { ascending: false });
  const [latest, popular, picks] = await Promise.all([
    q().limit(12),
    published().order('views', { ascending: false }).limit(4), q().eq('is_editor_pick', true).limit(4)]);
  const { data: lead } = await published().order('is_headline', { ascending: false }).order('published_at', { ascending: false }).limit(3);
  return <>
    <Cards items={lead as any[]} big />
    <h2>Berita terbaru</h2><Cards items={latest.data as any[]} />
    <h2>Paling banyak dibaca</h2><Cards items={popular.data as any[]} />
    <h2>Pilihan redaksi</h2><Cards items={picks.data as any[]} />
  </>;
}
