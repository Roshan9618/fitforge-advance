import Link from 'next/link';
import Img from '@/components/Img';
import { PageHero, Section, Empty } from '@/components/ui';
import { list } from '@/lib/data';
import { fmtDate } from '@/lib/utils';
export const metadata = { title: 'Fitness blog', description: 'Training, nutrition and recovery advice from our coaches.' };
export default async function Page() {
  const posts = await list('blogs', { published: true }, { publishedAt: -1 });
  return (<><PageHero title="Fitness blog" sub="Practical advice from the people who coach you." />
    <Section>{posts.length ? <div className="grid gap-6 md:grid-cols-3">{posts.map((p: any) => <Link key={p._id} href={`/blog/${p.slug}`} className="card overflow-hidden"><Img src={p.coverImage} alt={p.title} className="h-44 w-full" w={600} /><div className="p-5"><p className="text-xs text-muted">{p.category} · {fmtDate(p.publishedAt)}</p><h2 className="h-display mt-1 text-2xl">{p.title}</h2><p className="mt-2 text-sm text-muted">{p.excerpt}</p></div></Link>)}</div> : <Empty what="posts" />}</Section></>);
}
