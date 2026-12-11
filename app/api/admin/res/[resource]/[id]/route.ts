import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { api, requireAdmin } from '@/lib/auth';
import { modelMap } from '@/lib/models';
import { resources } from '@/lib/resources';
import { coerce, withSlug } from '@/lib/crud';

const bad = (id: string) => !mongoose.isValidObjectId(id);

export const PUT = api(async (req: Request, { params }: { params: { resource: string; id: string } }) => {
  await requireAdmin();
  const r = resources[params.resource];
  if (!r || bad(params.id)) return Response.json({ error: 'Not found' }, { status: 404 });
  const { data, errors } = coerce(r.fields, await req.json().catch(() => ({})), true);
  if (errors.length) return Response.json({ error: errors[0], errors }, { status: 400 });
  await connectDB();
  const doc = await modelMap[params.resource].findByIdAndUpdate(params.id, withSlug(data, r.slugFrom), { new: true });
  return doc ? Response.json({ item: doc }) : Response.json({ error: 'Not found' }, { status: 404 });
});

export const DELETE = api(async (_req: Request, { params }: { params: { resource: string; id: string } }) => {
  await requireAdmin();
  if (!resources[params.resource] || bad(params.id)) return Response.json({ error: 'Not found' }, { status: 404 });
  await connectDB();
  await modelMap[params.resource].findByIdAndDelete(params.id);
  return Response.json({ ok: true });
});
