import { PageHero, Section, Empty } from '@/components/ui';
import { list } from '@/lib/data';
export const metadata = { title: 'FAQ', description: 'Answers to common questions about memberships, trials, timings and training.' };
export default async function Page() {
  const f = await list('faqs', { active: true }, { order: 1 });
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: f.map((x: any) => ({ '@type': 'Question', name: x.question, acceptedAnswer: { '@type': 'Answer', text: x.answer } })) };
  return (<><PageHero title="Frequently asked questions" />
    {f.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
    <Section>{f.length ? <div className="max-w-3xl divide-y divide-line">{f.map((x: any) => <details key={x._id} className="group py-4"><summary className="cursor-pointer list-none font-semibold">{x.question}</summary><p className="mt-2 text-muted">{x.answer}</p></details>)}</div> : <Empty what="FAQs" />}</Section></>);
}
