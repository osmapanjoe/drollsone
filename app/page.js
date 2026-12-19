import Link from 'next/link';
import { getDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { uploadGaleri, deleteFoto } from './actions';
import Img from '@/components/Img';
import ActionForm from '@/components/ActionForm';
import SubmitButton from '@/components/SubmitButton';

const DEF = 'Kami murid kelas XII-1, angkatan D’RollSone atau The Rolas One. Web ini kami buat untuk menyimpan foto, daftar teman sekelas, dan lagu-lagu yang sering diputar bareng. Isinya hanya bisa dilihat anggota kelas, jadi kalau kamu teman sekelas, masuk dulu pakai NIS ya.';
const base = process.env.SITE_URL || 'http://localhost:3000';

export async function generateMetadata() {
  const { settings: s } = getDB();
  return {
    title: { absolute: `${s.angkatan} | Kelas ${s.kelas}` },
    description: (s.tentang || DEF).slice(0, 155),
    alternates: { canonical: '/' },
  };
}

export default async function Home() {
  const session = await getSession();
  const { settings: s, anggota, galeri, struktur } = getDB();
  const L = anggota.filter((a) => a.gender === 'L').length;
  const about = s.tentang || DEF;
  const bg = s.bgPhoto || s.homePhoto;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Organization', name: s.angkatan, alternateName: s.arti,
    description: about, url: base, sameAs: [s.instagram].filter((u) => u && !/instagram\.com\/?$/.test(u)),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <div id="home" className="hero-wrap">
        <div className={'backdrop' + (bg ? '' : ' empty')} aria-hidden="true">
          {bg && <img src={bg.startsWith('http') ? bg : `/uploads/${bg}`} alt="" fetchPriority="high" />}
        </div>
        <section className="hero">
          <div>
            <p className="kicker">Kelas {s.kelas}</p>
            <h1><span className="wordmark big" aria-hidden="true" /><span className="sr">{s.angkatan}, kelas {s.kelas}</span></h1>
            <p className="arti">{s.arti}</p>
            <p className="lead">{s.tagline}</p>
            <div className="row">
              {session ? <Link className="btn" href="/#struktur">Lihat isi kelas</Link> : <Link className="btn" href="/login">Masuk anggota kelas</Link>}
              <a className="btn tonal" href={s.instagram} target="_blank" rel="noopener noreferrer me">Instagram kami</a>
            </div>
          </div>
          <figure className="polaroid"><Img src={s.homePhoto} name="DR" alt={`Foto bersama kelas ${s.kelas}`} /></figure>
        </section>
        <section className="stats" aria-label="Ringkasan kelas">
          <div><b>{anggota.length}</b>siswa</div>
          <div><b>{L}</b>laki-laki</div>
          <div><b>{anggota.length - L}</b>perempuan</div>
          <div><b>{galeri.length}</b>foto di galeri</div>
        </section>
      </div>

      <section className="card about"><h2>Tentang kelas ini</h2><p>{about}</p></section>

      {session ? (
        <>
          <section id="struktur" className="sec">
            <h2 className="title">Struktur kelas</h2>
            <div className="grid">
              {struktur.map((x) => (
                <article key={x.id} className="person"><Img src={x.foto} name={x.nama} /><h3>{x.jabatan}</h3><p>{x.nama}</p></article>
              ))}
            </div>
          </section>

          <section id="anggota" className="sec">
            <h2 className="title">Anggota kelas ({anggota.length})</h2>
            {[['L', 'Laki-laki'], ['P', 'Perempuan']].map(([g, label]) => {
              const list = anggota.filter((a) => a.gender === g);
              return (
                <div key={g}>
                  <h3 className="sub">{label} ({list.length})</h3>
                  <div className="grid small">
                    {list.map((a) => <article key={a.id} className="person"><Img src={a.foto} name={a.nama} /><p>{a.nama}</p></article>)}
                  </div>
                </div>
              );
            })}
          </section>

          <section id="galeri" className="sec">
            <h2 className="title">Galeri angkatan</h2>
            <ActionForm action={uploadGaleri} ok="Foto terunggah" className="card inline">
              <input type="file" name="foto" accept="image/*" multiple required aria-label="Pilih foto" />
              <input name="caption" placeholder="Keterangan foto (opsional)" aria-label="Keterangan foto" />
              <SubmitButton>Unggah foto</SubmitButton>
            </ActionForm>
            {galeri.length === 0 && <p className="muted">Belum ada foto. Jadilah yang pertama mengunggah.</p>}
            <div className="masonry">
              {galeri.map((g) => (
                <figure key={g.id}>
                  <Img src={g.file} name="Foto" alt={g.caption || `Foto angkatan dari ${g.by}`} />
                  <figcaption>
                    {g.caption && <b>{g.caption}</b>}
                    <span>oleh {g.by}</span>
                    {(session.role === 'admin' || session.id === g.byId) && (
                      <ActionForm action={deleteFoto} ok="Foto dihapus"><input type="hidden" name="id" value={g.id} /><button className="link">Hapus</button></ActionForm>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="card gated">
          <h2>Khusus anggota kelas</h2>
          <p>Struktur, daftar teman, dan galeri foto muncul di bawah beranda ini setelah kamu masuk.</p>
          <div><Link className="btn tonal" href="/login">Masuk</Link></div>
        </section>
      )}
    </>
  );
}
