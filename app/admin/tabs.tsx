'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db';
import { GROUPS, DEFAULTS } from '@/lib/settings-defs';
import { slugify, ROLE, RANK, RESERVED } from '@/lib/util';

/* ---------- Pengaturan situs ---------- */
export function SettingsTab({ say }: any) {
  const [v, setV] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    db.from('site_settings').select('key,value').then(({ data }) => {
      const s = { ...DEFAULTS }; data?.forEach((r: any) => { if (r.key in s && r.value !== '') s[r.key] = r.value; }); setV(s);
    });
  }, []);
  if (!v) return <p>Memuat pengaturan...</p>;
  const set = (k: string, x: string) => setV(o => ({ ...o!, [k]: x }));
  async function up(k: string, file?: File) {
    if (!file) return; say('Mengunggah gambar...');
    const path = `site/${Date.now()}-${slugify(file.name.replace(/\.\w+$/, ''))}.${file.name.split('.').pop()}`;
    const { error } = await db.storage.from('media').upload(path, file);
    if (error) return say(error.message);
    set(k, db.storage.from('media').getPublicUrl(path).data.publicUrl); say('Gambar terunggah. Klik Simpan pengaturan.');
  }
  async function save(e: any) {
    e.preventDefault();
    const rows = Object.entries(v!).map(([key, value]) => ({ key, value: value ?? '', updated_at: new Date().toISOString() }));
    const { error } = await db.from('site_settings').upsert(rows);
    say(error?.message || 'Pengaturan tersimpan. Perubahan langsung tampil di situs.');
  }
  return <form className="form" onSubmit={save}>
    {GROUPS.map(g => <fieldset key={g.title}><legend>{g.title}</legend>
      {g.fields.map(f => <label key={f.k}>{f.type === 'bool' ? '' : f.label}
        {f.type === 'bool' ? <span><input type="checkbox" checked={v[f.k] === '1'} onChange={e => set(f.k, e.target.checked ? '1' : '0')} /> {f.label}</span>
          : f.type === 'area' ? <textarea rows={3} value={v[f.k]} onChange={e => set(f.k, e.target.value)} />
          : f.type === 'color' ? <input type="color" value={v[f.k]} onChange={e => set(f.k, e.target.value)} />
          : f.type === 'image' ? <>{v[f.k] && <img src={v[f.k]} alt="" height={48} style={{ background: '#ccc', padding: 4 }} />}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={e => up(f.k, e.target.files?.[0])} />
            <input value={v[f.k]} onChange={e => set(f.k, e.target.value)} placeholder="atau tempel URL gambar" /></>
          : <input type={f.type === 'number' ? 'number' : 'text'} value={v[f.k]} onChange={e => set(f.k, e.target.value)} />}
        {f.hint && <small>{f.hint}</small>}</label>)}
    </fieldset>)}
    <button>Simpan pengaturan</button>
  </form>;
}

/* ---------- Kategori ---------- */
export function CategoriesTab({ say, onChange }: any) {
  const [rows, setRows] = useState<any[]>([]), [nn, setNn] = useState('');
  const load = async () => setRows((await db.from('categories').select('*').order('sort_order')).data || []);
  useEffect(() => { load(); }, []);
  const ch = (id: string, p: any) => setRows(rs => rs.map(r => r.id === id ? { ...r, ...p } : r));
  async function save(r: any) {
    const { data, error } = await db.from('categories').update({ name: r.name, sort_order: Number(r.sort_order) || 0, is_active: r.is_active }).eq('id', r.id).select();
    say(error?.message || (data?.length ? 'Kategori tersimpan' : 'Tidak berhak mengubah kategori.')); onChange();
  }
  async function add(e: any) {
    e.preventDefault(); const slug = slugify(nn);
    if (!slug || RESERVED.includes(slug)) return say('Nama kategori tidak valid atau bentrok dengan alamat sistem.');
    const max = Math.max(0, ...rows.map(r => Number(r.sort_order) || 0));
    const { error } = await db.from('categories').insert({ name: nn.trim(), slug, sort_order: max + 1, is_active: true });
    say(error?.message || 'Kategori ditambahkan'); setNn(''); load(); onChange();
  }
  async function remove(r: any) {
    if (!confirm(`Hapus kategori "${r.name}"?`)) return;
    const { data, error } = await db.from('categories').delete().eq('id', r.id).select();
    say(error ? `Gagal (kategori mungkin masih dipakai artikel; nonaktifkan saja): ${error.message}` : data?.length ? 'Kategori dihapus' : 'Tidak berhak menghapus.'); load(); onChange();
  }
  return <>
    <form className="form" onSubmit={add}><h2>Tambah kategori</h2>
      <input placeholder="Nama kategori" required value={nn} onChange={e => setNn(e.target.value)} /><button>Tambah</button></form>
    <div className="table"><table><thead><tr><th>Nama</th><th>Alamat</th><th>Urutan</th><th>Aktif</th><th>Aksi</th></tr></thead><tbody>
      {rows.map(r => <tr key={r.id}>
        <td><input value={r.name} onChange={e => ch(r.id, { name: e.target.value })} /></td>
        <td>/{r.slug}</td>
        <td><input type="number" style={{ width: 70 }} value={r.sort_order ?? 0} onChange={e => ch(r.id, { sort_order: e.target.value })} /></td>
        <td><input type="checkbox" checked={!!r.is_active} onChange={e => ch(r.id, { is_active: e.target.checked })} /></td>
        <td><div className="act"><button onClick={() => save(r)}>Simpan</button><button onClick={() => remove(r)}>Hapus</button></div></td></tr>)}
    </tbody></table></div></>;
}

/* ---------- Halaman info ---------- */
export function PagesTab({ say }: any) {
  const [rows, setRows] = useState<any[]>([]), [f, setF] = useState<any>(null);
  const load = async () => setRows((await db.from('site_pages').select('*').order('sort_order')).data || []);
  useEffect(() => { load(); }, []);
  async function save(e: any) {
    e.preventDefault();
    const slug = f.isNew ? slugify(f.slug || f.title) : f.slug;
    if (!slug || !f.title?.trim()) return say('Judul dan alamat wajib diisi.');
    const { error } = await db.from('site_pages').upsert({ slug, title: f.title.trim(), content: f.content || '', is_active: !!f.is_active, sort_order: Number(f.sort_order) || 0, updated_at: new Date().toISOString() });
    if (error) return say(error.message); say('Halaman tersimpan'); setF(null); load();
  }
  async function remove(r: any) {
    if (!confirm(`Hapus halaman "${r.title}"?`)) return;
    const { error } = await db.from('site_pages').delete().eq('slug', r.slug); say(error?.message || 'Halaman dihapus'); load();
  }
  if (f) return <form className="form" onSubmit={save}>
    <label>Judul<input required value={f.title || ''} onChange={e => setF({ ...f, title: e.target.value })} /></label>
    {f.isNew ? <label>Alamat (kosong = otomatis dari judul)<input value={f.slug || ''} onChange={e => setF({ ...f, slug: e.target.value })} /></label> : <p>Alamat: /info/{f.slug}</p>}
    <label>Isi (Markdown, beri baris kosong antar paragraf)<textarea rows={16} value={f.content || ''} onChange={e => setF({ ...f, content: e.target.value })} /></label>
    <label>Urutan di footer<input type="number" value={f.sort_order ?? 0} onChange={e => setF({ ...f, sort_order: e.target.value })} /></label>
    <label><input type="checkbox" checked={!!f.is_active} onChange={e => setF({ ...f, is_active: e.target.checked })} /> Tampilkan di situs</label>
    <button>Simpan</button><button type="button" onClick={() => setF(null)}>Batal</button></form>;
  return <>
    <div className="tabs"><button className="on" onClick={() => setF({ isNew: true, is_active: true, sort_order: rows.length + 1 })}>+ Halaman baru</button></div>
    <div className="table"><table><thead><tr><th>Judul</th><th>Alamat</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
      {rows.map(r => <tr key={r.slug}><td>{r.title}</td><td>/info/{r.slug}</td><td>{r.is_active ? 'Tampil' : 'Disembunyikan'}</td>
        <td><div className="act"><button onClick={() => setF(r)}>Edit</button><button onClick={() => remove(r)}>Hapus</button></div></td></tr>)}
    </tbody></table></div></>;
}

/* ---------- Moderasi komentar ---------- */
export function CommentsTab({ say, onChange }: any) {
  const [rows, setRows] = useState<any[]>([]), [st, setSt] = useState('pending');
  const load = async () => {
    let q = db.from('comments').select('*, articles(title)').order('created_at', { ascending: false }).limit(100);
    if (st) q = q.eq('status', st);
    setRows((await q).data || []);
  };
  useEffect(() => { load(); }, [st]);
  async function mark(id: string, status: string) {
    const { error } = await db.from('comments').update({ status }).eq('id', id); say(error?.message || 'Komentar diperbarui'); load(); onChange();
  }
  async function remove(id: string) {
    if (!confirm('Hapus komentar ini?')) return;
    const { error } = await db.from('comments').delete().eq('id', id); say(error?.message || 'Komentar dihapus'); load(); onChange();
  }
  const L: Record<string, string> = { pending: 'Menunggu', approved: 'Disetujui', spam: 'Spam' };
  return <>
    <div className="tabs"><select value={st} onChange={e => setSt(e.target.value)} aria-label="Filter komentar"><option value="">Semua</option>{Object.entries(L).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
    <div className="table"><table><thead><tr><th>Komentar</th><th>Artikel</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
      {rows.map(r => <tr key={r.id}>
        <td><b>{r.author_name}</b><br />{r.body}<br /><small>{new Date(r.created_at).toLocaleString('id-ID')}</small></td>
        <td>{r.articles?.title}</td><td>{L[r.status]}</td>
        <td><div className="act">{r.status !== 'approved' && <button onClick={() => mark(r.id, 'approved')}>Setujui</button>}
          {r.status !== 'spam' && <button onClick={() => mark(r.id, 'spam')}>Spam</button>}<button onClick={() => remove(r.id)}>Hapus</button></div></td></tr>)}
      {!rows.length && <tr><td colSpan={4}>Tidak ada komentar.</td></tr>}
    </tbody></table></div></>;
}

/* ---------- Pengguna ---------- */
const NEW_USER = { name: '', email: '', password: '', role: 'author' };
export function UsersTab({ me, users, say, reload }: any) {
  const [nu, setNu] = useState(NEW_USER), [emails, setEmails] = useState<Record<string, string>>({}), [names, setNames] = useState<Record<string, string>>({});
  const call = async (method: string, body?: any) => {
    const { data: { session } } = await db.auth.getSession();
    const res = await fetch('/api/users', { method, headers: { 'content-type': 'application/json', authorization: `Bearer ${session?.access_token}` }, body: body ? JSON.stringify(body) : undefined });
    const out: any = await res.json().catch(() => ({ error: 'Server bermasalah.' }));
    return { ok: res.ok, out };
  };
  useEffect(() => { call('GET').then(({ ok, out }) => ok && setEmails(out.emails || {})); }, [users.length]);
  const roles = Object.keys(RANK).filter(r => RANK[r] < RANK[me.role]);
  async function add(e: any) {
    e.preventDefault(); say('Menyimpan...');
    const { ok, out } = await call('POST', nu);
    if (!ok) return say(out.error);
    setNu(NEW_USER); say('Pengguna ditambahkan'); reload();
  }
  async function patch(id: string, p: any, okMsg = 'Tersimpan') {
    const { ok, out } = await call('PATCH', { id, ...p }); say(ok ? okMsg : out.error); reload();
  }
  async function reset(u: any) {
    const pw = prompt(`Password baru untuk ${u.full_name} (minimal 8 karakter):`); if (!pw) return;
    patch(u.id, { password: pw }, 'Password diganti');
  }
  return <>
    <form className="form" onSubmit={add}><h2>Tambah pengguna</h2>
      <input placeholder="Nama lengkap" required value={nu.name} onChange={e => setNu({ ...nu, name: e.target.value })} />
      <input type="email" placeholder="Email" required value={nu.email} onChange={e => setNu({ ...nu, email: e.target.value })} />
      <input type="password" placeholder="Password (minimal 8 karakter)" minLength={8} required autoComplete="new-password" value={nu.password} onChange={e => setNu({ ...nu, password: e.target.value })} />
      <select value={nu.role} onChange={e => setNu({ ...nu, role: e.target.value })}>{roles.map(r => <option key={r} value={r}>{ROLE[r]}</option>)}</select>
      <button>Tambah pengguna</button></form>
    <div className="table"><table><thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{users.map((u: any) => {
      const self = u.id === me.id, manage = !self && RANK[u.role] < RANK[me.role], nm = names[u.id] ?? u.full_name ?? '';
      return <tr key={u.id}>
        <td><input value={nm} onChange={e => setNames({ ...names, [u.id]: e.target.value })} /></td>
        <td>{emails[u.id] || '-'}</td>
        <td>{manage ? <select value={u.role} onChange={e => patch(u.id, { role: e.target.value })}>{roles.map(r => <option key={r} value={r}>{ROLE[r]}</option>)}</select> : ROLE[u.role]}</td>
        <td>{u.is_active ? 'Aktif' : 'Nonaktif'}</td>
        <td><div className="act">{nm !== (u.full_name ?? '') && <button onClick={() => patch(u.id, { name: nm })}>Simpan nama</button>}
          {(manage || self) && <button onClick={() => reset(u)}>Ganti password</button>}
          {manage && <button onClick={() => patch(u.id, { is_active: !u.is_active })}>{u.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>}</div></td>
      </tr>; })}</tbody></table></div></>;
}
