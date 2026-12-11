import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { api, requireAdmin } from '@/lib/auth';
import { Member } from '@/lib/models';
import { applyActivation } from '@/lib/members';
import { memberFields } from '@/lib/member-fields';
import { coerce } from '@/lib/crud';

export const PUT = api(async (req: Request, { params }: { params: { id: string } }) => {
  await requireAdmin();
  if (!mongoose.isValidObjectId(params.id)) return Response.json({ error: 'Not found' }, { status: 404 });
  const { data, errors } = coerce(memberFields, await req.json().catch(() => ({})), true);
  if (errors.length) return Response.json({ error: errors[0] }, { status: 400 });
  await connectDB();
  const existing = await Member.findById(params.id).lean();
  if (!existing) return Response.json({ error: 'Not found' }, { status: 404 });
  const item = await Member.findByIdAndUpdate(params.id, await applyActivation(data, existing), { new: true });
  return Response.json({ item });
});
export const DELETE = api(async (_r: Request, { params }: { params: { id: string } }) => {
  await requireAdmin();
  if (!mongoose.isValidObjectId(params.id)) return Response.json({ error: 'Not found' }, { status: 404 });
  await connectDB();
  await Member.findByIdAndDelete(params.id);
  return Response.json({ ok: true });
});
