import { connectDB } from '@/lib/db';
import { api, requireAdmin } from '@/lib/auth';
import { modelMap } from '@/lib/models';
import { resources } from '@/lib/resources';
import { coerce, withSlug } from '@/lib/crud';

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const GET = api(async (req: Request, { params }: { params: { resource: string } }) => {
  await requireAdmin();
  const r = resources[params.resource];
  if (!r) return Response.json({ error: 'Unknown resource' }, { status: 404 });
  await connectDB();
  const u = new URL(req.url);
  const q = (u.searchParams.get('q') || '').trim().slice(0, 80);
  const page = Math.max(1, Number(u.searchParams.get('page')) || 1);
  const filter: any = q ? { $or: r.search.map((k) => ({ [k]: { $regex: esc(q), $options: 'i' } })) } : {};
  const status = u.searchParams.get('status');
  if (status) filter.status = status;
  const m = modelMap[params.resource];
  const [items, total] = await Promise.all([m.find(filter).sort(r.sort).skip((page - 1) * 25).limit(25).lean(), m.countDocuments(filter)]);
  return Response.json({ items, total, page, pages: Math.max(1, Math.ceil(total / 25)) });
});

export const POST = api(async (req: Request, { params }: { params: { resource: string } }) => {
  await requireAdmin();
  const r = resources[params.resource];
  if (!r) return Response.json({ error: 'Unknown resource' }, { status: 404 });
  const { data, errors } = coerce(r.fields, await req.json().catch(() => ({})));
  if (errors.length) return Response.json({ error: errors[0], errors }, { status: 400 });
  await connectDB();
  const doc = await modelMap[params.resource].create(withSlug(data, r.slugFrom));
  return Response.json({ item: doc }, { status: 201 });
});
