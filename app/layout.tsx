import type { Metadata } from 'next';
import { Barlow_Condensed, Public_Sans } from 'next/font/google';
import './globals.css';
import { getSettings, SITE_URL } from '@/lib/data';

export const dynamic = 'force-dynamic';
const display = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-display', display: 'swap' });
const body = Public_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = s.seo?.title || `${s.gymName} | Gym, Yoga & Personal Training`;
  return {
    metadataBase: new URL(SITE_URL), title: { default: title, template: `%s | ${s.gymName}` }, description: s.seo?.description || s.tagline,
    keywords: s.seo?.keywords, alternates: { canonical: '/' },
    openGraph: { type: 'website', siteName: s.gymName, title, description: s.seo?.description || s.tagline, images: s.seo?.ogImage ? [s.seo.ogImage] : undefined },
    twitter: { card: 'summary_large_image' },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
