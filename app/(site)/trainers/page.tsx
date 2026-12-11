import Link from 'next/link';
import Img from '@/components/Img';
import { PageHero, Section, Empty } from '@/components/ui';
import { list } from '@/lib/data';
export const metadata = { title: 'Our trainers', description: 'Meet our certified strength, yoga and conditioning coaches.' };
export default async function Page() {
  const t = await list('trainers', { active: true }, { order: 1 });
  return (
    <>
      <PageHero title="Our trainers" sub="Certified, experienced and on the floor every day." />
      <Section>{t.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{t.map((x: any) => (
        <Link key={x._id} href={`/trainers/${x.slug}`} className="card overflow-hidden"><Img src={x.image} alt={x.name} className="h-72 w-full" w={600} />
          <div className="p-5"><h2 className="h-display text-2xl">{x.name}</h2><p className="text-sm text-muted">{x.role}{x.experienceYears ? ` · ${x.experienceYears} yrs` : ''}</p><div className="mt-3 flex flex-wrap gap-1.5">{x.specializations?.map((s: string) => <span key={s} className="badge bg-line/60">{s}</span>)}</div></div></Link>))}</div> : <Empty what="trainers" />}</Section>
    </>
  );
}
