# Web Kelas XII-1 — D'RollSone (The Rolas One)

    npm install
    cp .env.example .env.local   # isi SESSION_SECRET dan ADMIN_PASSWORD
    npm run dev                  # http://localhost:3000

Login admin: `admin` / password dari ADMIN_PASSWORD (default `admin123`).
Login siswa: NIS (120101–120130), password awal = NIS. Data tersimpan di folder `data/`.

Musik: admin menambah lagu (mp3/m4a/ogg/wav, maks. 28 MB) di /admin; pemutar muncul di semua halaman.
Tema terang/gelap: tombol di navbar dan halaman login.

Akun: setiap siswa (dan admin) bisa ganti password sendiri di menu "Akun".
Pemutar: tombol ☰ membuka daftar lagu untuk memilih lagu.

Logo: public/logo.png (tulisan D'RollSone, transparan, otomatis ikut warna tema). Ikon tab: app/icon.png & app/apple-icon.png.

Tampilan: Material You (token warna M3, tema terang/gelap), navbar pil melayang di desktop, tab bar bawah di mobile.
SEO: isi SITE_URL di .env.local dengan alamat web asli (mis. https://drollsone.example). Hanya beranda yang boleh diindeks Google;
struktur, anggota, galeri, admin, akun disembunyikan (noindex + robots.txt) karena memuat data siswa.
Daftarkan situsnya di Google Search Console lalu kirim /sitemap.xml.

Beranda = satu halaman scroll: Home, Struktur, Anggota, Galeri (tiga bagian terakhir hanya tampil setelah login).
/struktur, /anggota, /galeri otomatis diarahkan ke bagian di beranda. Akun dan Admin tetap halaman terpisah.
Foto latar hero: Panel admin > Info kelas > "Foto latar hero".
