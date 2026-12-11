import { createClient } from '@supabase/supabase-js';
const fail = (error: string, status = 400) => Response.json({ error }, { status });
export async function POST(req: Request) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return fail('SUPABASE_SECRET_KEY belum diisi di Cloudflare.', 500);
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return fail('Silakan login ulang.', 401);
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return fail('Silakan login ulang.', 401);
  const { data: me, error: e1 } = await admin.from('profiles').select('role,is_active').eq('id', user.id).single();
  if (e1) return fail(e1.message, 500);
  if (me.role !== 'super_admin' || !me.is_active) return fail('Hanya Super Admin yang boleh menambah pengguna.', 403);
  const { name, email, password, role } = await req.json();
  if (!name || !email || String(password).length < 8 || !['admin', 'editor', 'author'].includes(role)) return fail('Lengkapi data. Password minimal 8 karakter.');
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) return fail(error.message);
  const { error: e2 } = await admin.from('profiles').update({ full_name: name, role, is_active: true }).eq('id', data.user.id);
  if (e2) return fail(e2.message, 500);
  return Response.json({ ok: true });
}
