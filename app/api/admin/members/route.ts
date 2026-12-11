import { connectDB } from '@/lib/db';
import { api, requireAdmin } from '@/lib/auth';
import { Member } from '@/lib/models';
import { applyActivation, syncExpiry } from '@/lib/members';
import { memberFields } from '@/lib/member-fields';
import { coerce } from '@/lib/crud';

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const memberFilter = (u: URL) => {
  const f: any = {};
  const q = (u.searchParams.get('q') || '').trim().slice(0, 80);
  if (q) f.$or = ['name', 'email', 'phone'].map((k) => ({ [k]: { $regex: esc(q), $options: 'i' } }));
  const s = u.searchParams.get('status'); if (s) f.status = s;
  const p = u.searchParams.get('plan'); if (p) f.planName = p;
  return f;
};

export const GET = api(async (req: Request) => {
  await requireAdmin();
  await connectDB();
  await syncExpiry();
  const u = new URL(req.url);
  const page = Math.max(1, Number(u.searchParams.get('page')) || 1);
  const f = memberFilter(u);
  const [items, total, plans] = await Promise.all([
    Member.find(f).sort({ createdAt: -1 }).skip((page - 1) * 25).limit(25).lean(), Member.countDocuments(f), Member.distinct('planName'),
  ]);
  return Response.json({ items, total, page, pages: Math.max(1, Math.ceil(total / 25)), plans });
});

export const POST = api(async (req: Request) => {
  await requireAdmin();
  const { data, errors } = coerce(memberFields, await req.json().catch(() => ({})));
  if (errors.length) return Response.json({ error: errors[0] }, { status: 400 });
  await connectDB();
  return Response.json({ item: await Member.create(await applyActivation(data)) }, { status: 201 });
});
