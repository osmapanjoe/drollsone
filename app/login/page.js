'use client';
import Link from 'next/link';
import { useActionState, useEffect } from 'react';
import { login } from '../actions';
import ThemeToggle from '@/components/ThemeToggle';
import SubmitButton from '@/components/SubmitButton';
import { toast } from '@/components/Toast';

export default function Login() {
  const [st, action] = useActionState(login, null);
  useEffect(() => { if (st?.err) toast(st.err, 'error'); }, [st]);
  return (
    <div className="login">
      <div className="login-theme"><ThemeToggle /></div>
      <form action={action} className="card">
        <h1><span className="wordmark" aria-hidden="true" /><span className="sr">Masuk ke web D’RollSone</span></h1>
        <p className="muted">Masuk pakai NIS dan password dari admin kelas.</p>
        <label>NIS<input name="user" required autoComplete="username" placeholder="mis. 120101" /></label>
        <label>Password<input name="pass" type="password" required autoComplete="current-password" /></label>
        {st?.err && <p className="err shake" role="alert">{st.err}</p>}
        <SubmitButton>Masuk</SubmitButton>
        <Link href="/" className="link center">Kembali ke beranda</Link>
      </form>
    </div>
  );
}
