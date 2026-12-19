'use server';
import fs from 'fs';
import path from 'path';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { getDB, save, saveFile, saveAudio, hash, verify, UP } from '@/lib/db';
import { setSession, requireUser } from '@/lib/auth';

const done = () => revalidatePath('/', 'layout');
const str = (v) => String(v ?? '').trim();

export async function login(_, f) {
  const u = str(f.get('user')), p = String(f.get('pass') ?? '');
  const db = getDB();
  if (u.toLowerCase() === 'admin') {
    if (verify(p, db.admin.passHash)) { await setSession({ id: 'admin', role: 'admin' }); redirect('/'); }
    return { err: 'Password admin salah.' };
  }
  const m = db.anggota.find((a) => a.nis === u);
  if (m && verify(p, m.passHash)) { await setSession({ id: m.id, role: 'siswa' }); redirect('/'); }
  return { err: 'NIS atau password salah.' };
}

export async function logout() {
  (await cookies()).delete('sid');
  redirect('/login');
}

export async function uploadGaleri(f) {
  const s = await requireUser();
  const db = getDB();
  const by = s.role === 'admin' ? 'Admin' : db.anggota.find((a) => a.id === s.id)?.nama || 'Anggota';
  for (const file of f.getAll('foto')) {
    const name = await saveFile(file);
    if (name) db.galeri.unshift({ id: crypto.randomUUID(), file: name, caption: str(f.get('caption')), by, byId: s.id, at: Date.now() });
  }
  save(db); done();
}

export async function deleteFoto(f) {
  const s = await requireUser();
  const db = getDB();
  const g = db.galeri.find((x) => x.id === f.get('id'));
  if (!g || (s.role !== 'admin' && g.byId !== s.id)) return;
  db.galeri = db.galeri.filter((x) => x !== g);
  try { fs.unlinkSync(path.join(UP, g.file)); } catch {}
  save(db); done();
}

export async function saveSettings(f) {
  await requireUser(true);
  const db = getDB();
  for (const k of ['kelas', 'angkatan', 'arti', 'tagline', 'tentang', 'instagram']) db.settings[k] = str(f.get(k));
  const foto = await saveFile(f.get('homePhoto'));
  if (foto) db.settings.homePhoto = foto;
  const bg = await saveFile(f.get('bgPhoto'));
  if (bg) db.settings.bgPhoto = bg;
  save(db); done();
}

export async function saveStruktur(f) {
  await requireUser(true);
  const db = getDB();
  for (const s of db.struktur) {
    s.jabatan = str(f.get('jabatan_' + s.id)) || s.jabatan;
    s.nama = str(f.get('nama_' + s.id)) || s.nama;
    const foto = await saveFile(f.get('foto_' + s.id));
    if (foto) s.foto = foto;
  }
  save(db); done();
}

export async function saveAnggota(f) {
  await requireUser(true);
  const db = getDB();
  for (const a of db.anggota) {
    a.nama = str(f.get('nama_' + a.id)) || a.nama;
    a.gender = f.get('gender_' + a.id) === 'P' ? 'P' : 'L';
    const foto = await saveFile(f.get('foto_' + a.id));
    if (foto) a.foto = foto;
  }
  save(db); done();
}

export async function resetPassword(f) {
  await requireUser(true);
  const db = getDB();
  const a = db.anggota.find((x) => x.id === f.get('id'));
  const p = str(f.get('pass'));
  if (a && p.length >= 4) { a.passHash = hash(p); save(db); }
}

export async function tambahAnggota(_, f) {
  await requireUser(true);
  const db = getDB();
  const nis = str(f.get('nis')), nama = str(f.get('nama'));
  if (!/^\d{3,}$/.test(nis) || !nama) return { err: 'NIS (angka) dan nama wajib diisi.' };
  if (db.anggota.some((a) => a.nis === nis)) return { err: 'NIS ' + nis + ' sudah terdaftar.' };
  db.anggota.push({
    id: 'm' + crypto.randomUUID().slice(0, 8), nis, nama,
    gender: f.get('gender') === 'P' ? 'P' : 'L',
    foto: await saveFile(f.get('foto')),
    passHash: hash(str(f.get('pass')) || nis),
  });
  save(db); done();
  return { ok: 'Akun ' + nama + ' ditambahkan.' };
}

export async function hapusAnggota(f) {
  await requireUser(true);
  const db = getDB();
  db.anggota = db.anggota.filter((a) => a.id !== f.get('id'));
  save(db); done();
}

export async function tambahLagu(f) {
  await requireUser(true);
  const db = getDB();
  const file = await saveAudio(f.get('file'));
  if (!file) return;
  db.musik.push({ id: crypto.randomUUID(), judul: str(f.get('judul')) || 'Tanpa judul', artis: str(f.get('artis')), file });
  save(db); done();
}

export async function hapusLagu(f) {
  await requireUser(true);
  const db = getDB();
  const m = db.musik.find((x) => x.id === f.get('id'));
  if (!m) return;
  db.musik = db.musik.filter((x) => x !== m);
  try { fs.unlinkSync(path.join(UP, m.file)); } catch {}
  save(db); done();
}

export async function gantiPassword(_, f) {
  const s = await requireUser();
  const lama = String(f.get('lama') ?? ''), baru = String(f.get('baru') ?? ''), ulang = String(f.get('ulang') ?? '');
  if (baru.length < 6) return { err: 'Password baru minimal 6 karakter.' };
  if (baru !== ulang) return { err: 'Konfirmasi password tidak sama.' };
  const db = getDB();
  const target = s.role === 'admin' ? db.admin : db.anggota.find((a) => a.id === s.id);
  if (!target || !verify(lama, target.passHash)) return { err: 'Password lama salah.' };
  target.passHash = hash(baru);
  save(db);
  return { ok: 'Password berhasil diganti.' };
}
