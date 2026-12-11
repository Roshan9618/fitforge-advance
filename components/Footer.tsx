import Link from 'next/link';
import type { Settings } from '@/lib/data';

export default function Footer({ s }: { s: Settings }) {
  const wa = s.whatsapp?.replace(/\D/g, '');
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-x grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="h-display text-3xl">{s.gymName}</p>
          <p className="mt-3 max-w-sm text-sm text-muted">{s.tagline}</p>
          <div className="mt-4 flex gap-4 text-sm">
            {s.social?.instagram && <a href={s.social.instagram} rel="noopener noreferrer" target="_blank" className="underline">Instagram</a>}
            {s.social?.facebook && <a href={s.social.facebook} rel="noopener noreferrer" target="_blank" className="underline">Facebook</a>}
            {s.social?.youtube && <a href={s.social.youtube} rel="noopener noreferrer" target="_blank" className="underline">YouTube</a>}
          </div>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold">Visit us</p>
          <p className="whitespace-pre-line text-muted">{s.address}</p>
          {s.phone && <p className="mt-2"><a href={`tel:${s.phone.replace(/\s/g, '')}`} data-track="footer-call" data-pixel="Contact">{s.phone}</a></p>}
          {wa && <p><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" data-track="footer-whatsapp" data-pixel="Contact">WhatsApp us</a></p>}
          {s.email && <p><a href={`mailto:${s.email}`}>{s.email}</a></p>}
          {s.mapLink && <p><a href={s.mapLink} target="_blank" rel="noopener noreferrer" className="underline">Get directions</a></p>}
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold">Hours</p>
          <ul className="space-y-1 text-muted">{s.hours?.map((h) => <li key={h}>{h}</li>)}</ul>
          {s.holidays && <p className="mt-2 text-muted">{s.holidays}</p>}
        </div>
      </div>
      <div className="border-t border-line py-5">
        <div className="container-x flex flex-wrap justify-between gap-3 text-xs text-muted">
          <p>© {new Date().getFullYear()} {s.gymName}. All rights reserved.</p>
          <nav className="flex gap-4" aria-label="Legal"><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms">Terms and Conditions</Link><Link href="/faq">FAQ</Link><Link href="/register">Join now</Link></nav>
        </div>
      </div>
    </footer>
  );
}
