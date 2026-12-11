import Img from '@/components/Img';
import { PageHero, Section, Empty, CtaBand } from '@/components/ui';
import { list } from '@/lib/data';
export const metadata = { title: 'Before and after gallery', description: 'Side-by-side member progress photos.' };
export default async function Page() {
  const g = await list('gallery', { active: true, kind: 'before-after' });
  return (<><PageHero title="Before and after" sub="Photos are shared with consent. Individual results depend on training, nutrition and consistency." />
    <Section>{g.length ? <div className="grid gap-8 md:grid-cols-2">{g.map((x: any) => <figure key={x._id} className="card p-4"><div className="grid grid-cols-2 gap-2"><div><Img src={x.beforeImage} alt={`${x.title} before`} className="h-64 w-full rounded" /><p className="mt-1 text-center text-xs font-semibold text-muted">Before</p></div><div><Img src={x.afterImage} alt={`${x.title} after`} className="h-64 w-full rounded" /><p className="mt-1 text-center text-xs font-semibold text-accent">After{x.durationWeeks ? ` · ${x.durationWeeks} wks` : ''}</p></div></div><figcaption className="mt-3"><p className="font-semibold">{x.title}</p><p className="text-sm text-muted">{x.description}</p></figcaption></figure>)}</div> : <Empty what="before and after stories" />}</Section><CtaBand /></>);
}
