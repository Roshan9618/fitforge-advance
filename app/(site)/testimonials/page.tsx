import { PageHero, Section, Stars, Empty } from '@/components/ui';
import { list } from '@/lib/data';
export const metadata = { title: 'Testimonials', description: 'Reviews from our gym members.' };
export default async function Page() {
  const t = await list('testimonials', { approved: true });
  return (<><PageHero title="Member testimonials" />
    <Section>{t.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{t.map((x: any) => <figure key={x._id} className="card p-6"><Stars n={x.rating} /><blockquote className="mt-3 leading-relaxed">{x.text}</blockquote><figcaption className="mt-4 text-sm font-semibold">{x.name}<span className="block text-xs font-normal text-muted">{x.role}</span></figcaption></figure>)}</div> : <Empty what="testimonials" />}</Section></>);
}
