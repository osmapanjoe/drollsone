'use client';
import { useEffect, useState } from 'react';

export const toast = (msg, type = 'ok') => window.dispatchEvent(new CustomEvent('toast', { detail: { msg, type } }));

export default function ToastHost() {
  const [t, setT] = useState(null);
  useEffect(() => {
    let id;
    const h = (e) => { clearTimeout(id); setT({ ...e.detail, k: Date.now() }); id = setTimeout(() => setT(null), 3800); };
    window.addEventListener('toast', h);
    return () => { window.removeEventListener('toast', h); clearTimeout(id); };
  }, []);
  return <div className="snack-wrap" role="status" aria-live="polite">{t && <div key={t.k} className={'snack ' + t.type}>{t.msg}</div>}</div>;
}
