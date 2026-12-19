import { getDB } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { saveSettings, saveStruktur, saveAnggota, resetPassword, hapusAnggota, tambahLagu, hapusLagu } from '../actions';
import AddMember from '@/components/AddMember';
import ActionForm from '@/components/ActionForm';
import SubmitButton from '@/components/SubmitButton';

export default async function Admin() {
  await requireUser(true);
  const { settings: s, struktur, anggota, musik } = getDB();
  return (
    <>
      <h1 className="title">Panel admin</h1>

      <ActionForm ok="Info kelas disimpan" action={saveSettings} className="card">
        <h2>Info kelas & halaman home</h2>
        <label>Kelas<input name="kelas" defaultValue={s.kelas} /></label>
        <label>Nama angkatan<input name="angkatan" defaultValue={s.angkatan} /></label>
        <label>Arti nama<input name="arti" defaultValue={s.arti} /></label>
        <label>Tagline<input name="tagline" defaultValue={s.tagline} /></label>
        <label>Tentang kelas (tampil di home dan dibaca Google)<textarea name="tentang" rows={4} defaultValue={s.tentang || ''} /></label>
        <label>Link Instagram<input name="instagram" type="url" defaultValue={s.instagram} /></label>
        <label>Foto kelas di home<input type="file" name="homePhoto" accept="image/*" /></label>
        <label>Foto latar hero (opsional, kosong = pakai foto kelas)<input type="file" name="bgPhoto" accept="image/*" /></label>
        <SubmitButton>Simpan info kelas</SubmitButton>
      </ActionForm>

      <ActionForm ok="Struktur disimpan" action={saveStruktur} className="card">
        <h2>Struktur kelas</h2>
        {struktur.map((x) => (
          <div className="rowedit" key={x.id}>
            <input name={'jabatan_' + x.id} defaultValue={x.jabatan} aria-label="Jabatan" />
            <input name={'nama_' + x.id} defaultValue={x.nama} aria-label="Nama" />
            <input type="file" name={'foto_' + x.id} accept="image/*" aria-label="Foto" />
          </div>
        ))}
        <SubmitButton>Simpan struktur</SubmitButton>
      </ActionForm>

      <ActionForm ok="Data anggota disimpan" action={saveAnggota} className="card">
        <h2>Daftar anggota ({anggota.length})</h2>
        {anggota.map((a) => (
          <div className="rowedit" key={a.id}>
            <input name={'nama_' + a.id} defaultValue={a.nama} aria-label={'Nama ' + a.nis} />
            <select name={'gender_' + a.id} defaultValue={a.gender} aria-label="Jenis kelamin">
              <option value="L">Laki-laki</option><option value="P">Perempuan</option>
            </select>
            <input type="file" name={'foto_' + a.id} accept="image/*" aria-label="Foto" />
          </div>
        ))}
        <SubmitButton>Simpan anggota</SubmitButton>
      </ActionForm>

      <AddMember />

      <section className="card">
        <h2>Playlist musik ({musik.length})</h2>
        <ActionForm ok="Lagu ditambahkan" action={tambahLagu} className="rowedit four">
          <input name="judul" placeholder="Judul lagu" required />
          <input name="artis" placeholder="Artis" />
          <input type="file" name="file" accept="audio/*" required aria-label="File lagu (mp3, m4a, ogg, wav)" />
          <SubmitButton>Tambah lagu</SubmitButton>
        </ActionForm>
        {musik.length === 0 && <p className="muted">Belum ada lagu. Pemutar musik muncul setelah ada lagu pertama.</p>}
        {musik.map((m) => (
          <ActionForm ok="Lagu dihapus" action={hapusLagu} className="songrow" key={m.id}>
            <span>{m.judul}{m.artis ? ' — ' + m.artis : ''}</span>
            <input type="hidden" name="id" value={m.id} />
            <button className="link">Hapus</button>
          </ActionForm>
        ))}
      </section>

      <ActionForm ok="Password diatur ulang" action={resetPassword} className="card inline">
        <h2>Atur ulang password siswa</h2>
        <select name="id">{anggota.map((a) => <option key={a.id} value={a.id}>{a.nis} — {a.nama}</option>)}</select>
        <input name="pass" placeholder="Password baru (min. 4 karakter)" required minLength={4} />
        <SubmitButton>Atur ulang</SubmitButton>
      </ActionForm>
      <ActionForm ok="Akun dihapus" action={hapusAnggota} className="card inline">
        <h2>Hapus akun siswa</h2>
        <select name="id">{anggota.map((a) => <option key={a.id} value={a.id}>{a.nis} — {a.nama}</option>)}</select>
        <SubmitButton className="btn danger">Hapus akun</SubmitButton>
      </ActionForm>
    </>
  );
}

export const metadata = { title: 'Panel admin', robots: { index: false, follow: false } };
