'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db';
export default function Share({ id, link, title }: { id: string; link: string; title: string }) {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    try { const k = 'jn_v_' + id; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch {}
    db.rpc('add_view', { aid: id }).then(() => {});
  }, [id]);
  const u = encodeURIComponent(link), t = encodeURIComponent(title);
  const list = [['WhatsApp', `https://wa.me/?text=${t}%20${u}`], ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ['Telegram', `https://t.me/share/url?url=${u}&text=${t}`], ['X', `https://twitter.com/intent/tweet?url=${u}&text=${t}`]];
  const copy = () => navigator.clipboard.writeText(link).then(() => setMsg('Link tersalin'), () => setMsg('Gagal menyalin'));
  const share = () => navigator.share ? navigator.share({ title, url: link }).catch(() => {}) : setMsg('Pilih salah satu tombol di samping');
  return <div className="share">
    <button onClick={share}>Bagikan</button>
    {list.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noopener">{n}</a>)}
    <button onClick={copy}>Salin Link</button><span role="status">{msg}</span>
  </div>;
}
