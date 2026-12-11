'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const main = [['/programs', 'Programs'], ['/membership', 'Membership'], ['/trainers', 'Trainers'], ['/transformations', 'Results'], ['/blog', 'Blog'], ['/contact', 'Contact']];
const more = [['/about', 'About us'], ['/our-gym', 'Our gym'], ['/personal-training', 'Personal training'], ['/yoga', 'Yoga'], ['/workout-plans', 'Workout plans'], ['/before-after', 'Before & after'], ['/testimonials', 'Testimonials'], ['/faq', 'FAQ']];

export default function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const path = usePathname();
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')); }, []);
  useEffect(() => setOpen(false), [path]);
  const toggle = () => { const d = !dark; setDark(d); document.documentElement.classList.toggle('dark', d); try { localStorage.setItem('theme', d ? 'dark' : 'light'); } catch {} };
  const link = (h: string) => `rounded px-3 py-2 text-sm font-medium hover:bg-line/50 ${path === h ? 'text-accent' : ''}`;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="h-display text-2xl" aria-label={name + ' home'}>{name}</Link>
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {main.map(([h, l]) => <Link key={h} href={h} className={link(h)}>{l}</Link>)}
          <details className="relative">
            <summary className="cursor-pointer list-none rounded px-3 py-2 text-sm font-medium hover:bg-line/50">More</summary>
            <div className="absolute right-0 mt-1 w-48 rounded-lg border border-line bg-card p-1 shadow-lg">{more.map(([h, l]) => <Link key={h} href={h} className="block rounded px-3 py-2 text-sm hover:bg-line/50">{l}</Link>)}</div>
          </details>
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={toggle} className="btn-ghost btn-sm" aria-label="Toggle dark mode" data-track="theme-toggle">{dark ? 'Light' : 'Dark'}</button>
          <Link href="/free-trial" className="btn-heat btn-sm hidden sm:inline-flex" data-track="header-free-trial">Book a free trial</Link>
          <button className="btn-ghost btn-sm lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? 'Close' : 'Menu'}</button>
        </div>
      </div>
      {open && (
        <nav className="container-x grid grid-cols-2 gap-1 border-t border-line pb-4 pt-2 lg:hidden" aria-label="Mobile">
          {[...main, ...more, ['/free-trial', 'Book a free trial'], ['/register', 'Join now']].map(([h, l]) => <Link key={h} href={h} className={link(h)}>{l}</Link>)}
        </nav>
      )}
    </header>
  );
}
