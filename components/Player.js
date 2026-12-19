'use client';
import { useRef, useState, useEffect } from 'react';
import Icon from './Icon';

const fmt = (x) => (isFinite(x) ? Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0') : '0:00');

export default function Player({ songs }) {
  const a = useRef(null);
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const [open, setOpen] = useState(true);
  const [list, setList] = useState(false);
  const s = songs[i] || songs[0];
  const go = (n) => { setI((n + songs.length) % songs.length); setPlay(true); };

  useEffect(() => {
    const el = a.current;
    if (!el) return;
    if (play) el.play().catch(() => setPlay(false));
    else el.pause();
  }, [play, i]);

  if (!open) return <button className="player-fab" onClick={() => setOpen(true)} aria-label="Buka pemutar musik"><Icon n="note" /></button>;
  return (
    <div className={'player' + (play ? ' playing' : '')} role="region" aria-label="Pemutar musik">
      <audio ref={a} src={`/uploads/${s.file}`} preload="metadata"
        onTimeUpdate={(e) => setT(e.target.currentTime)}
        onLoadedMetadata={(e) => setD(e.target.duration)}
        onEnded={() => go(i + 1)} onPause={() => setPlay(false)} onPlay={() => setPlay(true)} />
      <div className="meta">
        <span className="eq" aria-hidden="true"><i /><i /><i /></span>
        <div><b>{s.judul}</b><span>{s.artis || 'D’RollSone'}</span></div>
      </div>
      <div className="ctrl">
        <button onClick={() => go(i - 1)} aria-label="Lagu sebelumnya"><Icon n="prev" /></button>
        <button className="main" onClick={() => setPlay(!play)} aria-label={play ? 'Jeda' : 'Putar'}><Icon n={play ? 'pause' : 'play'} /></button>
        <button onClick={() => go(i + 1)} aria-label="Lagu berikutnya"><Icon n="next" /></button>
      </div>
      <div className="seek">
        <span>{fmt(t)}</span>
        <input type="range" min="0" max={d || 0} step="1" value={t} aria-label="Posisi lagu"
          onChange={(e) => { a.current.currentTime = +e.target.value; setT(+e.target.value); }} />
        <span>{fmt(d)}</span>
      </div>
      <div className="side">
        <button onClick={() => setList(!list)} aria-label="Daftar lagu" aria-expanded={list}><Icon n="list" /></button>
        <button onClick={() => setOpen(false)} aria-label="Sembunyikan pemutar"><Icon n="close" /></button>
      </div>
      {list && (
        <ul className="playlist">
          {songs.map((m, n) => (
            <li key={m.id}><button className={n === i ? 'on' : ''} onClick={() => go(n)}><span>{m.judul}</span><small>{m.artis}</small></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
