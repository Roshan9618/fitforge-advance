import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Analytics from '@/components/Analytics';
import FloatingContact from '@/components/FloatingContact';
import { getSettings, list, SITE_URL } from '@/lib/data';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, banners] = await Promise.all([getSettings(), list('banners', { active: true }, { createdAt: -1 }, 1)]);
  const ld = { '@context': 'https://schema.org', '@type': 'HealthClub', name: s.gymName, description: s.tagline, url: SITE_URL, telephone: s.phone, email: s.email, address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: s.city }, openingHours: s.hours };
  const banner = banners[0];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {banner && <div className="bg-heat px-4 py-2 text-center text-sm font-semibold text-white">{banner.link ? <a href={banner.link} className="underline">{banner.text}</a> : banner.text}</div>}
      <Header name={s.gymName} />
      <main>{children}</main>
      <Footer s={s} />
      <FloatingContact s={s} />
      <Analytics pixelEnabled={!!s.pixel?.enabled} pixelId={s.pixel?.pixelId} />
    </>
  );
}
