import Img from '@/components/Img';
import { PageHero, Section, Schedule, Empty } from '@/components/ui';
import { list } from '@/lib/data';
export const metadata = { title: 'Yoga programs and class schedule', description: 'Hatha, vinyasa, power and restorative yoga with a weekly class timetable.' };
export default async function Page() {
  const [yoga, classes] = await Promise.all([list('programs', { active: true, category: 'Yoga' }, { order: 1 }), list('classes', { active: true }, { startTime: 1 })]);
  return (
    <>
      <PageHero title="Yoga programs" sub="Slow down, build mobility and learn to breathe under load. Small batches, hands-on adjustments." />
      <Section title="Styles we teach">{yoga.length ? <div className="grid gap-5 md:grid-cols-3">{yoga.map((p: any) => <article key={p._id} className="card overflow-hidden"><Img src={p.image} alt={p.title} className="h-48 w-full" /><div className="p-4"><h3 className="h-display text-2xl">{p.title}</h3><p className="mt-1 text-sm text-muted">{p.description || p.summary}</p></div></article>)}</div> : <Empty what="yoga programs" />}</Section>
      <Section title="Weekly class schedule" sub="Group classes are included in every membership. Arrive 10 minutes early."><Schedule classes={classes} /></Section>
    </>
  );
}
