'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { resources } from '@/lib/resources';

const groups: [string, [string, string][]][] = [
  ['Overview', [['/admin', 'Dashboard'], ['/admin/analytics', 'Analytics'], ['/admin/storage', 'Storage']]],
  ['People', [['/admin/members', 'Members'], ['/admin/content/bookings', 'Bookings'], ['/admin/content/enquiries', 'Enquiries']]],
  ['Content', ['plans', 'programs', 'trainers', 'workouts', 'classes', 'facilities', 'testimonials', 'gallery', 'blogs', 'faqs', 'pages', 'banners'].map((k) => [`/admin/content/${k}`, resources[k].label] as [string, string])],
  ['Site', [['/admin/settings', 'Settings, SEO & Pixel']]],
];
export default function AdminNav({ name }: { name: string }) {
  const path = usePathname(); const router = useRouter();
  async function logout() { await fetch('/api/admin/logout', { method: 'POST' }); router.push('/admin/login'); router.refresh(); }
  return (
    <aside className="border-line bg-card md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto md:border-r">
      <div className="flex items-center justify-between p-4"><div><p className="h-display text-2xl">Admin</p><p className="text-xs text-muted">{name}</p></div><Link href="/" className="btn-ghost btn-sm" target="_blank">View site</Link></div>
      <nav className="px-2 pb-4 max-md:grid max-md:grid-cols-2" aria-label="Admin">
        {groups.map(([g, links]) => <div key={g} className="mb-3"><p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{g}</p>
          {links.map(([h, l]) => <Link key={h} href={h} className={`block rounded px-3 py-1.5 text-sm ${path === h ? 'bg-accent/15 font-semibold text-accent' : 'hover:bg-line/50'}`}>{l}</Link>)}</div>)}
        <button onClick={logout} className="btn-ghost btn-sm mx-3 mt-2">Log out</button>
      </nav>
    </aside>
  );
}
