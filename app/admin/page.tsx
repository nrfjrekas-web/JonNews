'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db';
const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const COLS = ['id','title','slug','excerpt','content','category_id','featured_image','image_caption','image_credit','status','editor_note','is_headline','is_breaking','is_editor_pick','seo_title','seo_description','tags','published_at'];
export default function Admin() {
  const [me, setMe] = useState<any>(null), [rows, setRows] = useState<any[]>([]), [cats, setCats] = useState<any[]>([]);
  const [f, setF] = useState<any>(null), [msg, setMsg] = useState(''), [find, setFind] = useState('');
  async function load() {
    const { data: { user } } = await db.auth.getUser(); if (!user) return setMe(null);
    const { data: p } = await db.from('profiles').select('*').eq('id', user.id).single();
    if (!p?.is_active) return setMsg('Akun belum diaktifkan admin.');
    setMe(p);
    let q = db.from('articles').select('*').order('updated_at', { ascending: false });
    if (p.role === 'author') q = q.eq('author_id', p.id);
    setRows((await q).data || []);
    setCats((await db.from('categories').select('*').order('sort_order')).data || []);
  }
  useEffect(() => { load(); }, []);
  async function login(e: any) {
    e.preventDefault(); const d = new FormData(e.target);
    const { error } = await db.auth.signInWithPassword({ email: String(d.get('email')), password: String(d.get('password')) });
    setMsg(error ? 'Email atau password salah.' : ''); load();
  }
  async function upload(file?: File) {
    if (!file) return;
    const path = `${Date.now()}-${slugify(file.name.replace(/\.\w+$/, ''))}.${file.name.split('.').pop()}`;
    const { error } = await db.storage.from('media').upload(path, file);
    if (error) return setMsg(error.message);
    setF((x: any) => ({ ...x, featured_image: db.storage.from('media').getPublicUrl(path).data.publicUrl }));
  }
  async function save(e: any) {
    e.preventDefault();
    const row: any = {}; COLS.forEach(k => { if (f[k] !== undefined && f[k] !== '') row[k] = f[k]; });
    row.slug = slugify(f.slug || f.title);
    if (typeof row.tags === 'string') row.tags = row.tags.split(',').map((t: string) => t.trim()).filter(Boolean);
    if (row.published_at) row.published_at = new Date(row.published_at).toISOString();
    const q = f.id ? db.from('articles').update(row).eq('id', f.id) : db.from('articles').insert(row);
    const { data, error } = await q.select();
    if (error || !data?.length) return setMsg(error?.message || 'Anda tidak berhak mengubah artikel ini.');
    setMsg('Tersimpan'); setF(null); load();
  }
  if (!me) return <form className="form" onSubmit={login}><h1>Masuk redaksi</h1><input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required /><button>Masuk</button><p>{msg}</p></form>;
  const editor = me.role !== 'author';
  const input = (k: string, label: string, area = 0, type = 'text', req = false) => <label>{label}<br />
    {area ? <textarea rows={area} style={{ width: '100%' }} required={req} value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} />
      : <input type={type} style={{ width: '100%' }} required={req} value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} />}</label>;
  return <>
    <h1>Dashboard redaksi</h1>
    <p>Total {rows.length}, terbit {rows.filter(r => r.status === 'published').length}, draft {rows.filter(r => r.status === 'draft').length}, menunggu review {rows.filter(r => r.status === 'review').length}, tayangan {rows.reduce((s, r) => s + r.views, 0)}</p>
    <div className="share"><button onClick={() => setF({ status: 'draft', category_id: cats[0]?.id })}>Buat artikel</button>
      <button onClick={async () => { await db.auth.signOut(); setMe(null); }}>Keluar</button><span role="status">{msg}</span></div>
    {f ? <form className="form" onSubmit={save}>
      {input('title', 'Judul', 0, 'text', true)}{input('slug', 'Slug (kosong = otomatis)')}{input('excerpt', 'Ringkasan', 2, 'text', true)}
      {input('content', 'Isi (Markdown: ## subjudul, **tebal**, > kutipan, - daftar; link YouTube di baris sendiri)', 14)}
      <select value={f.category_id} onChange={e => setF({ ...f, category_id: e.target.value })}>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <label>Gambar utama (maks 2 MB) <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => upload(e.target.files?.[0])} /></label>
      {f.featured_image && <img src={f.featured_image} alt="Pratinjau" width={240} />}
      {input('image_caption', 'Caption foto')}{input('image_credit', 'Kredit foto')}{input('tags', 'Tag, pisahkan dengan koma')}{input('seo_title', 'SEO title')}{input('seo_description', 'SEO description')}
      <label>Status <select value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>{(editor ? ['draft','review','revision','approved','published','archived'] : ['draft','review']).map(s => <option key={s}>{s}</option>)}</select></label>
      {editor ? <>{input('editor_note', 'Catatan editor', 2)}{input('published_at', 'Jadwal terbit (kosong = sekarang)', 0, 'datetime-local')}
        {['is_headline','is_breaking','is_editor_pick'].map(k => <label key={k}><input type="checkbox" checked={!!f[k]} onChange={e => setF({ ...f, [k]: e.target.checked })} /> {k.replace('is_', '').replace('_', ' ')}</label>)}</>
        : f.editor_note && <p>Catatan editor: {f.editor_note}</p>}
      <button>Simpan</button><button type="button" onClick={() => setF(null)}>Batal</button>
    </form> : <><input placeholder="Cari judul" value={find} onChange={e => setFind(e.target.value)} />
      <ul>{rows.filter(r => r.title.toLowerCase().includes(find.toLowerCase())).map(r => <li key={r.id}>
        <a href="#edit" onClick={() => setF({ ...r, tags: r.tags?.join(', '), published_at: r.published_at && new Date(+new Date(r.published_at) - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) })}>{r.title}</a> ({r.status}, {r.views} tayangan)</li>)}</ul></>}
  </>;
}
