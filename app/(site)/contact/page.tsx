import { PageHero, Section } from '@/components/ui';
import LeadForm from '@/components/LeadForm';
import { getSettings } from '@/lib/data';
export const metadata = { title: 'Contact us', description: 'Call, WhatsApp, visit or send us a message.' };
export default async function Page() {
  const s = await getSettings();
  const wa = s.whatsapp?.replace(/\D/g, '');
  return (<><PageHero title="Contact us" sub="Call, message or walk in. We reply to every enquiry." />
    <Section><div className="grid gap-10 lg:grid-cols-2">
      <div className="space-y-6">
        <div className="flex flex-wrap gap-3">{s.phone && <a className="btn-primary" href={`tel:${s.phone.replace(/\s/g, '')}`} data-track="contact-call" data-pixel="Contact">Call {s.phone}</a>}{wa && <a className="btn-ghost" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${wa}`} data-track="contact-whatsapp" data-pixel="Contact">WhatsApp</a>}</div>
        <div className="text-sm"><p className="font-semibold">Address</p><p className="whitespace-pre-line text-muted">{s.address}</p>{s.email && <p className="mt-2 text-muted">{s.email}</p>}</div>
        <div className="text-sm"><p className="font-semibold">Opening hours</p><ul className="text-muted">{s.hours.map((h) => <li key={h}>{h}</li>)}</ul>{s.holidays && <p className="mt-2 text-muted">{s.holidays}</p>}</div>
        {s.mapEmbedUrl && <iframe src={s.mapEmbedUrl} title="Map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-lg border border-line" />}
      </div>
      <LeadForm type="contact" />
    </div></Section></>);
}
