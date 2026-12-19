import { getDB } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import ChangePassword from '@/components/ChangePassword';

export default async function Akun() {
  const s = await requireUser();
  const me = s.role === 'admin' ? null : getDB().anggota.find((a) => a.id === s.id);
  return (
    <>
      <h1 className="title">Akun saya</h1>
      <p className="muted">{me ? `${me.nama} · NIS ${me.nis}` : 'Masuk sebagai admin'}</p>
      <ChangePassword />
    </>
  );
}

export const metadata = { title: 'Akun saya', robots: { index: false, follow: false } };
