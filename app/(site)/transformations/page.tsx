import Img from '@/components/Img';
import { PageHero, Section, Empty, CtaBand } from '@/components/ui';
import { list } from '@/lib/data';
export const metadata = { title: 'Transformation gallery', description: 'Member transformation stories from our gym.' };
export default async function Page() {
  const g = await list('gallery', { active: true, kind: 'transformation' });
  return (<><PageHero title="Transformation gallery" sub="Results vary by person. Every story here was shared with the member's permission." />
    <Section>{g.length ? <div className="grid gap-6 md:grid-cols-3">{g.map((x: any) => <figure key={x._id} className="card overflow-hidden"><Img src={x.image} alt={x.title} className="h-72 w-full" /><figcaption className="p-4"><p className="font-semibold">{x.title}{x.durationWeeks ? ` · ${x.durationWeeks} weeks` : ''}</p><p className="mt-1 text-sm text-muted">{x.description}</p></figcaption></figure>)}</div> : <Empty what="transformations" />}</Section><CtaBand /></>);
}
