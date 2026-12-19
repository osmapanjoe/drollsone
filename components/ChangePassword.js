'use client';
import { useActionState, useEffect } from 'react';
import { gantiPassword } from '@/app/actions';
import { toast } from './Toast';
import SubmitButton from './SubmitButton';

export default function ChangePassword() {
  const [st, action] = useActionState(gantiPassword, null);
  useEffect(() => { if (st?.ok) toast(st.ok); if (st?.err) toast(st.err, 'error'); }, [st]);
  return (
    <form action={action} className="card narrow">
      <label>Password lama<input name="lama" type="password" required autoComplete="current-password" /></label>
      <label>Password baru (min. 6 karakter)<input name="baru" type="password" required minLength={6} autoComplete="new-password" /></label>
      <label>Ulangi password baru<input name="ulang" type="password" required minLength={6} autoComplete="new-password" /></label>
      {st?.err && <p className="err" role="alert">{st.err}</p>}
      <SubmitButton>Ganti password</SubmitButton>
    </form>
  );
}
