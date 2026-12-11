import Img from '@/components/Img';
import { PageHero, Section, Empty } from '@/components/ui';
import { list } from '@/lib/data';
export const metadata = { title: 'Workout plans', description: 'Structured weekly workout plans for fat loss, muscle gain and general fitness.' };
export default async function Page() {
  const plans = await list('workouts', { active: true });
  return (
    <>
      <PageHero title="Workout plans" sub="Pick a plan that fits your level and weekly time. Your coach can tune it to your body." />
      <Section>{plans.length ? <div className="grid gap-6 md:grid-cols-2">{plans.map((w: any) => (
        <article key={w._id} className="card overflow-hidden"><Img src={w.image} alt={w.title} className="h-44 w-full" />
          <div className="p-5"><h2 className="h-display text-3xl">{w.title}</h2><p className="mt-1 text-xs text-muted">{[w.level, w.goal, w.daysPerWeek && `${w.daysPerWeek} days/week`, w.durationWeeks && `${w.durationWeeks} weeks`].filter(Boolean).join(' · ')}</p><p className="mt-3 text-sm">{w.summary}</p>
            {w.schedule && <ul className="mt-4 space-y-1 border-t border-line pt-3 text-sm">{w.schedule.split('\n').filter(Boolean).map((l: string) => <li key={l}>{l}</li>)}</ul>}</div></article>))}</div> : <Empty what="workout plans" />}</Section>
    </>
  );
}
