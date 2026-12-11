'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db';
const vid = () => {
  try {
    let v = localStorage.getItem('jn_vid');
    if (!v) { v = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now()); localStorage.setItem('jn_vid', v); }
    return v;
  } catch { return 'anon-' + Math.random().toString(36).slice(2) + Date.now(); }
};
const when = (d: string) => new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
export default function Engage({ id, likes, initial, likesOn, commentsOn }: { id: string; likes: number; initial: any[]; likesOn: boolean; commentsOn: boolean }) {
  const [n, setN] = useState(likes), [liked, setLiked] = useState(false), [busy, setBusy] = useState(false);
  const [list, setList] = useState<any[]>(initial), [name, setName] = useState(''), [body, setBody] = useState(''), [hp, setHp] = useState('');
  const [note, setNote] = useState(''), [sending, setSending] = useState(false);
  useEffect(() => {
    try { setName(localStorage.getItem('jn_name') || ''); } catch {}
    if (likesOn) db.rpc('has_liked', { aid: id, vid: vid() }).then(({ data }) => setLiked(!!data));
  }, [id, likesOn]);
  async function like() {
    if (busy) return; setBusy(true); setNote('');
    const { data, error } = await db.rpc('toggle_like', { aid: id, vid: vid() });
    setBusy(false);
    if (error) return setNote(error.message);
    setLiked(data.liked); setN(data.count);
  }
  async function send(e: any) {
    e.preventDefault(); setSending(true); setNote('');
    const { data, error } = await db.rpc('add_comment', { aid: id, vid: vid(), nm: name, msg: body, hp });
    setSending(false);
    if (error) return setNote(error.message);
    try { localStorage.setItem('jn_name', name); } catch {}
    setBody('');
    if (data.status === 'approved' && data.comment) { setList(l => [data.comment, ...l]); setNote('Komentar terkirim.'); }
    else setNote('Komentar terkirim dan menunggu persetujuan redaksi.');
  }
  return <section className="engage">
    {likesOn && <button type="button" className={liked ? 'like on' : 'like'} onClick={like} disabled={busy} aria-pressed={liked}>
      {liked ? '♥ Disukai' : '♡ Suka'} · {n.toLocaleString('id-ID')}</button>}
    {commentsOn && <>
      <h2>Komentar ({list.length})</h2>
      <form className="form" onSubmit={send}>
        <input placeholder="Nama" required minLength={2} maxLength={50} value={name} onChange={e => setName(e.target.value)} autoComplete="nickname" />
        <textarea rows={4} placeholder="Tulis komentar yang sopan dan relevan" required minLength={2} maxLength={1000} value={body} onChange={e => setBody(e.target.value)} />
        <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={e => setHp(e.target.value)} />
        <button disabled={sending}>{sending ? 'Mengirim...' : 'Kirim komentar'}</button>
      </form>
      {!list.length && <p>Belum ada komentar. Jadilah yang pertama.</p>}
      {list.map(c => <div key={c.id} className="comment"><b>{c.author_name}</b> <small>{when(c.created_at)}</small><p>{c.body}</p></div>)}
    </>}
    <p role="status">{note}</p>
  </section>;
}
