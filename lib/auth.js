import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDB } from './db';

const SECRET = process.env.SESSION_SECRET || 'ganti-rahasia-ini';
const sign = (v) => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');

export async function setSession(u) {
  const v = Buffer.from(JSON.stringify({ id: u.id, role: u.role, exp: Date.now() + 6048e5 })).toString('base64url');
  (await cookies()).set('sid', v + '.' + sign(v), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 604800 });
}
export async function getSession() {
  const c = (await cookies()).get('sid')?.value;
  if (!c) return null;
  const [v, s] = c.split('.');
  if (!s || sign(v) !== s) return null;
  try {
    const d = JSON.parse(Buffer.from(v, 'base64url'));
    if (d.role === 'siswa' && !getDB().anggota.some((a) => a.id === d.id)) return null;
    return d.exp > Date.now() ? d : null;
  } catch { return null; }
}
export async function requireUser(admin = false) {
  const s = await getSession();
  if (!s) redirect('/login');
  if (admin && s.role !== 'admin') redirect('/');
  return s;
}
