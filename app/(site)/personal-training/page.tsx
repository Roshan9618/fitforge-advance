import Link from 'next/link';
import Img from '@/components/Img';
import { PageHero, Section, Empty } from '@/components/ui';
import LeadForm from '@/components/LeadForm';
import { list } from '@/lib/data';
export const metadata = { title: 'Personal training', description: 'One-to-one coaching with certified trainers, built around your body and schedule.' };
export default async function Page() {
  const [trainers, pt] = await Promise.all([list('trainers', { active: true }, { order: 1 }), list('programs', { active: true, category: 'Personal Training' })]);
  return (
    <>
      <PageHero title="Personal training" sub="A coach who knows your numbers, your injuries and your calendar. Sessions are planned, tracked and adjusted every week." />
      <Section title="How it works"><div className="grid gap-4 md:grid-cols-3">
        {[['Assessment', 'A 45-minute movement and goal assessment before your first paid session.'], ['Plan', 'A written training block with targets for strength, body composition or mobility.'], ['Review', 'Progress checks every four weeks, and the plan changes when you do.']].map(([t, d]) => <div key={t} className="card p-5"><h3 className="h-display text-2xl">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></div>)}</div></Section>
      {pt.length > 0 && <Section title="Coaching options"><div className="grid gap-4 md:grid-cols-2">{pt.map((p: any) => <div key={p._id} className="card p-5"><h3 className="font-semibold">{p.title}</h3><p className="mt-1 text-sm text-muted">{p.description || p.summary}</p></div>)}</div></Section>}
      <Section title="Choose your trainer">{trainers.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{trainers.map((t: any) => <Link key={t._id} href={`/trainers/${t.slug}`} className="card overflow-hidden"><Img src={t.image} alt={t.name} className="h-52 w-full" w={500} /><div className="p-4"><h3 className="font-semibold">{t.name}</h3><p className="text-xs text-muted">{t.specializations?.join(', ')}</p></div></Link>)}</div> : <Empty what="trainers" />}</Section>
      <Section title="Book an assessment"><div className="max-w-2xl"><LeadForm type="trial" programs={['Personal Training']} defaultProgram="Personal Training" submitLabel="Book my assessment" /></div></Section>
    </>
  );
}
