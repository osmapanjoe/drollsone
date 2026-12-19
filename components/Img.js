'use client';
import { useState, useRef, useEffect } from 'react';

export default function Img({ src, name = '?', alt = '' }) {
  const [ok, setOk] = useState(false);
  const r = useRef(null);
  useEffect(() => { if (r.current?.complete) setOk(true); }, []);
  if (!src) {
    const ini = name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    return <div className="ph" aria-label={name}>{ini}</div>;
  }
  return <img ref={r} className={ok ? 'ld' : 'sk'} src={`/uploads/${src}`} alt={alt || name} loading="lazy" decoding="async" onLoad={() => setOk(true)} onError={() => setOk(true)} />;
}
