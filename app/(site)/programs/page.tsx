import Img from '@/components/Img';
import Link from 'next/link';
import { PageHero, Section, Empty } from '@/components/ui';
import { list } from '@/lib/data';
export const metadata = { title: 'Fitness programs', description: 'Strength, cardio, HIIT, yoga and group programs for every level.' };
export default async function Page() {
  const programs = await list('programs', { active: true }, { order: 1 });
  const cats = Array.from(new Set(programs.map((p: any) => p.category)));
  return (
    <>
      <PageHero title="Fitness programs" sub="Every program runs with a coach on the floor and a clear progression, from first session to personal best." />
      {!programs.length && <Section><Empty what="programs" /></Section>}
      {cats.map((c) => (
        <Section key={c as string} title={c as string}>
          <div className="grid gap-5 md:grid-cols-2">
            {programs.filter((p: any) => p.category === c).map((p: any) => (
              <article key={p._id} className="card flex overflow-hidden max-sm:flex-col">
                <Img src={p.image} alt={p.title} className="h-48 sm:h-auto sm:w-2/5" w={500} />
                <div className="flex-1 p-5"><h3 className="h-display text-2xl">{p.title}</h3><p className="mt-1 text-xs text-muted">{[p.level, p.duration].filter(Boolean).join(' · ')}</p><p className="mt-3 text-sm">{p.description || p.summary}</p>
                  <Link href={`/free-trial?program=${encodeURIComponent(p.title)}`} className="btn-ghost btn-sm mt-4" data-track={`program-trial-${p.slug}`}>Try it free</Link></div>
              </article>
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
