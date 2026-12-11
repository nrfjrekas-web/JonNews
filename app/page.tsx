import Cards from '@/components/Cards';
import { published } from '@/lib/db';
import { getSettings, on } from '@/lib/settings';
export default async function Home() {
  const s = await getSettings();
  const n = Math.min(48, Math.max(1, Number(s.home_latest_count) || 12));
  const q = () => published().order('published_at', { ascending: false });
  const [latest, popular, picks, lead] = await Promise.all([
    q().limit(n),
    on(s.show_popular) ? published().order('views', { ascending: false }).limit(4) : null,
    on(s.show_picks) ? q().eq('is_editor_pick', true).limit(4) : null,
    published().order('is_headline', { ascending: false }).order('published_at', { ascending: false }).limit(3)]);
  return <>
    <Cards items={lead.data as any[]} big />
    <h2>Berita terbaru</h2><Cards items={latest.data as any[]} />
    {popular && <><h2>Paling banyak dibaca</h2><Cards items={popular.data as any[]} /></>}
    {picks && <><h2>Pilihan redaksi</h2><Cards items={picks.data as any[]} /></>}
  </>;
}
