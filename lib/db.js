import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createClient } from '@libsql/client';
import { put } from '@vercel/blob';

const DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DIR, 'db.json');
export const UP = path.join(DIR, 'uploads');

const isRemote = Boolean(process.env.TURSO_DATABASE_URL);
const client = isRemote
  ? createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    })
  : null;

export const hash = (p) => {
  const s = crypto.randomBytes(8).toString('hex');
  return s + ':' + crypto.scryptSync(p, s, 32).toString('hex');
};

export const verify = (p, h) => {
  const [s, k] = h.split(':');
  return crypto.timingSafeEqual(Buffer.from(k, 'hex'), crypto.scryptSync(p, s, 32));
};

function seed() {
  const anggota = Array.from({ length: 30 }, (_, i) => {
    const nis = '1201' + String(i + 1).padStart(2, '0');
    const L = i < 15;
    return { id: 'm' + (i + 1), nis, nama: (L ? 'Siswa Laki-laki ' : 'Siswa Perempuan ') + ((i % 15) + 1), gender: L ? 'L' : 'P', foto: null, passHash: hash(nis) };
  });
  const jab = ['Wali Kelas', 'Ketua Kelas', 'Wakil Ketua', 'Sekretaris', 'Bendahara', 'Seksi Kebersihan'];
  return {
    settings: {
      kelas: 'XII-1', angkatan: "D'RollSone", arti: 'The Rolas One',
      tagline: 'Rame di kelas, kompak di mana pun.',
      tentang: 'Kami murid kelas XII-1, angkatan D’RollSone atau The Rolas One. Web ini kami buat untuk menyimpan foto, daftar teman sekelas, dan lagu-lagu yang sering diputar bareng. Isinya hanya bisa dilihat anggota kelas, jadi kalau kamu teman sekelas, masuk dulu pakai NIS ya.',
      instagram: 'https://instagram.com/', homePhoto: null,
    },
    struktur: jab.map((j, i) => ({ id: 's' + (i + 1), jabatan: j, nama: 'Nama ' + j, foto: null })),
    anggota,
    galeri: [],
    musik: [],
    admin: { passHash: hash(process.env.ADMIN_PASSWORD || 'admin123') },
  };
}

async function ensureTable() {
  await client.execute('CREATE TABLE IF NOT EXISTS kv (id TEXT PRIMARY KEY, data TEXT NOT NULL)');
}

export async function save(db) {
  if (isRemote) {
    await ensureTable();
    await client.execute({
      sql: 'INSERT INTO kv (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data',
      args: ['main', JSON.stringify(db)],
    });
    return;
  }
  if (!process.env.VERCEL) {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(db, null, 1));
  }
}

export async function getDB() {
  if (isRemote) {
    await ensureTable();
    const res = await client.execute({ sql: 'SELECT data FROM kv WHERE id = ?', args: ['main'] });
    if (res.rows.length === 0) {
      const initial = seed();
      await save(initial);
      return initial;
    }
    const db = JSON.parse(String(res.rows[0].data));
    db.musik ||= [];
    return db;
  }
  if (!process.env.VERCEL) {
    fs.mkdirSync(UP, { recursive: true });
    if (!fs.existsSync(FILE)) await save(seed());
    const db = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    db.musik ||= [];
    return db;
  }
  return seed();
}

export async function saveFile(file) {
  if (!file || typeof file === 'string' || !file.size || file.size > 15e6) return null;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) return null;
  const name = crypto.randomUUID() + '.' + ext;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, file, { access: 'public' });
    return blob.url;
  }
  fs.mkdirSync(UP, { recursive: true });
  fs.writeFileSync(path.join(UP, name), Buffer.from(await file.arrayBuffer()));
  return name;
}

export async function saveAudio(file) {
  if (!file || typeof file === 'string' || !file.size || file.size > 28e6) return null;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!['mp3', 'm4a', 'ogg', 'wav'].includes(ext)) return null;
  const name = crypto.randomUUID() + '.' + ext;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, file, { access: 'public' });
    return blob.url;
  }
  fs.mkdirSync(UP, { recursive: true });
  fs.writeFileSync(path.join(UP, name), Buffer.from(await file.arrayBuffer()));
  return name;
}
