import { PageHero, Section } from '@/components/ui';
import LeadForm from '@/components/LeadForm';
import { getSettings, list } from '@/lib/data';
export const metadata = { title: 'Membership registration', description: 'Register for a gym membership online.' };
export default async function Page({ searchParams }: { searchParams: { plan?: string } }) {
  const [plans, s] = await Promise.all([list('plans', { active: true }, { durationMonths: 1 }), getSettings()]);
  return (<><PageHero title="Join the gym" sub={s.payment?.enabled ? 'Register and pay online.' : 'Register online. Our team approves your request and collects payment at the front desk.'} />
    <Section><div className="max-w-2xl"><LeadForm type="register" plans={plans} defaultPlan={searchParams.plan} /></div></Section></>);
}
