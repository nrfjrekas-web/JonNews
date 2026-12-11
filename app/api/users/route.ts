import { createClient } from '@supabase/supabase-js';
import { RANK } from '@/lib/util';
const fail = (error: string, status = 400) => Response.json({ error }, { status });
// Hanya Admin dan Super Admin. Admin hanya boleh mengelola Editor/Penulis; Super Admin boleh mengelola Admin juga.
async function ctx(req: Request) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return { err: fail('SUPABASE_SECRET_KEY belum diisi di Cloudflare.', 500) };
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return { err: fail('Silakan login ulang.', 401) };
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return { err: fail('Silakan login ulang.', 401) };
  const { data: me, error } = await admin.from('profiles').select('role,is_active').eq('id', user.id).single();
  if (error) return { err: fail(error.message, 500) };
  if (!me.is_active || (RANK[me.role] || 0) < RANK.admin) return { err: fail('Hanya Admin atau Super Admin yang boleh mengelola pengguna.', 403) };
  return { admin, me, uid: user.id };
}
const assignable = (myRole: string) => Object.keys(RANK).filter(r => RANK[r] < RANK[myRole]);

export async function GET(req: Request) {
  const c = await ctx(req); if (c.err) return c.err;
  const { data, error } = await c.admin!.auth.admin.listUsers({ perPage: 1000 });
  if (error) return fail(error.message, 500);
  return Response.json({ emails: Object.fromEntries(data.users.map(u => [u.id, u.email])) });
}

export async function POST(req: Request) {
  const c = await ctx(req); if (c.err) return c.err;
  const { name, email, password, role } = await req.json();
  if (!name || !email || String(password).length < 8 || !assignable(c.me!.role).includes(role)) return fail('Lengkapi data. Password minimal 8 karakter, peran sesuai wewenang Anda.');
  const { data, error } = await c.admin!.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return fail(error.message);
  const { error: e2 } = await c.admin!.from('profiles').update({ full_name: name, role, is_active: true }).eq('id', data.user.id);
  if (e2) return fail(e2.message, 500);
  return Response.json({ ok: true });
}

export async function PATCH(req: Request) {
  const c = await ctx(req); if (c.err) return c.err;
  const { id, name, role, is_active, password } = await req.json();
  if (!id) return fail('ID pengguna kosong.');
  const self = id === c.uid;
  const { data: t, error: e0 } = await c.admin!.from('profiles').select('role').eq('id', id).single();
  if (e0 || !t) return fail('Pengguna tidak ditemukan.', 404);
  if (!self && !(RANK[t.role] < RANK[c.me!.role])) return fail('Anda tidak berwenang mengubah pengguna ini.', 403);
  if (self && (role !== undefined || is_active !== undefined)) return fail('Peran dan status akun sendiri tidak bisa diubah.', 403);
  if (role !== undefined && !assignable(c.me!.role).includes(role)) return fail('Peran tidak diizinkan.', 403);
  if (password !== undefined) {
    if (String(password).length < 8) return fail('Password minimal 8 karakter.');
    const { error } = await c.admin!.auth.admin.updateUserById(id, { password });
    if (error) return fail(error.message);
  }
  const patch: any = {};
  if (name !== undefined) { if (!String(name).trim()) return fail('Nama tidak boleh kosong.'); patch.full_name = String(name).trim(); }
  if (role !== undefined) patch.role = role;
  if (is_active !== undefined) patch.is_active = !!is_active;
  if (Object.keys(patch).length) { const { error } = await c.admin!.from('profiles').update(patch).eq('id', id); if (error) return fail(error.message, 500); }
  return Response.json({ ok: true });
}
