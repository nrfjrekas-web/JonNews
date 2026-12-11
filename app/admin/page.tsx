'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db';
import './admin.css';
const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const COLS = ['title','slug','excerpt','content','category_id','featured_image','image_caption','image_credit','status','editor_note','is_headline','is_breaking','is_editor_pick','seo_title','seo_description','tags','published_at'];
const STATUS: Record<string, string> = { draft: 'Draft', review: 'Menunggu review', revision: 'Revisi', approved: 'Disetujui', published: 'Terbit', archived: 'Arsip' };
const ROLE: Record<string, string> = { super_admin: 'Super Admin', admin: 'Admin', editor: 'Editor', author: 'Wartawan/Penulis' };
const NEW_USER = { name: '', email: '', password: '', role: 'author' };
export default function Admin() {
  const [me, setMe] = useState<any>(null), [rows, setRows] = useState<any[]>([]), [cats, setCats] = useState<any[]>([]), [users, setUsers] = useState<any[]>([]);
  const [f, setF] = useState<any>(null), [msg, setMsg] = useState(''), [find, setFind] = useState(''), [status, setStatus] = useState('');
  const [tab, setTab] = useState('artikel'), [nu, setNu] = useState(NEW_USER);
  async function load() {
    const { data: { user } } = await db.auth.getUser(); if (!user) return setMe(null);
    const { data: p } = await db.from('profiles').select('*').eq('id', user.id).single();
    if (!p?.is_active) return setMsg('Akun belum diaktifkan admin.');
    setMe(p);
    let q = db.from('articles').select('*').order('updated_at', { ascending: false });
    if (p.role === 'author') q = q.eq('author_id', p.id);
    setRows((await q).data || []);
    setCats((await db.from('categories').select('*').order('sort_order')).data || []);
    setUsers((await db.from('profiles').select('*').order('created_at')).data || []);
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
  async function addUser(e: any) {
    e.preventDefault(); setMsg('Menyimpan...');
    const { data: { session } } = await db.auth.getSession();
    const res = await fetch('/api/users', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${session?.access_token}` }, body: JSON.stringify(nu) });
    const out: any = await res.json().catch(() => ({ error: 'Server bermasalah.' }));
    if (!res.ok) return setMsg(out.error);
    setNu(NEW_USER); setMsg('Pengguna ditambahkan'); load();
  }
  async function setUser(id: string, patch: any) {
    const { error } = await db.from('profiles').update(patch).eq('id', id);
    setMsg(error?.message || 'Tersimpan'); load();
  }
  const edit = (r: any) => { setMsg(''); setF({ ...r, tags: r.tags?.join(', '), published_at: r.published_at && new Date(+new Date(r.published_at) - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) }); };
  if (!me) return <form className="form" onSubmit={login}><h1>Masuk redaksi</h1><input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required /><button>Masuk</button><p>{msg}</p></form>;
  const editor = me.role !== 'author', boss = me.role === 'super_admin', canDelete = boss || me.role === 'admin';
  const name = (id: string) => users.find(u => u.id === id)?.full_name || '-';
  const input = (k: string, label: string, area = 0, type = 'text', req = false) => <label>{label}
    {area ? <textarea rows={area} required={req} value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} />
      : <input type={type} required={req} value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} />}</label>;
  const shown = rows.filter(r => r.title.toLowerCase().includes(find.toLowerCase()) && (!status || r.status === status));
  return <>
    <h1>Dashboard redaksi</h1>
    <div className="stats">{[['Total artikel', rows.length], ['Terbit', rows.filter(r => r.status === 'published').length], ['Draft', rows.filter(r => r.status === 'draft').length], ['Menunggu review', rows.filter(r => r.status === 'review').length], ['Total dibaca', rows.reduce((s, r) => s + Number(r.views), 0)]].map(([l, v]) => <div key={l}><b>{v}</b>{l}</div>)}</div>
    <div className="tabs">
      <button className={tab === 'artikel' ? 'on' : ''} onClick={() => { setTab('artikel'); setF(null); }}>Artikel</button>
      {boss && <button className={tab === 'pengguna' ? 'on' : ''} onClick={() => setTab('pengguna')}>Pengguna</button>}
      <button onClick={async () => { await db.auth.signOut(); setMe(null); }}>Keluar</button>
    </div>
    <p role="status">{msg}</p>
    {tab === 'pengguna' && boss ? <>
      <form className="form" onSubmit={addUser}><h2>Tambah pengguna</h2>
        <input placeholder="Nama lengkap" required value={nu.name} onChange={e => setNu({ ...nu, name: e.target.value })} />
        <input type="email" placeholder="Email" required value={nu.email} onChange={e => setNu({ ...nu, email: e.target.value })} />
        <input type="password" placeholder="Password (minimal 8 karakter)" minLength={8} required autoComplete="new-password" value={nu.password} onChange={e => setNu({ ...nu, password: e.target.value })} />
        <select value={nu.role} onChange={e => setNu({ ...nu, role: e.target.value })}>{['author', 'editor', 'admin'].map(r => <option key={r} value={r}>{ROLE[r]}</option>)}</select>
        <button>Tambah pengguna</button></form>
      <div className="table"><table><thead><tr><th>Nama</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{users.map(u => <tr key={u.id}>
        <td>{u.full_name}</td>
        <td><select disabled={u.id === me.id} value={u.role} onChange={e => setUser(u.id, { role: e.target.value })}>{Object.entries(ROLE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
        <td>{u.is_active ? 'Aktif' : 'Nonaktif'}</td>
        <td className="act">{u.id !== me.id && <button onClick={() => setUser(u.id, { is_active: !u.is_active })}>{u.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>}</td>
      </tr>)}</tbody></table></div>
    </> : f ? <form className="form" onSubmit={save}>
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
      <div className="table"><table><thead><tr><th>Judul</th><th>Kategori</th><th>Penulis</th><th>Status</th><th>Dibaca</th><th>Aksi</th></tr></thead><tbody>
        {shown.map(r => <tr key={r.id}><td>{r.title}</td><td>{cats.find(c => c.id === r.category_id)?.name}</td><td>{name(r.author_id)}</td><td>{STATUS[r.status]}</td><td>{r.views}</td>
          <td><div className="act"><button onClick={() => edit(r)}>Edit</button>{canDelete && <button onClick={() => remove(r)}>Hapus</button>}</div></td></tr>)}
        {!shown.length && <tr><td colSpan={6}>Belum ada artikel.</td></tr>}
      </tbody></table></div>
    </>}
  </>;
}
