import { notFound } from 'next/navigation';
import Img from '@/components/Img';
import { Section, Prose, CtaBand } from '@/components/ui';
import ViewContent from '@/components/ViewContent';
import { getSettings, one, SITE_URL } from '@/lib/data';
import { fmtDate } from '@/lib/utils';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await one('blogs', { slug: params.slug, published: true });
  return p ? { title: p.title, description: p.excerpt, alternates: { canonical: `${SITE_URL}/blog/${p.slug}` }, openGraph: { type: 'article' as const, title: p.title, description: p.excerpt, images: p.coverImage ? [p.coverImage] : undefined } } : {};
}
export default async function Page({ params }: { params: { slug: string } }) {
  const [p, s] = await Promise.all([one('blogs', { slug: params.slug, published: true }), getSettings()]);
  if (!p) notFound();
  const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, image: p.coverImage, datePublished: p.publishedAt, dateModified: p.updatedAt, author: { '@type': 'Person', name: p.author || s.gymName }, publisher: { '@type': 'Organization', name: s.gymName } };
  return (
    <>
      <ViewContent name={p.title} category="blog" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Section><p className="text-sm text-muted">{p.category} · {fmtDate(p.publishedAt)} · {p.author}</p><h1 className="h-display mt-2 max-w-3xl text-5xl md:text-7xl">{p.title}</h1>
        <Img src={p.coverImage} alt={p.title} className="my-8 h-72 w-full rounded-lg md:h-[26rem]" w={1200} priority /><Prose text={p.content} /></Section>
      <CtaBand />
    </>
  );
}
