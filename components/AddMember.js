'use client';
import { useActionState, useEffect } from 'react';
import { tambahAnggota } from '@/app/actions';
import { toast } from './Toast';
import SubmitButton from './SubmitButton';

export default function AddMember() {
  const [st, action] = useActionState(tambahAnggota, null);
  useEffect(() => { if (st?.ok) toast(st.ok); if (st?.err) toast(st.err, 'error'); }, [st]);
  return (
    <form action={action} className="card">
      <h2>Tambah akun siswa</h2>
      <div className="rowedit four">
        <input name="nis" placeholder="NIS" required inputMode="numeric" aria-label="NIS" />
        <input name="nama" placeholder="Nama lengkap" required aria-label="Nama lengkap" />
        <select name="gender" aria-label="Jenis kelamin"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
        <input name="pass" placeholder="Password (kosong = NIS)" aria-label="Password" />
      </div>
      <label>Foto (opsional)<input type="file" name="foto" accept="image/*" /></label>
      {st?.err && <p className="err" role="alert">{st.err}</p>}
      <SubmitButton>Tambah akun</SubmitButton>
    </form>
  );
}
