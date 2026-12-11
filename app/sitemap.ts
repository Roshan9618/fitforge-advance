import type { MetadataRoute } from 'next';
import { list, SITE_URL } from '@/lib/data';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed = ['', 'about', 'our-gym', 'programs', 'personal-training', 'yoga', 'workout-plans', 'membership', 'trainers', 'transformations', 'before-after', 'blog', 'testimonials', 'faq', 'contact', 'free-trial', 'register', 'privacy-policy', 'terms'];
  const [trainers, blogs] = await Promise.all([list('trainers', { active: true }), list('blogs', { published: true })]);
  return [
    ...fixed.map((p) => ({ url: `${SITE_URL}/${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...trainers.map((t: any) => ({ url: `${SITE_URL}/trainers/${t.slug}`, lastModified: t.updatedAt })),
    ...blogs.map((b: any) => ({ url: `${SITE_URL}/blog/${b.slug}`, lastModified: b.updatedAt })),
  ];
}
