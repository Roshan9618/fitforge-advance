import { notFound } from 'next/navigation';
import Img from '@/components/Img';
import { Section, CtaBand } from '@/components/ui';
import ViewContent from '@/components/ViewContent';
import { one, SITE_URL } from '@/lib/data';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const t = await one('trainers', { slug: params.slug, active: true });
  return t ? { title: `${t.name}, ${t.role}`, description: (t.bio || '').slice(0, 155), alternates: { canonical: `${SITE_URL}/trainers/${t.slug}` } } : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const t = await one('trainers', { slug: params.slug, active: true });
  if (!t) notFound();
  return (
    <>
      <ViewContent name={t.name} category="trainer" />
      <Section><div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <Img src={t.image} alt={t.name} className="h-96 w-full rounded-lg md:h-[30rem]" w={800} priority />
        <div><h1 className="h-display text-5xl md:text-7xl">{t.name}</h1><p className="mt-2 text-lg text-muted">{t.role}</p>
          <p className="mt-6 max-w-xl leading-relaxed">{t.bio}</p>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            {t.experienceYears ? <div><dt className="font-semibold">Experience</dt><dd className="text-muted">{t.experienceYears} years</dd></div> : null}
            <div><dt className="font-semibold">Specializations</dt><dd className="text-muted">{t.specializations?.join(', ')}</dd></div>
            <div><dt className="font-semibold">Certifications</dt><dd className="text-muted">{t.certifications?.join(', ')}</dd></div>
            {t.instagram && <div><dt className="font-semibold">Instagram</dt><dd><a className="underline" href={t.instagram} target="_blank" rel="noopener noreferrer">Follow</a></dd></div>}
          </dl></div></div></Section>
      <CtaBand title={`Train with ${t.name.split(' ')[0]}.`} />
    </>
  );
}
