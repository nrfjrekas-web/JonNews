import Link from 'next/link';
import Cards from './Cards';
export default function List({ items, page, sort, base }: { items: any[]; page: number; sort: string; base: string }) {
  return <>
    <p><Link href={`${base}sort=baru`}>Terbaru</Link> | <Link href={`${base}sort=populer`}>Terpopuler</Link></p>
    <Cards items={items} />
    <p>{page > 1 && <Link href={`${base}sort=${sort}&page=${page - 1}`}>Sebelumnya </Link>}
      {items?.length === 12 && <Link href={`${base}sort=${sort}&page=${page + 1}`}>Berikutnya</Link>}</p>
  </>;
}
