'use client';
import { useState, useEffect } from 'react';
import Icon from './Icon';

export default function ThemeToggle() {
  const [t, setT] = useState('light');
  useEffect(() => setT(document.documentElement.dataset.theme || 'light'), []);
  const flip = () => {
    const n = t === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem('theme', n); } catch {}
    setT(n);
  };
  return (
    <button type="button" className="icon-btn" onClick={flip} aria-label={t === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}>
      <span key={t} className="swap"><Icon n={t === 'dark' ? 'sun' : 'moon'} /></span>
    </button>
  );
}
