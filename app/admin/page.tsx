'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db';
import { slugify } from '@/lib/util';
import { SettingsTab, CategoriesTab, PagesTab, CommentsTab, UsersTab } from './tabs';
import './admin.css';
const COLS = ['title','slug','excerpt','content','category_id','featured_image','image_caption','image_credit','status','editor_note','is_headline','is_breaking','is_editor_pick','seo_title','seo_description','tags','published_at'];
const STATUS: Record<string, string> = { draft: 'Draft', review: 'Menunggu review', revision: 'Revisi', approved: 'Disetujui', published: 'Terbit', archived: 'Arsip' };
export default function Admin() {
  const [me, setMe] = useState<any>(null), [rows, setRows] = useState<any[]>([]), [cats, setCats] = useState<any[]>([]), [users, setUsers] = useState<any[]>([]);
  const [f, setF] = useState<any>(null), [msg, setMsg] = useState(''), [find, setFind] = useState(''), [status, setStatus] = useState('');
  const [tab, setTab] = useState('artikel'), [pending, setPending] = useState(0);
  async function load() {
    const { data: { user } } = await db.auth.getUser(); if (!user) return setMe(null);
    const { data: p } = await db.from('profiles').select('*').eq('id', user.id).single();
    if (!p?.is_active) return setMsg('Akun belum diaktifkan admin.');
    setMe(p);
    let q = db.from('articles').select('*, article_stats(likes_count,comments_count)').order('updated_at', { ascending: false });
    if (p.role === 'author') q = q.eq('author_id', p.id);
    setRows((await q).data || []);
    setCats((await db.from('categories').select('*').order('sort_order')).data || []);
    setUsers((await db.from('profiles').select('*').order('created_at')).data || []);
    if (p.role !== 'author') setPending((await db.from('comments').select('id', { count: 'exact', head: true }).eq('status', 'pending')).count || 0);
  }
  useEffect(() => { load(); }, []);
  async function login(e: any) {
    e.preventDefault(); const d = new FormData(e.target);
    const { error } = await db.auth.signInWithPassword({ email: String(d.get('email')), password: String(d.get('password')) });
    setMsg(error ? 'Email atau password salah.' : ''); load();
  }
  async function upload(file?: File) {
    if (!file) return;
    setMsg('Mengunggah foto...');
    const path = `${Date.now()}-${slugify(file.name.replace(/\.\w+$/, ''))}.${file.name.split('.').pop()}`;
    const { error } = await db.storage.from('media').upload(path, file);
    if (error) return setMsg(error.message);
    setF((x: any) => ({ ...x, featured_image: db.storage.from('media').getPublicUrl(path).data.publicUrl }));
    setMsg('Foto terunggah. Klik Simpan.');
  }
  async function save(e: any) {
    e.preventDefault();
    const row: any = {}; COLS.forEach(k => { if (f[k] !== undefined) row[k] = f[k] === '' && k !== 'content' && k !== 'tags' ? null : f[k]; });
    row.slug = slugify(f.slug || f.title);
    if (typeof row.tags === 'string') row.tags = row.tags.split(',').map((t: string) => t.trim()).filter(Boolean);
    if (row.published_at) row.published_at = new Date(row.published_at).toISOString();
    const q = f.id ? db.from('articles').update(row).eq('id', f.id) : db.from('articles').insert(row);
    const { data, error } = await q.select();
    if (error || !data?.length) return setMsg(error?.message || 'Anda tidak berhak mengubah artikel ini.');
    setMsg('Tersimpan'); setF(null); load();
  }
  async function remove(r: any) {
    if (!confirm(`Hapus artikel "${r.title}"?`)) return;
    const { data, error } = await db.from('articles').delete().eq('id', r.id).select();
    setMsg(error?.message || (data?.length ? 'Artikel dihapus' : 'Tidak berhak menghapus.')); load();
  }
  const edit = (r: any) => { setMsg(''); setF({ ...r, tags: r.tags?.join(', '), published_at: r.published_at && new Date(+new Date(r.published_at) - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) }); };
  if (!me) return <form className="form" onSubmit={login}><h1>Masuk redaksi</h1><input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required /><button>Masuk</button><p>{msg}</p></form>;
  const editor = me.role !== 'author', manager = me.role === 'super_admin' || me.role === 'admin', canDelete = manager;
  const name = (id: string) => users.find(u => u.id === id)?.full_name || '-';
  const input = (k: string, label: string, area = 0, type = 'text', req = false) => <label>{label}
    {area ? <textarea rows={area} required={req} value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} />
      : <input type={type} required={req} value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} />}</label>;
  const shown = rows.filter(r => r.title.toLowerCase().includes(find.toLowerCase()) && (!status || r.status === status));
  return <>
    <h1>Dashboard redaksi</h1>
    <div className="stats">{[['Total artikel', rows.length], ['Terbit', rows.filter(r => r.status === 'published').length], ['Draft', rows.filter(r => r.status === 'draft').length], ['Menunggu review', rows.filter(r => r.status === 'review').length], ['Total dibaca', rows.reduce((s, r) => s + Number(r.views), 0)], ['Total suka', rows.reduce((s, r) => s + Number(r.article_stats?.likes_count || 0), 0)], ['Komentar menunggu', pending]].map(([l, v]) => <div key={l}><b>{v}</b>{l}</div>)}</div>
    <div className="tabs">
      {([['artikel', 'Artikel', true], ['komentar', `Komentar${pending ? ` (${pending})` : ''}`, editor], ['kategori', 'Kategori', manager], ['halaman', 'Halaman', manager], ['pengaturan', 'Pengaturan', manager], ['pengguna', 'Pengguna', manager]] as [string, string, boolean][])
        .filter(t => t[2]).map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setF(null); setMsg(''); }}>{l}</button>)}
      <button onClick={async () => { await db.auth.signOut(); setMe(null); }}>Keluar</button>
    </div>
    <p role="status">{msg}</p>
    {tab === 'komentar' && editor ? <CommentsTab say={setMsg} onChange={load} />
      : tab === 'kategori' && manager ? <CategoriesTab say={setMsg} onChange={load} />
      : tab === 'halaman' && manager ? <PagesTab say={setMsg} />
      : tab === 'pengaturan' && manager ? <SettingsTab say={setMsg} />
      : tab === 'pengguna' && manager ? <UsersTab me={me} users={users} say={setMsg} reload={load} />
      : f ? <form className="form" onSubmit={save}>
      {input('title', 'Judul', 0, 'text', true)}{input('slug', 'Slug (kosong = otomatis)')}{input('excerpt', 'Ringkasan', 2, 'text', true)}
      {input('content', 'Isi berita (beri baris kosong antar paragraf)', 14)}
      <label>Kategori<select value={f.category_id} onChange={e => setF({ ...f, category_id: e.target.value })}>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Gambar utama (maks 2 MB) <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => upload(e.target.files?.[0])} /></label>
      {f.featured_image && <img src={f.featured_image} alt="Pratinjau" width={240} />}
      {input('image_caption', 'Caption foto')}{input('image_credit', 'Kredit foto')}{input('tags', 'Tag, pisahkan dengan koma')}{input('seo_title', 'SEO title')}{input('seo_description', 'SEO description')}
      <label>Status<select value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>{(editor ? Object.keys(STATUS) : ['draft', 'review']).map(s => <option key={s} value={s}>{STATUS[s]}</option>)}</select></label>
      {editor ? <>{input('editor_note', 'Catatan editor', 2)}{input('published_at', 'Jadwal terbit (kosong = sekarang)', 0, 'datetime-local')}
        {[['is_headline', 'Headline'], ['is_breaking', 'Breaking news'], ['is_editor_pick', 'Pilihan redaksi']].map(([k, l]) => <label key={k}><input type="checkbox" checked={!!f[k]} onChange={e => setF({ ...f, [k]: e.target.checked })} /> {l}</label>)}</>
        : f.editor_note && <p>Catatan editor: {f.editor_note}</p>}
      <button>Simpan</button><button type="button" onClick={() => setF(null)}>Batal</button>
    </form> : <>
      <div className="tabs"><button className="on" onClick={() => { setMsg(''); setF({ status: 'draft', category_id: cats[0]?.id }); }}>+ Buat artikel</button>
        <input placeholder="Cari judul" value={find} onChange={e => setFind(e.target.value)} />
        <select value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter status"><option value="">Semua status</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="table"><table><thead><tr><th>Judul</th><th>Kategori</th><th>Penulis</th><th>Status</th><th>Dibaca</th><th>Suka</th><th>Komentar</th><th>Aksi</th></tr></thead><tbody>
        {shown.map(r => <tr key={r.id}><td>{r.title}</td><td>{cats.find(c => c.id === r.category_id)?.name}</td><td>{name(r.author_id)}</td><td>{STATUS[r.status]}</td><td>{r.views}</td><td>{r.article_stats?.likes_count || 0}</td><td>{r.article_stats?.comments_count || 0}</td>
          <td><div className="act"><button onClick={() => edit(r)}>Edit</button>{canDelete && <button onClick={() => remove(r)}>Hapus</button>}</div></td></tr>)}
        {!shown.length && <tr><td colSpan={8}>Belum ada artikel.</td></tr>}
      </tbody></table></div>
    </>}
  </>;
}
