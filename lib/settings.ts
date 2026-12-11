import { cache } from 'react';
import { db } from './db';
import { DEFAULTS } from './settings-defs';
// Nilai kosong memakai default. Jika tabel belum ada (migrasi belum dijalankan), semua default dipakai.
export const getSettings = cache(async (): Promise<Record<string, string>> => {
  const { data } = await db.from('site_settings').select('key,value');
  const s = { ...DEFAULTS };
  data?.forEach((r: any) => { if (r.key in s && r.value !== '') s[r.key] = r.value; });
  return s;
});
export const on = (v?: string) => v === '1';
