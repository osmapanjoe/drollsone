import fs from 'fs';
import path from 'path';
import { UP } from '@/lib/db';

const TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav' };

export async function GET(req, { params }) {
  const { name } = await params;
  if (!/^[\w-]+\.(jpg|jpeg|png|webp|gif|mp3|m4a|ogg|wav)$/.test(name)) return new Response('', { status: 404 });
  const p = path.join(UP, name);
  if (!fs.existsSync(p)) return new Response('', { status: 404 });
  const size = fs.statSync(p).size;
  const h = { 'Content-Type': TYPES[name.split('.').pop()], 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable' };
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (m) {
    const start = m[1] ? +m[1] : 0;
    const end = m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (start > end || start >= size) return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    const buf = fs.readFileSync(p).subarray(start, end + 1);
    return new Response(buf, { status: 206, headers: { ...h, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(buf.length) } });
  }
  return new Response(fs.readFileSync(p), { headers: { ...h, 'Content-Length': String(size) } });
}
