import { Chango, Roboto } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';
import Player from '@/components/Player';
import ToastHost from '@/components/Toast';
import { getSession } from '@/lib/auth';
import { getDB } from '@/lib/db';

const display = Chango({ weight: '400', subsets: ['latin'], variable: '--display' });
const body = Roboto({ weight: ['400', '500', '700'], subsets: ['latin'], variable: '--body' });

export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: { default: 'D’RollSone | Kelas XII-1', template: '%s | D’RollSone XII-1' },
  description: 'Web kelas XII-1 angkatan D’RollSone (The Rolas One): tempat kami menyimpan foto, teman sekelas, dan lagu-lagu kenangan.',
  openGraph: { siteName: 'D’RollSone', locale: 'id_ID', type: 'website' },
  twitter: { card: 'summary_large_image' },
};
export const viewport = {
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f5fafb' }, { media: '(prefers-color-scheme: dark)', color: '#0e1415' }],
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}})()`;

export default async function RootLayout({ children }) {
  const session = await getSession();
  const musik = session ? getDB().musik : [];
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <a className="skip" href="#isi">Lewati ke konten</a>
        <Nav role={session?.role || null} />
        <main id="isi">{children}</main>
        {session && musik.length > 0 && <Player songs={musik} />}
        <ToastHost />
      </body>
    </html>
  );
}
