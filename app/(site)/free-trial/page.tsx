import { PageHero, Section } from '@/components/ui';
import LeadForm from '@/components/LeadForm';
import { list } from '@/lib/data';
export const metadata = { title: 'Book a free trial', description: 'Book a free trial session or schedule a gym visit.' };
export default async function Page({ searchParams }: { searchParams: { program?: string } }) {
  const programs = (await list('programs', { active: true }, { order: 1 })).map((p: any) => p.title);
  return (<><PageHero title="Book a free trial" sub="One free session with a coach. No card, no pressure." />
    <Section><div className="grid gap-10 lg:grid-cols-2">
      <div><h2 className="h-display mb-4 text-3xl">Free trial</h2><LeadForm type="trial" programs={programs} defaultProgram={searchParams.program} /></div>
      <div><h2 className="h-display mb-4 text-3xl">Just want to look around?</h2><p className="mb-4 text-sm text-muted">Book a gym visit and we will show you the floor, equipment and classes.</p><LeadForm type="visit" /></div>
    </div></Section></>);
}
