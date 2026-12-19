'use client';
import { toast } from './Toast';

export default function ActionForm({ action, ok = 'Tersimpan', children, ...p }) {
  return (
    <form {...p} action={async (fd) => {
      try { await action(fd); toast(ok); } catch { toast('Gagal menyimpan. Coba lagi sebentar.', 'error'); }
    }}>{children}</form>
  );
}
