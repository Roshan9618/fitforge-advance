import Link from 'next/link';
import Img from '@/components/Img';
import { Section, Stars, CtaBand } from '@/components/ui';
import { getSettings, list } from '@/lib/data';
import { inr } from '@/lib/utils';

export default async function Home() {
  const tz = process.env.GYM_TIMEZONE || 'Asia/Kolkata';
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: tz }).format(new Date());
  const nowHM = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(new Date());
  const [s, programs, plans, trainers, tests, gallery, classes] = await Promise.all([
    getSettings(), list('programs', { active: true }, { order: 1 }, 6), list('plans', { active: true }, { order: 1 }, 4), list('trainers', { active: true }, { order: 1 }, 4),
    list('testimonials', { approved: true }, { createdAt: -1 }, 3), list('gallery', { active: true, kind: 'transformation' }, { createdAt: -1 }, 3), list('classes', { active: true, day: today }, { startTime: 1 }),
  ]);
  const upcoming = classes.filter((c: any) => c.endTime >= nowHM).slice(0, 5);
  return (
    <>
      <section className="border-b border-line">
        <div className="container-x grid gap-10 py-12 md:py-20 lg:grid-cols-[1.25fr_1fr] lg:items-end">
          <div>
            <h1 className="h-display rise text-6xl sm:text-7xl md:text-8xl">{s.hero?.headline || 'Train hard. Recover well. Come back stronger.'}</h1>
            <p className="rise-2 mt-6 max-w-lg text-lg text-muted">{s.hero?.subheadline || s.tagline}</p>
            <div className="rise-3 mt-8 flex flex-wrap gap-3">
              <Link href="/free-trial" className="btn-heat" data-track="hero-free-trial">Book a free trial</Link>
              <Link href="/membership" className="btn-ghost" data-track="hero-plans">See membership plans</Link>
            </div>
          </div>
          <div className="rise-3 card overflow-hidden">
            <Img src={s.hero?.image} alt={`Inside ${s.gymName}`} className="h-56 w-full" w={900} priority />
            <div className="p-5">
              <p className="h-display text-2xl">On the floor today, {today}</p>
              {upcoming.length ? (
                <ul className="mt-3 divide-y divide-line text-sm">
                  {upcoming.map((c: any) => <li key={c._id} className="flex justify-between gap-3 py-2"><span className="font-semibold">{c.title}<span className="block text-xs font-normal text-muted">{c.trainerName}</span></span><span className="tabular-nums text-muted">{c.startTime}</span></li>)}
                </ul>
              ) : <p className="mt-2 text-sm text-muted">No more scheduled classes today. The floor is open for self-training.</p>}
              <Link href="/yoga" className="mt-3 inline-block text-sm font-semibold text-accent">Full class schedule</Link>
            </div>
          </div>
        </div>
      </section>

      <Section title="Programs built around your goal" sub="Pick a style, we match you with the right coach and level.">
        <div className="grid gap-5 md:grid-cols-3">
          {programs.map((p: any, i: number) => (
            <Link key={p._id} href="/programs" className={`card group overflow-hidden ${i === 0 ? 'md:col-span-2' : ''}`}>
              <Img src={p.image} alt={p.title} className={i === 0 ? 'h-64 w-full' : 'h-44 w-full'} />
              <div className="p-5"><p className="text-xs font-semibold text-accent">{p.category}</p><h3 className="h-display mt-1 text-2xl">{p.title}</h3><p className="mt-1 text-sm text-muted">{p.summary}</p></div>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="Membership plans" sub="Longer plans cost less per month. No joining fee, no hidden charges.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((p: any) => (
            <div key={p._id} className={`card p-5 ${p.popular ? 'ring-2 ring-accent' : ''}`}>
              <p className="font-semibold capitalize">{p.durationKey}</p>
              <p className="h-display mt-2 text-4xl">{inr(p.price)}</p>
              {p.originalPrice > p.price && <p className="text-sm text-muted line-through">{inr(p.originalPrice)}</p>}
              <Link href={`/register?plan=${p._id}`} className="btn-primary btn-sm mt-4" data-track={`home-plan-${p.durationKey}`}>Choose plan</Link>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Coaches who train you, not just count reps">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trainers.map((t: any) => (
            <Link key={t._id} href={`/trainers/${t.slug}`} className="card overflow-hidden"><Img src={t.image} alt={t.name} className="h-64 w-full" w={500} /><div className="p-4"><h3 className="font-semibold">{t.name}</h3><p className="text-sm text-muted">{t.role}</p></div></Link>
          ))}
        </div>
      </Section>

      {gallery.length > 0 && <Section title="Real results from real members">
        <div className="grid gap-5 md:grid-cols-3">{gallery.map((g: any) => <div key={g._id} className="card overflow-hidden"><Img src={g.image} alt={g.title} className="h-64 w-full" /><div className="p-4"><h3 className="font-semibold">{g.title}</h3><p className="text-sm text-muted">{g.durationWeeks ? `${g.durationWeeks} weeks` : ''}</p></div></div>)}</div>
        <Link href="/transformations" className="mt-5 inline-block text-sm font-semibold text-accent">See all transformations</Link>
      </Section>}

      {tests.length > 0 && <Section title="What members say">
        <div className="grid gap-5 md:grid-cols-3">{tests.map((t: any) => <figure key={t._id} className="card p-5"><Stars n={t.rating} /><blockquote className="mt-3 text-sm leading-relaxed">{t.text}</blockquote><figcaption className="mt-4 text-sm font-semibold">{t.name}<span className="block text-xs font-normal text-muted">{t.role}</span></figcaption></figure>)}</div>
      </Section>}
      <CtaBand />
    </>
  );
}
