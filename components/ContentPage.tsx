import { notFound } from 'next/navigation';
import { getPage } from '@/lib/data';
import { PageHero, Section, Prose } from './ui';

export async function pageMeta(slug: string, title: string) {
  const p = await getPage(slug);
  return { title: p?.title || title, description: p?.seoDescription || undefined };
}
export default async function ContentPage({ slug, children }: { slug: string; children?: React.ReactNode }) {
  const p = await getPage(slug);
  if (!p) notFound();
  return (<><PageHero title={p.title} /><Section><Prose text={p.content} /></Section>{children}</>);
}
