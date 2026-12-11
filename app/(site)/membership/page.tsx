import Link from 'next/link';
import { PageHero, Section, Empty } from '@/components/ui';
import LeadForm from '@/components/LeadForm';
import ViewContent from '@/components/ViewContent';
import { getSettings, list } from '@/lib/data';
import { inr } from '@/lib/utils';
export const metadata = { title: 'Membership plans', description: 'Monthly, quarterly, half-yearly and yearly gym membership plans with transparent pricing.' };
export default async function Page() {
  const [plans, s] = await Promise.all([list('plans', { active: true }, { durationMonths: 1 }), getSettings()]);
  return (
    <>
      <ViewContent name="Membership plans" category="membership" />
      <PageHero title="Membership plans" sub="Every plan includes gym floor access, group classes and a free fitness assessment." />
      <Section>{plans.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{plans.map((p: any) => (
        <div key={p._id} className={`card flex flex-col p-6 ${p.popular ? 'ring-2 ring-accent' : ''}`}>
          {p.popular && <span className="badge mb-2 w-fit bg-accent text-accent-fg">Most popular</span>}
          <h2 className="font-semibold">{p.name}</h2><p className="text-sm capitalize text-muted">{p.durationKey} · {p.durationMonths} month{p.durationMonths > 1 ? 's' : ''}</p>
          <p className="h-display mt-3 text-5xl">{inr(p.price)}</p>
          <p className="text-xs text-muted">{inr(p.price / p.durationMonths)} per month{p.originalPrice > p.price ? ` · was ${inr(p.originalPrice)}` : ''}</p>
          <ul className="my-5 flex-1 space-y-2 text-sm">{p.features?.map((f: string) => <li key={f}>✓ {f}</li>)}</ul>
          <Link href={`/register?plan=${p._id}`} className="btn-primary" data-track={`plan-join-${p.durationKey}`}>Join this plan</Link>
        </div>))}</div> : <Empty what="plans" />}
        <p className="mt-6 text-sm text-muted">{s.payment?.enabled ? 'Online payment is available at checkout.' : 'Online payment is not enabled yet. After you register, our team confirms your plan and collects payment at the front desk.'}</p>
      </Section>
      <Section title="Have a question about plans?"><div className="max-w-2xl"><LeadForm type="enquiry" source="membership-enquiry" submitLabel="Send membership enquiry" /></div></Section>
    </>
  );
}
