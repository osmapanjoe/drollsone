const base = process.env.SITE_URL || 'http://localhost:3000';
export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/struktur', '/anggota', '/galeri', '/admin', '/akun', '/login', '/uploads/'] }],
    sitemap: base + '/sitemap.xml',
  };
}
