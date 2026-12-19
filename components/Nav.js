'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { logout } from '@/app/actions';
import Icon from './Icon';
import ThemeToggle from './ThemeToggle';

const SEC = ['home', 'struktur', 'anggota', 'galeri'];

export default function Nav({ role }) {
  const path = usePathname();
  const [act, setAct] = useState('home');

  useEffect(() => {
    if (path !== '/') return;
    const els = SEC.map((i) => document.getElementById(i)).filter(Boolean);
    if (!els.length) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAct(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path, role]);

  if (path === '/login') return null;
  const inn = !!role, adm = role === 'admin';
  // [kunci, href, label, ikon, bagian-di-beranda?]
  const all = [
    ['home', '/', 'Home', 'home', true], ['struktur', '/#struktur', 'Struktur', 'tree', true],
    ['anggota', '/#anggota', 'Anggota', 'group', true], ['galeri', '/#galeri', 'Galeri', 'photo', true],
    ...(adm ? [['admin', '/admin', 'Admin', 'settings']] : []), ['akun', '/akun', 'Akun', 'person'],
  ];
  const links = inn ? all : all.slice(0, 1);
  const tabs = adm ? all.filter((i) => i[0] !== 'struktur') : all;
  const on = ([k, h, , , sec]) => (sec ? path === '/' && act === k : path.startsWith(h));
  return (
    <>
      <header className="topbar">
        <Link href="/" className="brand" aria-label="D’RollSone, ke beranda"><span className="wordmark" aria-hidden="true" /></Link>
        <nav className="pill-links" aria-label="Menu utama">
          {links.map((it) => <Link key={it[0]} href={it[1]} className={on(it) ? 'on' : ''} aria-current={on(it) ? 'page' : undefined}>{it[2]}</Link>)}
        </nav>
        <div className="top-actions">
          <ThemeToggle />
          {inn
            ? <form action={logout}><button className="icon-btn" aria-label="Keluar"><Icon n="logout" /></button></form>
            : <Link href="/login" className="btn sm">Masuk</Link>}
        </div>
      </header>
      {inn && (
        <nav className="tabbar" aria-label="Menu utama">
          {tabs.map((it) => (
            <Link key={it[0]} href={it[1]} className={on(it) ? 'on' : ''} aria-current={on(it) ? 'page' : undefined}>
              <span className="ind"><Icon n={it[3]} /></span><span>{it[2]}</span>
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
