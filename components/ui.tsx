import Link from 'next/link';
import { DAYS } from '@/lib/utils';

export function PageHero({ title, sub }: { title: string; sub?: string }) {
  return (
    <section className="border-b border-line">
      <div className="container-x py-14 md:py-20">
        <h1 className="h-display rise max-w-3xl text-5xl md:text-7xl">{title}</h1>
        {sub && <p className="rise-2 mt-5 max-w-xl text-lg text-muted">{sub}</p>}
      </div>
    </section>
  );
}
export const Section = ({ title, sub, children, className = '' }: { title?: string; sub?: string; children: React.ReactNode; className?: string }) => (
  <section className={`container-x py-12 md:py-16 ${className}`}>
    {title && <div className="mb-8 max-w-2xl"><h2 className="h-display text-3xl md:text-5xl">{title}</h2>{sub && <p className="mt-3 text-muted">{sub}</p>}</div>}
    {children}
  </section>
);
export const Empty = ({ what }: { what: string }) => <p className="card p-8 text-center text-muted">No {what} yet. Add some from the admin panel or run the seed script.</p>;
export const Stars = ({ n }: { n: number }) => <span aria-label={`${n} out of 5 stars`} className="text-heat">{'★'.repeat(Math.round(n))}<span className="text-line">{'★'.repeat(5 - Math.round(n))}</span></span>;

/** Renders admin-written text: blank line = paragraph, "## " = heading. */
export function Prose({ text }: { text: string }) {
  return (
    <div className="max-w-2xl space-y-4 text-[1.05rem] leading-relaxed">
      {(text || '').split(/\n{2,}/).map((b, i) => b.startsWith('## ') ? <h2 key={i} className="h-display pt-4 text-3xl">{b.slice(3)}</h2> : <p key={i} className="whitespace-pre-line">{b}</p>)}
    </div>
  );
}
export function Schedule({ classes }: { classes: any[] }) {
  const days = DAYS.filter((d) => classes.some((c) => c.day === d));
  if (!days.length) return <Empty what="classes" />;
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {days.map((d) => (
        <div key={d} className="card p-4">
          <h3 className="h-display mb-3 text-xl">{d}</h3>
          <ul className="divide-y divide-line text-sm">
            {classes.filter((c) => c.day === d).sort((a, b) => a.startTime.localeCompare(b.startTime)).map((c) => (
              <li key={c._id} className="flex justify-between gap-3 py-2"><span><span className="font-semibold">{c.title}</span><span className="block text-xs text-muted">{c.trainerName}{c.capacity ? ` · ${c.capacity} spots` : ''}</span></span><span className="whitespace-nowrap tabular-nums text-muted">{c.startTime}–{c.endTime}</span></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
export const CtaBand = ({ title = 'Try a session before you commit.' }: { title?: string }) => (
  <section className="container-x py-12">
    <div className="flex flex-col items-start justify-between gap-5 rounded-lg bg-fg p-8 text-bg md:flex-row md:items-center md:p-12">
      <h2 className="h-display max-w-xl text-3xl md:text-5xl">{title}</h2>
      <div className="flex flex-wrap gap-3"><Link href="/free-trial" className="btn-heat" data-track="cta-free-trial">Book a free trial</Link><Link href="/register" className="btn bg-bg text-fg hover:opacity-90" data-track="cta-join">Join now</Link></div>
    </div>
  </section>
);
