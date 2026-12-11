import ContentPage, { pageMeta } from '@/components/ContentPage';
import Img from '@/components/Img';
import { Section, Empty } from '@/components/ui';
import { getSettings, list } from '@/lib/data';
export async function generateMetadata() { return pageMeta('our-gym', 'Our gym'); }
export default async function Page() {
  const [items, s] = await Promise.all([list('facilities', { active: true }, { category: 1, name: 1 }), getSettings()]);
  return (
    <ContentPage slug="our-gym">
      <Section title="Facilities and equipment">
        {items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((f: any) => <div key={f._id} className="card overflow-hidden"><Img src={f.image} alt={f.name} className="h-44 w-full" /><div className="p-4"><p className="text-xs font-semibold text-accent">{f.category}</p><h3 className="font-semibold">{f.name}</h3><p className="mt-1 text-sm text-muted">{f.description}</p></div></div>)}</div> : <Empty what="facilities" />}
      </Section>
      <Section title="Opening hours"><ul className="max-w-sm space-y-1 text-sm">{s.hours.map((h) => <li key={h}>{h}</li>)}</ul>{s.holidays && <p className="mt-3 text-sm text-muted">{s.holidays}</p>}</Section>
    </ContentPage>
  );
}
