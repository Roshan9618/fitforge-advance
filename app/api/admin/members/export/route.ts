import { connectDB } from '@/lib/db';
import { api, requireAdmin } from '@/lib/auth';
import { Member } from '@/lib/models';
import { syncExpiry } from '@/lib/members';

// Guard against CSV/Excel formula injection
const cell = (v: any) => {
  let s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};
export const GET = api(async (req: Request) => {
  await requireAdmin();
  await connectDB();
  await syncExpiry();
  const u = new URL(req.url);
  const f: any = {};
  if (u.searchParams.get('status')) f.status = u.searchParams.get('status');
  if (u.searchParams.get('plan')) f.planName = u.searchParams.get('plan');
  const members = await Member.find(f).sort({ createdAt: -1 }).lean<any[]>();
  // Health notes are deliberately excluded from exports
  const cols = ['name', 'email', 'phone', 'gender', 'goal', 'planName', 'price', 'status', 'paymentStatus', 'startDate', 'endDate', 'createdAt'];
  const csv = [cols.join(','), ...members.map((m) => cols.map((c) => cell(m[c])).join(','))].join('\n');
  return new Response('\uFEFF' + csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="members-${new Date().toISOString().slice(0, 10)}.csv"` } });
});
